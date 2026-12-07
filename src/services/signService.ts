import { MOCK_SIGNS } from '../data/mockSigns';
import type { SignItem } from '../types';

const API_BASE_URL = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''
).replace(/\/+$/, '');

function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

export interface BackendHealthResponse {
  status: string;
  service: string;
  model_loaded: boolean;
  num_classes: number;
  camera_active: boolean;
  active_sessions?: number;
  supported_languages: string[];
}

export interface BackendStateResponse {
  camera_active: boolean;
  current_sign: string | null;
  confidence: number;
  pending_word: string | null;
  sentence_words: string[];
  sentence: string;
}

export interface CameraControlResponse {
  status: string;
  camera_active: boolean;
}

export interface ActionStatusResponse {
  status: string;
}

interface BackendErrorPayload {
  error?: string;
  details?: string;
}

export class SignApiError extends Error {
  status: number;
  details?: string;

  constructor(message: string, status: number, details?: string) {
    super(message);
    this.name = 'SignApiError';
    this.status = status;
    this.details = details;
  }
}

async function requestJson<T>(
  url: string,
  init?: RequestInit,
  sessionId?: string,
): Promise<T> {
  const sessionHeaders: Record<string, string> = sessionId
    ? { 'X-Session-Id': sessionId }
    : {};

  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...sessionHeaders,
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let errorMessage = `Request failed with HTTP ${response.status}`;
    let errorDetails: string | undefined;

    try {
      const payload = (await response.json()) as BackendErrorPayload;
      if (payload.error) {
        errorMessage = payload.error;
      }
      if (payload.details) {
        errorDetails = payload.details;
      }
    } catch {
      if (response.statusText) {
        errorMessage = `${errorMessage}: ${response.statusText}`;
      }
    }

    throw new SignApiError(errorMessage, response.status, errorDetails);
  }

  return (await response.json()) as T;
}

export function fetchBackendHealth(
  sessionId?: string,
): Promise<BackendHealthResponse> {
  return requestJson<BackendHealthResponse>(
    apiUrl('/api/health'),
    undefined,
    sessionId,
  );
}

export function fetchRecognitionState(
  sessionId?: string,
): Promise<BackendStateResponse> {
  return requestJson<BackendStateResponse>(
    apiUrl('/api/state'),
    undefined,
    sessionId,
  );
}

export function startCamera(
  sessionId?: string,
): Promise<CameraControlResponse> {
  return requestJson<CameraControlResponse>(
    apiUrl('/api/start_camera'),
    { method: 'POST' },
    sessionId,
  );
}

export function stopCamera(sessionId?: string): Promise<CameraControlResponse> {
  return requestJson<CameraControlResponse>(
    apiUrl('/api/stop_camera'),
    { method: 'POST' },
    sessionId,
  );
}

export function predictFrame(
  frameBlob: Blob,
  sessionId: string,
  signal?: AbortSignal,
): Promise<BackendStateResponse> {
  const formData = new FormData();
  formData.append('frame', frameBlob, 'frame.jpg');
  formData.append('session_id', sessionId);

  return requestJson<BackendStateResponse>(
    apiUrl('/api/predict_frame'),
    {
      method: 'POST',
      body: formData,
      signal,
    },
    sessionId,
  );
}

export function confirmWord(sessionId?: string): Promise<ActionStatusResponse> {
  return requestJson<ActionStatusResponse>(
    apiUrl('/api/confirm_word'),
    { method: 'POST' },
    sessionId,
  );
}

export function skipWord(sessionId?: string): Promise<ActionStatusResponse> {
  return requestJson<ActionStatusResponse>(
    apiUrl('/api/skip_word'),
    { method: 'POST' },
    sessionId,
  );
}

/**
 * Local sign catalog lookup helpers.
 */
export function getAvailableSigns(): SignItem[] {
  return MOCK_SIGNS;
}

export function findSignById(id: string): SignItem | undefined {
  return MOCK_SIGNS.find((sign) => sign.id === id);
}

const BACKEND_HINDI_MAP: Record<string, string> = {
  bathroom: 'बाथरूम',
  dont: 'मत करो',
  food: 'खाना',
  hello: 'नमस्ते',
  help: 'मदद',
  i: 'मैं',
  indian: 'भारतीय',
  'i-love-you': 'मैं आपसे प्यार करता हूँ',
  my: 'मेरा',
  'name-is': 'नाम है',
  nice: 'अच्छा',
  no: 'नहीं',
  okay: 'ठीक है',
  please: 'कृपया',
  sorry: 'माफ़ कीजिए',
  'thank-you': 'धन्यवाद',
  'this-place': 'यह जगह',
  time: 'समय',
  'to-meet': 'मिलकर',
  understand: 'समझ गया',
  want: 'चाहिए',
  water: 'पानी',
  welcome: 'स्वागत है',
  what: 'क्या',
  where: 'कहाँ',
  yes: 'हाँ',
  you: 'आप',
};

function formatSignDisplayName(normalizedId: string): string {
  if (normalizedId === 'dont') return "Don't";
  return normalizedId
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Maps a raw Flask backend label (e.g. "HELLO", "THANK_YOU", "I_LOVE_YOU")
 * to an existing SignItem or a clean fallback SignItem with the real confidence.
 */
export function mapBackendSignToSignItem(
  rawLabel: string,
  confidence: number,
): SignItem {
  const normalizedId = rawLabel.trim().toLowerCase().replace(/_/g, '-');
  const existing = findSignById(normalizedId);

  if (existing) {
    return {
      ...existing,
      confidence,
    };
  }

  const english = formatSignDisplayName(normalizedId);
  const hindi = BACKEND_HINDI_MAP[normalizedId] ?? english;

  return {
    id: normalizedId,
    english,
    hindi,
    transliteration: english,
    confidence,
    category: 'Everyday',
    difficulty: 'Beginner',
    gestureKey: 'hello',
    emojiFallback: '🤟',
    description: `Recognized live sign: ${english}.`,
    howToPerform: [],
    exampleSentenceEn: english,
    exampleSentenceHi: hindi,
  };
}
