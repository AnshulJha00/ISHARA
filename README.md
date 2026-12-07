# ISHARA — Communication Beyond Words

**AI-Powered Indian Sign Language (ISL) Recognition & Accessibility Platform**  
Repository: [`AnshulJha00/ISHARA`](https://github.com/AnshulJha00/ISHARA)

---

## 1. Project Overview & Objectives

**ISHARA** (meaning *"gesture"* or *"sign"*) is a college major project built to bridge everyday communication gaps between Deaf or hard-of-hearing signers and non-signers. Using a standard webcam in the browser, ISHARA captures hand gestures, extracts 3D hand landmarks using MediaPipe, classifies sign sequences with a TensorFlow/Keras LSTM model, and outputs real-time bilingual text (English & Hindi) and speech.

### Objectives
- Provide an accessible, production-style web interface for real-time sign-to-text and sign-to-speech communication.
- Support bilingual **English** and **Hindi** output to improve usability across Indian households, classrooms, and public services.
- Decouple webcam capture (browser) from AI inference (Flask backend) with per-session state isolation.
- Offer supporting learning tools—guided sign modules, a searchable sign dictionary, practice quizzes, and a community space—inside one cohesive platform.

---

## 2. Problem Statement & Proposed Solution

### Problem Statement
Millions of Deaf and hard-of-hearing individuals face daily barriers in schools, hospitals, transit hubs, and workplaces because most people do not understand Indian Sign Language (ISL). Existing sign-language tools often remain desktop-only prototypes, lack bilingual Hindi/English support, or suffer from inconsistent accuracy outside controlled conditions.

### Proposed Solution
ISHARA pairs a responsive **React + TypeScript + Tailwind CSS** accessibility frontend with a **Python + Flask + MediaPipe + LSTM** inference backend:
- The browser captures live webcam video locally via `navigator.mediaDevices.getUserMedia` and streams compressed frames at ~15 FPS to Flask.
- The backend extracts 21 3D landmarks per hand (`126` features per frame), buffers `20`-frame sequences per user session, and predicts across `28` ISL classes (`27` signs + `NO_SIGN`).
- Recognized signs and confidence scores update the UI in real time with clipboard copy, live transcript history, and browser speech synthesis.

---

## 3. Features

### Live Sign Recognition & Translation
- **Real-Time ISL Gesture Recognition**: Browser webcam preview (`Start` / `Stop`, `Fullscreen`, multi-camera `Switch Camera` when multiple cameras exist) sending ~15 FPS JPEG frames to Flask (`POST /api/predict_frame`) with per-session state (`X-Session-Id`).
- **Detected Sign & Actions**: Displays the predicted sign, confidence percentage, bilingual English/Hindi translation, and quick **Speak**, **Copy**, and **Clear** actions.
- **Live Transcript**: Records confirmed sentence words from backend `sentence_words` (or manual demo selections when camera is paused) with timestamps, click-to-speak playback, and **Clear All**.
- **Live Translator (`/translator`)**: Dedicated translation workspace combining the live camera, a **Sentence Composer** bar (`Add Current`, `Speak Sentence`, `Reset`), **Auto-Speak** toggle, `.txt` transcript export, and a `"Simulate Next Sign"` demo control.
- **Text & Speech Support**: Supports `EN | हिंदी` UI switching and browser Text-to-Speech via the Web Speech API (`window.speechSynthesis`). *(Note: Flask also exposes `/api/translate` and `/api/speak` endpoints using `deep-translator` and `gTTS`, while the React UI currently uses local bilingual mappings and browser speech synthesis.)*

### Learning, Reference & Accessibility *(Frontend Mock / Catalog Data)*
- **Learn Signs (`/learn`)**: Guided learning modules with step-by-step hand posture instructions, audio pronunciation, and local mastery tracking.
- **Sign Dictionary (`/dictionary`)**: Searchable and category-filtered bilingual ISL dictionary (`Greetings`, `Responses`, `Polite`, `Everyday`, `Questions`, `Emergency`) with detail modals and `"Try in Live Translator"` navigation.
- **Practice (`/practice`)**: Interactive multiple-choice sign recognition quiz with streak and accuracy tracking.
- **Community (`/community`)**: Frontend community feed supporting local post creation, likes, and upcoming workshop listings.
- **Accessibility UI**: Light/Dark theme toggle, global search bar, responsive sidebar navigation, and manual **Common Signs** cards (`Hello`, `Yes`, `No`, `Thank You`, `Help`, `Please`, `Sorry`) for exploration when the camera is paused.

---

## 4. How the System Works

```text
┌──────────────────────────┐     15 FPS JPEG Frames      ┌──────────────────────────────┐
│  Browser (React + Vite)  │ ──────────────────────────► │   Flask Backend (app.py)     │
│  getUserMedia + <canvas> │     POST /api/predict_frame │   Per-Session State + Lock   │
└──────────────────────────┘     (+ X-Session-Id header) └──────────────┬───────────────┘
             ▲                                                          │
             │                                                          ▼
             │  JSON State Response                      ┌──────────────────────────────┐
             │  (current_sign, confidence,               │  OpenCV + MediaPipe Hands    │
             │   pending_word, sentence_words)           │  21 landmarks/hand → (126,)  │
             │                                           └──────────────┬───────────────┘
             │                                                          │
             │                                                          ▼
             │                                           ┌──────────────────────────────┐
             └────────────────────────────────────────── │  Keras LSTM (20 × 126 input) │
                Updates DetectedSignCard & Transcript    │  28-class Softmax + Smoothing│
                                                         └──────────────────────────────┘
```

1. **Browser Webcam Capture**: When the user clicks **Start** in `LiveCameraCard`, the browser requests camera permission via `getUserMedia` and initializes a backend session (`POST /api/start_camera`).
2. **Frame Streaming**: An offscreen `<canvas>` captures frames up to `480px` wide at `15 FPS` (`~67 ms` interval) and sends JPEG blobs to `POST /api/predict_frame` (proxied to `http://127.0.0.1:5001` in local development).
3. **MediaPipe Landmark Extraction**: Flask decodes the image, flips it horizontally (`cv2.flip`), converts BGR to RGB, and runs `mp.solutions.hands.Hands` (`max_num_hands=2`) to extract 21 `(x, y, z)` landmarks per hand (`63` Left + `63` Right = `126` features), normalized per hand relative to its wrist and palm scale.
4. **LSTM Sequence Prediction**: Each session buffers `20` frames (`(1, 20, 126)`). Once full, `isl_lstm_model.keras` outputs probabilities across `28` classes (`labels.npy`), smoothed over the last 4 predictions (`CONF_THRESHOLD = 0.40`, `HOLD_FRAMES = 3`).
5. **UI Display & Speech**: Flask returns the session state JSON directly to the frontend, updating `AppContext` (`detectedSign`, `pendingWord`, and deduplicated `transcript`), which renders in `DetectedSignCard` and `LiveTranscriptCard`.

---

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Lucide React, Web Speech API |
| **Backend** | Python 3.11, Flask 3.0.3, Flask-CORS 4.0.1 |
| **Computer Vision & AI** | OpenCV (`4.9.0.80`), MediaPipe (`0.10.14`), TensorFlow / Keras (`2.16.2` LSTM), NumPy (`1.26.4`) |
| **Translation & Audio (Backend)** | `deep-translator` (`1.11.4`), `gTTS` (`2.5.1`), Pillow (`10.3.0`) |

---

## 6. Project Folder Structure

```text
PROJECT ISHARA/
├── backend/
│   ├── app.py                        # Flask API, MediaPipe landmark extraction & LSTM inference
│   ├── isl_lstm_model.keras          # Pre-trained 28-class Keras LSTM model
│   ├── labels.npy                    # Runtime class label array (28 classes, alphabetical)
│   └── requirements.txt              # Pinned Python backend dependencies
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── images/
│       └── mock-camera-signer.jpg
├── src/
│   ├── assets/                       # Static Vite/React image assets
│   ├── components/
│   │   ├── common/
│   │   │   └── SignIllustration.tsx  # Custom SVG hand sign illustrations
│   │   ├── dashboard/
│   │   │   ├── ActionsCard.tsx       # Speak, Copy, Clear controls
│   │   │   ├── CommonSignsSection.tsx# Quick demo sign cards
│   │   │   ├── DetectedSignCard.tsx  # Live detected sign, confidence & Hindi text
│   │   │   ├── HeroBanner.tsx        # Dashboard hero banner
│   │   │   ├── LiveCameraCard.tsx    # Browser getUserMedia capture & controls
│   │   │   └── LiveTranscriptCard.tsx# Timestamped transcript & Clear All
│   │   └── layout/
│   │       ├── AppLayout.tsx         # Main responsive shell
│   │       ├── IsharaLogo.tsx        # Brand logo
│   │       ├── Sidebar.tsx           # Left navigation sidebar
│   │       └── TopNavbar.tsx         # Search bar, theme toggle, EN/हिंदी switch & profile
│   ├── context/
│   │   ├── AppContext.tsx            # Global app, theme, language & recognition state
│   │   └── useApp.ts                 # Typed useApp hook & context definition
│   ├── data/
│   │   ├── mockPages.ts              # Mock lessons, community posts & events
│   │   └── mockSigns.ts              # Local ISL sign catalog & translations
│   ├── hooks/
│   │   └── useSpeech.ts              # Web Speech API hook
│   ├── layouts/
│   │   └── index.ts                  # Layout barrel export
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── CommunityPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── LearnSignsPage.tsx
│   │   ├── LiveTranslatorPage.tsx
│   │   ├── PracticePage.tsx
│   │   └── SignDictionaryPage.tsx
│   ├── services/
│   │   └── signService.ts            # Typed REST API client & label mapper
│   ├── types/
│   │   └── index.ts                  # Shared TypeScript interfaces
│   ├── App.tsx                       # Route definitions
│   ├── index.css                     # Tailwind CSS v4 & dark-mode setup
│   └── main.tsx                      # React entry point
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts                    # Vite config + /api proxy to 127.0.0.1:5001
```

---

## 7. Local Installation & Running Instructions

### Prerequisites
- **Node.js** (v18+ recommended)
- **Python 3.11** (required for pinned `mediapipe==0.10.14`, `tensorflow==2.16.2`, and `numpy==1.26.4`)
- A working webcam (browser camera access works on `http://localhost`)

### Step 1: Set Up & Start the Flask Backend
In Windows PowerShell (`vite.config.ts` proxies `/api` to `http://127.0.0.1:5001`):

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt

$env:PORT="5001"
.\venv\Scripts\python.exe app.py
```

Verify the backend is healthy at `http://127.0.0.1:5001/api/health`.

### Step 2: Set Up & Start the React Frontend
In a second PowerShell terminal from the project root (`npm.cmd` avoids PowerShell execution-policy blocks on `npm.ps1`):

```powershell
npm.cmd install
npm.cmd run dev
```

Open **`http://localhost:5173`** in your browser, allow camera permissions when prompted, and click **Start** on the **Live Camera** card.

### Production Build & Lint Checks
```powershell
npm.cmd run build
npx.cmd oxlint src
```

---

## 8. Backend API Overview

All endpoints live in `backend/app.py` and accept an optional `X-Session-Id` header (or `session_id` parameter) for per-user session isolation.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Returns service status, `model_loaded`, `num_classes` (`28`), active sessions count, and supported languages. |
| `GET` | `/api/state` | Returns current session state: `camera_active`, `current_sign`, `confidence`, `pending_word`, `sentence_words`, and `sentence`. |
| `POST` | `/api/predict_frame` | Accepts a `multipart/form-data` JPEG `frame` (or JSON base64 `frame`/`image`), runs MediaPipe + LSTM inference, and returns updated session state. |
| `POST` | `/api/start_camera` | Resets transient recognition buffers and activates the session. |
| `POST` | `/api/stop_camera` | Deactivates the session and resets transient recognition buffers (preserves confirmed `sentence_words`). |
| `POST` | `/api/confirm_word` | Appends `pending_word` to `sentence_words` and clears `pending_word`. |
| `POST` | `/api/skip_word` | Discards `pending_word` without adding it to `sentence_words`. |
| `POST` | `/api/clear_sentence` | Clears `sentence_words` for the current session. |
| `POST` | `/api/add_custom_text` | Appends custom text (`{ "text": "..." }`) to `sentence_words`. |
| `POST` | `/api/remove_last_word` | Removes the last word from `sentence_words`. |
| `POST` | `/api/translate` | Translates `sentence` into a target `language` via `deep-translator`. |
| `POST` | `/api/speak` | Translates `sentence` and returns synthesized MP3 audio via `gTTS`. |

---

## 9. Current Limitations

- **Recognition Accuracy Needs Improvement**: The current `isl_lstm_model.keras` weights were originally trained using global left-hand-anchored normalization, unconstrained capture FPS, and lexicographical frame ordering (`0, 1, 10..19, 2..9`), whereas the updated ISHARA backend uses independent per-hand normalization (`_normalize_hand`), `15 FPS` capture, and chronological frame order. Until the model is retrained with matching preprocessing, live prediction accuracy is degraded, and `CONF_THRESHOLD = 0.40` can surface false positives during hand transitions.
- **Small Training Dataset**: The existing model was trained on a relatively small, single-session dataset (~940 sequences across 28 classes, roughly 30–55 sequences per class; raw dataset files are not included in this repository), which limits generalization across different signers, backgrounds, camera angles, and lighting conditions.
- **Cloud Deployment Is Not Yet Successful**: While browser-based `getUserMedia` capture and per-session Flask inference have been implemented, end-to-end cloud deployment has not yet been completed or verified (production WSGI server configuration, headless OpenCV container dependencies, HTTPS deployment, and hosted frontend-to-backend integration remain pending).
- **Mock Supporting Modules**: The `Learn Signs`, `Sign Dictionary`, `Practice`, and `Community` pages use local mock data without backend persistence or user authentication.
- **Online Translation/TTS Dependencies**: Backend `/api/translate` and `/api/speak` depend on internet access (`GoogleTranslator` and `gTTS`).

---

## 10. Future Improvements

- **Collect a Larger, Multi-Signer Dataset & Retrain**: Record diverse multi-person, multi-lighting ISL sequences at `15 FPS` using the updated per-hand `_normalize_hand()` preprocessing and retrain the LSTM model.
- **Improve Prediction Stability**: Tune confidence thresholds, add landmark augmentation (scale/jitter/rotation), and refine `NO_SIGN` idle gating to prevent transition false positives.
- **Expose Sentence Confirmation Controls in the UI**: Surface **Confirm Word** and **Skip Word** buttons directly in `DetectedSignCard` / `LiveTranslatorPage` (wired to existing `/api/confirm_word` and `/api/skip_word` functions in `signService.ts`) and connect `/api/translate` + `/api/speak` for 20-language audio output.
- **Complete Cloud Deployment**: Add a production `Dockerfile` / Gunicorn setup with `opencv-python-headless`, configure `VITE_API_BASE_URL` and CORS `ALLOWED_ORIGINS`, and deploy over HTTPS (required by browsers for `getUserMedia`).
- **Backend Persistence**: Add database support for user learning progress, quiz history, and community posts.
