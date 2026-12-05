import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Square,
  SwitchCamera,
} from 'lucide-react';
import { useApp } from '../../context/useApp';
import { SignApiError, startCamera, stopCamera } from '../../services/signService';

export function LiveCameraCard() {
  const { setIsCameraActive } = useApp();

  const [streamActive, setStreamActive] = useState(false);
  const [streamKey, setStreamKey] = useState(0);
  const [isStarting, setIsStarting] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleStartCamera = async () => {
    if (isStarting || isStopping || streamActive) return;

    setIsStarting(true);
    setCameraError(null);

    try {
      const result = await startCamera();
      if (!result.camera_active) {
        throw new Error('Backend camera did not become active.');
      }
      setStreamKey(Date.now());
      setStreamActive(true);
      setIsCameraActive(true);
    } catch (err) {
      setStreamActive(false);
      setIsCameraActive(false);
      if (err instanceof SignApiError) {
        setCameraError(err.message);
      } else if (err instanceof Error) {
        setCameraError(err.message);
      } else {
        setCameraError('Unable to start backend camera. Check webcam permissions and backend server.');
      }
    } finally {
      setIsStarting(false);
    }
  };

  const handleStopCamera = async () => {
    if (isStopping || isStarting || !streamActive) return;

    setIsStopping(true);
    setStreamActive(false);
    setIsCameraActive(false);

    try {
      await stopCamera();
    } catch (err) {
      if (err instanceof SignApiError) {
        setCameraError(err.message);
      } else {
        setCameraError('Failed to stop backend camera cleanly.');
      }
    } finally {
      setIsStopping(false);
    }
  };

  const handleStreamError = () => {
    if (!streamActive) return;
    setStreamActive(false);
    setIsCameraActive(false);
    setCameraError('Video stream interrupted or camera access was denied.');
  };

  const handleToggleFullscreen = async () => {
    if (!cardRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await cardRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const isBusy = isStarting || isStopping;

  return (
    <section
      ref={cardRef}
      aria-label="Live Camera Recognition"
      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-5 flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5">
          <Camera className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          <h2 className="text-[17px] font-bold text-slate-900 dark:text-white">
            Live Camera
          </h2>

          {isStarting ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
              <Loader2 className="w-3 h-3 animate-spin" />
              Starting...
            </span>
          ) : streamActive ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Camera Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              Camera Paused
            </span>
          )}
        </div>

        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
          Backend Webcam Stream
        </span>
      </div>

      {/* Camera Preview Container */}
      <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 select-none">
        {isStarting ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 bg-slate-900 text-slate-300">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-3">
              <Loader2 className="w-7 h-7 text-blue-400 animate-spin" />
            </div>
            <p className="text-base font-semibold text-white">Starting Camera...</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Connecting to the Flask backend webcam feed.
            </p>
          </div>
        ) : streamActive ? (
          <img
            key={streamKey}
            src={`/video_feed?t=${streamKey}`}
            alt="Live webcam feed from Flask backend"
            onError={handleStreamError}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 bg-slate-900 text-slate-300">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-3">
              {cameraError ? (
                <AlertCircle className="w-7 h-7 text-rose-400" />
              ) : (
                <Camera className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <p className="text-base font-semibold text-white">
              {cameraError ? 'Camera Access Issue' : 'Camera Ready'}
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              {cameraError ??
                'Click Start below to activate the Flask backend webcam and begin sign recognition.'}
            </p>
          </div>
        )}

        {/* Bottom Overlay Camera Controls */}
        <div className="absolute bottom-3.5 inset-x-3 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            disabled
            title="Camera switching is unavailable while using the default backend webcam"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/55 text-white/50 text-xs sm:text-sm font-medium backdrop-blur-sm border border-white/10 cursor-not-allowed"
          >
            <SwitchCamera className="w-4 h-4" />
            <span>Switch Camera</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={streamActive ? handleStopCamera : handleStartCamera}
            className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold shadow-md transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              streamActive
                ? 'bg-rose-500 hover:bg-rose-600'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isStarting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Starting</span>
              </>
            ) : isStopping ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Stopping</span>
              </>
            ) : streamActive ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/75 hover:bg-slate-900/90 text-white text-xs sm:text-sm font-medium backdrop-blur-sm border border-white/15 transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
            <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
