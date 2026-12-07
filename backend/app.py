import base64
import os
import tempfile
import threading
import time
from collections import deque
from dataclasses import dataclass, field

import cv2
import mediapipe as mp
import numpy as np
import tensorflow as tf
from deep_translator import GoogleTranslator
from flask import Flask, after_this_request, jsonify, request, send_file
from flask_cors import CORS
from gtts import gTTS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "isl_lstm_model.keras")
LABELS_PATH = os.path.join(BASE_DIR, "labels.npy")

app = Flask(__name__)

allowed_origins_env = os.environ.get("ALLOWED_ORIGINS", "*").strip()
allowed_origins = (
    "*"
    if allowed_origins_env == "*"
    else [o.strip() for o in allowed_origins_env.split(",") if o.strip()]
)
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})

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
model_lock = threading.Lock()

# =========================
# SETTINGS
# =========================

HOLD_FRAMES = 3
CONF_THRESHOLD = 0.40
TARGET_FPS = 15
SAMPLE_INTERVAL = 1.0 / TARGET_FPS
SESSION_TTL_SECONDS = 1800
MAX_SESSIONS = 100

mp_hands = mp.solutions.hands


def _create_hands_detector():
    return mp_hands.Hands(
        static_image_mode=False,
        max_num_hands=2,
        model_complexity=0,
        min_detection_confidence=0.6,
        min_tracking_confidence=0.6,
    )


@dataclass
class SessionState:
    session_id: str
    lock: threading.Lock = field(default_factory=threading.Lock)
    hands: object = field(default_factory=_create_hands_detector)
    camera_active: bool = False
    sequence: deque = field(default_factory=lambda: deque(maxlen=20))
    prediction_history: deque = field(default_factory=lambda: deque(maxlen=4))
    prediction_queue: deque = field(default_factory=lambda: deque(maxlen=4))
    sentence_words: list = field(default_factory=list)
    current_sign: str | None = None
    confidence: float = 0.0
    pending_word: str | None = None
    hold_counter: int = 0
    last_seen: float = field(default_factory=time.monotonic)


sessions_lock = threading.Lock()
sessions: dict[str, SessionState] = {}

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
# SESSION & STATE HELPERS
# =========================


def _resolve_session_id() -> str:
    header_id = request.headers.get("X-Session-Id", "").strip()
    if header_id:
        return header_id[:128]

    query_id = request.args.get("session_id", "").strip()
    if query_id:
        return query_id[:128]

    form_id = request.form.get("session_id", "").strip()
    if form_id:
        return form_id[:128]

    if request.is_json:
        payload = request.get_json(silent=True) or {}
        json_id = str(payload.get("session_id", "")).strip()
        if json_id:
            return json_id[:128]

    return "default"


def _close_session_resources(session: SessionState) -> None:
    try:
        if session.hands is not None:
            session.hands.close()
    except Exception:
        pass


def _cleanup_expired_sessions(now: float) -> None:
    expired_ids = [
        sid
        for sid, sess in sessions.items()
        if now - sess.last_seen > SESSION_TTL_SECONDS
    ]
    for sid in expired_ids:
        removed = sessions.pop(sid, None)
        if removed is not None:
            _close_session_resources(removed)

    while len(sessions) > MAX_SESSIONS:
        oldest_sid = min(sessions, key=lambda sid: sessions[sid].last_seen)
        removed = sessions.pop(oldest_sid, None)
        if removed is not None:
            _close_session_resources(removed)


def get_session(session_id: str | None = None) -> SessionState:
    sid = session_id or _resolve_session_id()
    now = time.monotonic()

    with sessions_lock:
        _cleanup_expired_sessions(now)
        session = sessions.get(sid)
        if session is None:
            session = SessionState(session_id=sid, last_seen=now)
            sessions[sid] = session
        else:
            session.last_seen = now
        return session


def reset_recognition_buffers(session: SessionState) -> None:
    session.sequence.clear()
    session.prediction_history.clear()
    session.prediction_queue.clear()
    session.current_sign = None
    session.confidence = 0.0
    session.pending_word = None
    session.hold_counter = 0


def serialize_session_state(session: SessionState) -> dict:
    return {
        "camera_active": session.camera_active,
        "current_sign": session.current_sign,
        "confidence": session.confidence,
        "pending_word": session.pending_word,
        "sentence_words": list(session.sentence_words),
        "sentence": " ".join(session.sentence_words),
    }


