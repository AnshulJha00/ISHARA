import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  fetchRecognitionState,
  mapBackendSignToSignItem,
} from '../services/signService';
import type { LanguageMode, SignItem, ThemeMode, TranscriptEntry } from '../types';
import { AppContext } from './useApp';

const POLL_INTERVAL_MS = 300;

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [detectedSign, setDetectedSign] = useState<SignItem | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [isCameraActive, setIsCameraActiveState] = useState(false);
  const [cameraPresetIndex, setCameraPresetIndex] = useState(0);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [pendingWord, setPendingWord] = useState<string | null>(null);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);

  const syncedWordsRef = useRef<string[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (!isCameraActive) {
      return;
    }

    let cancelled = false;
    let inFlight = false;

    const pollState = async () => {
      if (cancelled || inFlight) return;
      inFlight = true;

      try {
        const state = await fetchRecognitionState();
        if (cancelled) return;

        setRecognitionError(null);
        setPendingWord(state.pending_word);

        if (state.current_sign && state.current_sign !== 'NO_SIGN') {
          const mapped = mapBackendSignToSignItem(
            state.current_sign,
            state.confidence,
          );
          setDetectedSign((prev) => {
            if (
              prev &&
              prev.id === mapped.id &&
              prev.confidence === mapped.confidence
            ) {
              return prev;
            }
            return mapped;
          });
        } else {
          setDetectedSign((prev) => (prev === null ? prev : null));
        }

        const nextWords = state.sentence_words;
        const prevWords = syncedWordsRef.current;

        if (nextWords.length === 0) {
          if (prevWords.length > 0) {
            syncedWordsRef.current = [];
          }
        } else {
          const prefixMatches =
            nextWords.length >= prevWords.length &&
            prevWords.every((word, index) => word === nextWords[index]);

          if (prefixMatches && nextWords.length > prevWords.length) {
            const addedWords = nextWords.slice(prevWords.length);
            const timestamp = formatCurrentTime();
            const newEntries: TranscriptEntry[] = addedWords
              .map((rawWord, offset) => {
                const item = mapBackendSignToSignItem(rawWord, state.confidence);
                return {
                  id: `tr-api-${prevWords.length + offset}-${Date.now()}`,
                  english: item.english,
                  hindi: item.hindi,
                  confidence: item.confidence,
                  timestamp,
                };
              })
              .reverse();

            setTranscript((prev) => [...newEntries, ...prev].slice(0, 20));
            syncedWordsRef.current = [...nextWords];
          } else if (!prefixMatches) {
            syncedWordsRef.current = [...nextWords];
          }
        }
      } catch (err) {
        if (cancelled) return;
        setDetectedSign(null);
        setPendingWord(null);
        setRecognitionError(
          err instanceof Error
            ? `Backend disconnected: ${err.message}`
            : 'Unable to reach the sign recognition backend.',
        );
      } finally {
        inFlight = false;
      }
    };

    void pollState();
    const intervalId = window.setInterval(() => {
      void pollState();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [isCameraActive]);

  const handleSetCameraActive = useCallback((active: boolean) => {
    setIsCameraActiveState(active);
    setDetectedSign(null);
    setPendingWord(null);
    setRecognitionError(null);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const addTranscriptEntry = useCallback((sign: SignItem) => {
    const entry: TranscriptEntry = {
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      english: sign.english,
      hindi: sign.hindi,
      confidence: sign.confidence,
      timestamp: formatCurrentTime(),
    };
    setTranscript((prev) => [entry, ...prev].slice(0, 20));
  }, []);

  const selectSign = useCallback(
    (sign: SignItem, shouldAddTranscript = true) => {
      if (isCameraActive) {
        return;
      }
      setDetectedSign(sign);
      if (shouldAddTranscript) {
        addTranscriptEntry(sign);
      }
    },
    [addTranscriptEntry, isCameraActive],
  );

  const clearDetectedSign = useCallback(() => {
    setDetectedSign(null);
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript([]);
  }, []);

  const cycleCameraPreset = useCallback(() => {
    setCameraPresetIndex((prev) => (prev + 1) % 3);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        searchQuery,
        setSearchQuery,
        detectedSign,
        selectSign,
        clearDetectedSign,
        transcript,
        addTranscriptEntry,
        clearTranscript,
        isCameraActive,
        setIsCameraActive: handleSetCameraActive,
        cameraPresetIndex,
        cycleCameraPreset,
        autoSpeak,
        setAutoSpeak,
        pendingWord,
        recognitionError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
