import os
import tempfile
import threading
import time
from collections import deque

import cv2
import mediapipe as mp
import numpy as np
import tensorflow as tf
from deep_translator import GoogleTranslator
from flask import Flask, Response, after_this_request, jsonify, request, send_file
from flask_cors import CORS
from gtts import gTTS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "isl_lstm_model.keras")
LABELS_PATH = os.path.join(BASE_DIR, "labels.npy")

app = Flask(__name__)
CORS(app)

# =========================
# SUPPORTED LANGUAGES
# =========================
# Display name -> language code.
# These codes work for BOTH Google Translate (text) and gTTS (speech).

LANG_CODES = {
    "English": "en",
    "Hindi": "hi",
    "Marathi": "mr",
    "Bengali": "bn",
    "Tamil": "ta",
    "Malayalam": "ml",
    "Gujarati": "gu",
    "Urdu": "ur",
    "Punjabi": "pa",
    "Nepali": "ne",
    "Spanish": "es",
    "French": "fr",
    "German": "de",
    "Arabic": "ar",
    "Chinese": "zh-CN",
    "Japanese": "ja",
    "Korean": "ko",
    "Thai": "th",
    "Russian": "ru",
    "Portuguese": "pt",
}

LANGUAGES = list(LANG_CODES.keys())

# =========================
# LOAD MODEL & LABELS
# =========================

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"Trained model not found at {MODEL_PATH}")

if not os.path.exists(LABELS_PATH):
    raise FileNotFoundError(f"Runtime labels file not found at {LABELS_PATH}")

model = tf.keras.models.load_model(MODEL_PATH)
labels = np.load(LABELS_PATH)

# =========================
# SETTINGS
# =========================

HOLD_FRAMES = 3
CONF_THRESHOLD = 0.40
TARGET_FPS = 15
SAMPLE_INTERVAL = 1.0 / TARGET_FPS

sequence = deque(maxlen=20)
prediction_history = deque(maxlen=4)
prediction_queue = deque(maxlen=4)

# =========================
# GLOBAL STATE
# =========================

state_lock = threading.Lock()
camera_lock = threading.Lock()

cap = None
camera_active = False
sentence_words = []
current_sign = None
confidence = 0.0
pending_word = None
hold_counter = 0

# =========================
# MEDIAPIPE
# =========================

mp_hands = mp.solutions.hands

hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=2,
    model_complexity=0,
    min_detection_confidence=0.6,
    min_tracking_confidence=0.6,
)

# =========================
# LANDMARK EXTRACTION
# =========================


def _normalize_hand(hand_landmarks):
    """Normalize a single hand's 21 landmarks relative to its wrist and palm scale."""
    points = np.array(
        [[lm.x, lm.y, lm.z] for lm in hand_landmarks.landmark],
        dtype=np.float64,
    )

    origin = points[0].copy()
    points = points - origin

    scale = float(np.linalg.norm(points[12][:2]))
    if scale < 1e-6:
        scale = 1.0

    points = points / scale
    return points.reshape(-1)


def extract_landmarks(results):
    left = np.zeros(63, dtype=np.float64)
    right = np.zeros(63, dtype=np.float64)

    if results.multi_hand_landmarks and results.multi_handedness:
        for idx, hand_landmarks in enumerate(results.multi_hand_landmarks):
            hand_label = results.multi_handedness[idx].classification[0].label
            normalized = _normalize_hand(hand_landmarks)

            if hand_label == "Left":
                left = normalized
            else:
                right = normalized

    return np.concatenate([left, right])


# =========================
# CAMERA & STATE HELPERS
# =========================


def reset_recognition_buffers():
    global current_sign, confidence, pending_word, hold_counter
    sequence.clear()
    prediction_history.clear()
    prediction_queue.clear()
    current_sign = None
    confidence = 0.0
    pending_word = None
    hold_counter = 0


def open_camera():
    global cap, camera_active
    with camera_lock:
        if cap is not None and cap.isOpened():
            camera_active = True
            return True

        new_cap = cv2.VideoCapture(0)
        if not new_cap or not new_cap.isOpened():
            if new_cap is not None:
                new_cap.release()
            cap = None
            camera_active = False
            return False

        new_cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        cap = new_cap
        camera_active = True
        return True


def release_camera():
    global cap, camera_active
    with camera_lock:
        camera_active = False
        if cap is not None:
            try:
                cap.release()
            except Exception:
                pass
            finally:
                cap = None

    with state_lock:
        reset_recognition_buffers()


# =========================
# VIDEO STREAM
# =========================


def generate_frames():
    global current_sign, confidence, pending_word, hold_counter

    if not open_camera():
        return

    last_sample_time = 0.0

    try:
        while True:
            with camera_lock:
                if not camera_active or cap is None or not cap.isOpened():
                    break
                success, frame = cap.read()

            if not success or frame is None:
                break

            frame = cv2.flip(frame, 1)
            now = time.monotonic()

            if now - last_sample_time >= SAMPLE_INTERVAL:
                last_sample_time = now
                rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                results = hands.process(rgb)
                landmarks = extract_landmarks(results)

                with state_lock:
                    sequence.append(landmarks)

                    if len(sequence) == 20:
                        input_data = np.expand_dims(sequence, axis=0)
                        prediction = model.predict(input_data, verbose=0)[0]

                        prediction_history.append(prediction)
                        avg_pred = np.mean(prediction_history, axis=0)

                        idx = int(np.argmax(avg_pred))
                        conf = float(avg_pred[idx])
                        label = str(labels[idx])

                        prediction_queue.append(label)

                        if len(prediction_queue) == prediction_queue.maxlen:
                            label = max(set(prediction_queue), key=prediction_queue.count)

                        if conf > CONF_THRESHOLD and label != "NO_SIGN":
                            current_sign = label
                            confidence = round(conf * 100, 2)
                            hold_counter += 1

                            if hold_counter >= HOLD_FRAMES:
                                pending_word = label
                        else:
                            hold_counter = max(0, hold_counter - 1)
                            if hold_counter == 0:
                                current_sign = None
                                confidence = 0.0

            ret, buffer = cv2.imencode(".jpg", frame)
            if not ret:
                continue

            frame_bytes = buffer.tobytes()
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n" + frame_bytes + b"\r\n"
            )
    finally:
        release_camera()