def _decode_request_frame():
    uploaded = request.files.get("frame")
    if uploaded is not None:
        raw_bytes = uploaded.read()
    elif request.is_json:
        payload = request.get_json(silent=True) or {}
        encoded = str(payload.get("frame") or payload.get("image") or "").strip()
        if not encoded:
            return None
        if "," in encoded:
            encoded = encoded.split(",", 1)[1]
        try:
            raw_bytes = base64.b64decode(encoded)
        except Exception:
            return None
    else:
        return None

    if not raw_bytes:
        return None

    np_bytes = np.frombuffer(raw_bytes, dtype=np.uint8)
    frame = cv2.imdecode(np_bytes, cv2.IMREAD_COLOR)
    return frame


def _process_frame_for_session(session: SessionState, frame) -> dict:
    frame = cv2.flip(frame, 1)
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    with session.lock:
        session.camera_active = True
        session.last_seen = time.monotonic()

        results = session.hands.process(rgb)
        landmarks = extract_landmarks(results)
        session.sequence.append(landmarks)

        if len(session.sequence) == 20:
            input_data = np.expand_dims(session.sequence, axis=0)
            with model_lock:
                prediction = model.predict(input_data, verbose=0)[0]

            session.prediction_history.append(prediction)
            avg_pred = np.mean(session.prediction_history, axis=0)

            idx = int(np.argmax(avg_pred))
            conf = float(avg_pred[idx])
            label = str(labels[idx])

            session.prediction_queue.append(label)

            if len(session.prediction_queue) == session.prediction_queue.maxlen:
                label = max(
                    set(session.prediction_queue),
                    key=session.prediction_queue.count,
                )

            if conf > CONF_THRESHOLD and label != "NO_SIGN":
                session.current_sign = label
                session.confidence = round(conf * 100, 2)
                session.hold_counter += 1

                if session.hold_counter >= HOLD_FRAMES:
                    session.pending_word = label
            else:
                session.hold_counter = max(0, session.hold_counter - 1)
                if session.hold_counter == 0:
                    session.current_sign = None
                    session.confidence = 0.0

        return serialize_session_state(session)


# =========================
# API ROUTES
# =========================


@app.route("/api/health", methods=["GET"])
def health():
    session_id = request.headers.get("X-Session-Id") or request.args.get("session_id")
    with sessions_lock:
        active_sessions = len(sessions)
        session = sessions.get(session_id) if session_id else None
        is_cam_active = session.camera_active if session else False

    return jsonify(
        {
            "status": "ok",
            "service": "ishara-backend",
            "model_loaded": model is not None,
            "num_classes": int(len(labels)),
            "camera_active": is_cam_active,
            "active_sessions": active_sessions,
            "supported_languages": LANGUAGES,
        }
    )


@app.route("/api/state", methods=["GET"])
def get_state():
    session = get_session()
    with session.lock:
        return jsonify(serialize_session_state(session))


@app.route("/api/predict_frame", methods=["POST"])
def predict_frame():
    frame = _decode_request_frame()
    if frame is None:
        return jsonify({"error": "Valid image frame is required."}), 400

    session = get_session()
    state = _process_frame_for_session(session, frame)
    return jsonify(state)


@app.route("/api/start_camera", methods=["POST"])
def start_camera():
    session = get_session()
    with session.lock:
        reset_recognition_buffers(session)
        session.camera_active = True

    return jsonify({"status": "started", "camera_active": True})


@app.route("/api/stop_camera", methods=["POST"])
def stop_camera():
    session = get_session()
    with session.lock:
        session.camera_active = False
        reset_recognition_buffers(session)

    return jsonify({"status": "stopped", "camera_active": False})


@app.route("/api/confirm_word", methods=["POST"])
def confirm_word():
    session = get_session()
    with session.lock:
        if session.pending_word:
            session.sentence_words.append(session.pending_word)
        session.pending_word = None
    return jsonify({"status": "ok"})


@app.route("/api/clear_sentence", methods=["POST"])
def clear_sentence():
    session = get_session()
    with session.lock:
        session.sentence_words.clear()
    return jsonify({"status": "cleared"})


@app.route("/api/add_custom_text", methods=["POST"])
def add_custom_text():
    payload = request.get_json(silent=True) or {}
    text = str(payload.get("text", "")).strip()

    if not text:
        return jsonify({"error": "Field 'text' is required."}), 400

    session = get_session()
    with session.lock:
        session.sentence_words.append(text)

    return jsonify({"status": "ok"})


@app.route("/api/remove_last_word", methods=["POST"])
def remove_last_word():
    session = get_session()
    with session.lock:
        if session.sentence_words:
            session.sentence_words.pop()
    return jsonify({"status": "removed"})


@app.route("/api/skip_word", methods=["POST"])
def skip_word():
    session = get_session()
    with session.lock:
        session.pending_word = None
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
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "5000"))
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host=host, port=port, debug=debug, use_reloader=False)
