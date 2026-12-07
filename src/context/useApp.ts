import { createContext, useContext } from 'react';
import type { BackendStateResponse } from '../services/signService';
import type { LanguageMode, SignItem, ThemeMode, TranscriptEntry } from '../types';

export interface AppContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  language: LanguageMode;
  setLanguage: (lang: LanguageMode) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  detectedSign: SignItem | null;
  selectSign: (sign: SignItem, addToTranscript?: boolean) => void;
  clearDetectedSign: () => void;
  transcript: TranscriptEntry[];
  addTranscriptEntry: (sign: SignItem) => void;
  clearTranscript: () => void;
  isCameraActive: boolean;
  setIsCameraActive: (active: boolean) => void;
  cameraPresetIndex: number;
  cycleCameraPreset: () => void;
  autoSpeak: boolean;
  setAutoSpeak: (enabled: boolean) => void;
  pendingWord: string | null;
  recognitionError: string | null;
  setRecognitionError: (error: string | null) => void;
  sessionId: string;
  applyRecognitionState: (state: BackendStateResponse) => void;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