# =========================
# API ROUTES
# =========================


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok",
            "service": "ishara-backend",
            "model_loaded": model is not None,
            "num_classes": int(len(labels)),
            "camera_active": camera_active,
            "supported_languages": LANGUAGES,
        }
    )


@app.route("/video_feed", methods=["GET"])
def video_feed():
    if not open_camera():
        return jsonify({"error": "Webcam could not be opened."}), 503

    return Response(
        generate_frames(),
        mimetype="multipart/x-mixed-replace; boundary=frame",
    )


@app.route("/api/state", methods=["GET"])
def get_state():
    with state_lock:
        return jsonify(
            {
                "camera_active": camera_active,
                "current_sign": current_sign,
                "confidence": confidence,
                "pending_word": pending_word,
                "sentence_words": list(sentence_words),
                "sentence": " ".join(sentence_words),
            }
        )


@app.route("/api/start_camera", methods=["POST"])
def start_camera():
    with state_lock:
        reset_recognition_buffers()

    if not open_camera():
        return jsonify({"status": "error", "error": "Unable to access webcam."}), 503

    return jsonify({"status": "started", "camera_active": True})


@app.route("/api/stop_camera", methods=["POST"])
def stop_camera():
    release_camera()
    return jsonify({"status": "stopped", "camera_active": False})


@app.route("/api/confirm_word", methods=["POST"])
def confirm_word():
    global pending_word
    with state_lock:
        if pending_word:
            sentence_words.append(pending_word)
        pending_word = None
    return jsonify({"status": "ok"})


@app.route("/api/clear_sentence", methods=["POST"])
def clear_sentence():
    with state_lock:
        sentence_words.clear()
    return jsonify({"status": "cleared"})


@app.route("/api/add_custom_text", methods=["POST"])
def add_custom_text():
    payload = request.get_json(silent=True) or {}
    text = str(payload.get("text", "")).strip()

    if not text:
        return jsonify({"error": "Field 'text' is required."}), 400

    with state_lock:
        sentence_words.append(text)

    return jsonify({"status": "ok"})


@app.route("/api/remove_last_word", methods=["POST"])
def remove_last_word():
    with state_lock:
        if sentence_words:
            sentence_words.pop()
    return jsonify({"status": "removed"})


@app.route("/api/skip_word", methods=["POST"])
def skip_word():
    global pending_word
    with state_lock:
        pending_word = None
    return jsonify({"status": "skipped"})


# =========================
# TRANSLATE
# =========================


@app.route("/api/translate", methods=["POST"])
def translate():
    payload = request.get_json(silent=True) or {}
    sentence = str(payload.get("sentence", "")).strip()
    language = str(payload.get("language", "English")).strip() or "English"

    if not sentence:
        return jsonify({"error": "Field 'sentence' is required."}), 400

    sentence = sentence.replace("_", " ")
    target_code = LANG_CODES.get(language, language)

    try:
        translated = GoogleTranslator(source="auto", target=target_code).translate(
            sentence
        )
        return jsonify({"translated": translated})
    except Exception as exc:
        return (
            jsonify(
                {
                    "error": f"Translation failed for {language}.",
                    "details": str(exc),
                }
            ),
            502,
        )


# =========================
# SPEAK
# =========================


@app.route("/api/speak", methods=["POST"])
def speak():
    payload = request.get_json(silent=True) or {}
    sentence = str(payload.get("sentence", "")).strip()
    language = str(payload.get("language", "English")).strip() or "English"

    if not sentence:
        return jsonify({"error": "Field 'sentence' is required."}), 400

    sentence = sentence.replace("_", " ")
    lang_code = LANG_CODES.get(language, language)
    temp_path = None

    try:
        text_to_speak = GoogleTranslator(source="auto", target=lang_code).translate(
            sentence
        )
        tts = gTTS(text=text_to_speak, lang=lang_code)

        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".mp3")
        temp_path = temp_file.name
        temp_file.close()

        tts.save(temp_path)

        @after_this_request
        def cleanup(response):
            try:
                if temp_path and os.path.exists(temp_path):
                    os.remove(temp_path)
            except OSError:
                pass
            return response

        return send_file(temp_path, mimetype="audio/mpeg")
    except Exception as exc:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except OSError:
                pass
        return (
            jsonify(
                {
                    "error": f"Speech is not available for {language} right now.",
                    "details": str(exc),
                }
            ),
            400,
        )


# =========================
# ERROR HANDLERS
# =========================


@app.errorhandler(404)
def not_found(_err):
    return jsonify({"error": "Endpoint not found."}), 404


@app.errorhandler(500)
def internal_error(_err):
    return jsonify({"error": "Internal server error."}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=True, use_reloader=False)
