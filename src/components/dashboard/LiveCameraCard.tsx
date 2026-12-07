import { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  SignApiError,
  predictFrame,
  startCamera,
  stopCamera,
} from '../../services/signService';

const CAPTURE_FPS = 15;
const CAPTURE_INTERVAL_MS = Math.round(1000 / CAPTURE_FPS);
const MAX_CAPTURE_WIDTH = 480;

function stopMediaStream(stream: MediaStream | null) {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

export function LiveCameraCard() {
  const {
    setIsCameraActive,
    sessionId,
    applyRecognitionState,
    setRecognitionError,
  } = useApp();

  const [streamActive, setStreamActive] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceIndex, setSelectedDeviceIndex] = useState(0);

  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const captureIntervalRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);
  const streamActiveRef = useRef(false);

  const stopCaptureLoop = useCallback(() => {
    if (captureIntervalRef.current !== null) {
      window.clearInterval(captureIntervalRef.current);
      captureIntervalRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    inFlightRef.current = false;
  }, []);

  const releaseLocalMedia = useCallback(() => {
    stopCaptureLoop();
    stopMediaStream(mediaStreamRef.current);
    mediaStreamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stopCaptureLoop]);

  useEffect(() => {
    streamActiveRef.current = streamActive;
  }, [streamActive]);

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        setVideoDevices(devices.filter((d) => d.kind === 'videoinput'));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!streamActive || !videoRef.current || !mediaStreamRef.current) {
      return;
    }

    const video = videoRef.current;
    video.srcObject = mediaStreamRef.current;
    void video.play().catch(() => {});
  }, [streamActive]);

  useEffect(() => {
    if (!streamActive) {
      stopCaptureLoop();
      return;
    }

    let cancelled = false;

    const captureAndSendFrame = () => {
      if (cancelled || inFlightRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) {
        return;
      }

      const targetWidth = Math.min(video.videoWidth, MAX_CAPTURE_WIDTH);
      const targetHeight = Math.max(
        1,
        Math.round((video.videoHeight / video.videoWidth) * targetWidth),
      );

      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
      inFlightRef.current = true;

      canvas.toBlob(
        async (blob) => {
          if (cancelled || !blob || !streamActiveRef.current) {
            inFlightRef.current = false;
            return;
          }

          const controller = new AbortController();
          abortControllerRef.current = controller;

          try {
            const state = await predictFrame(blob, sessionId, controller.signal);
            if (!cancelled && streamActiveRef.current) {
              applyRecognitionState(state);
            }
          } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
              return;
            }
            if (!cancelled && streamActiveRef.current) {
              setRecognitionError(
                err instanceof Error
                  ? `Backend disconnected: ${err.message}`
                  : 'Unable to send frame to recognition backend.',
              );
            }
          } finally {
            if (abortControllerRef.current === controller) {
              abortControllerRef.current = null;
            }
            inFlightRef.current = false;
          }
        },
        'image/jpeg',
        0.72,
      );
    };

    captureIntervalRef.current = window.setInterval(
      captureAndSendFrame,
      CAPTURE_INTERVAL_MS,
    );

    return () => {
      cancelled = true;
      stopCaptureLoop();
    };
  }, [
    streamActive,
    sessionId,
    applyRecognitionState,
    setRecognitionError,
    stopCaptureLoop,
  ]);

  useEffect(() => {
    return () => {
      const wasActive = streamActiveRef.current;
      releaseLocalMedia();
      if (wasActive) {
        setIsCameraActive(false);
        void stopCamera(sessionId).catch(() => {});
      }
    };
  }, [releaseLocalMedia, sessionId, setIsCameraActive]);

  const startStreamWithDevice = async (deviceIndex: number) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
        'Browser camera API is unavailable. Use HTTPS or localhost.',
      );
    }

    const chosenDevice = videoDevices[deviceIndex];
    const videoConstraints: MediaTrackConstraints = chosenDevice?.deviceId
      ? {
          deviceId: { exact: chosenDevice.deviceId },
          width: { ideal: 640 },
          height: { ideal: 480 },
        }
      : {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        };

    const stream = await navigator.mediaDevices.getUserMedia({
      video: videoConstraints,
      audio: false,
    });

    try {
      const result = await startCamera(sessionId);
      if (!result.camera_active) {
        throw new Error('Backend session did not activate.');
      }
    } catch (err) {
      stopMediaStream(stream);
      throw err;
    }

    if (navigator.mediaDevices.enumerateDevices) {
      navigator.mediaDevices
        .enumerateDevices()
        .then((devices) => {
          setVideoDevices(devices.filter((d) => d.kind === 'videoinput'));
        })
        .catch(() => {});
    }

    releaseLocalMedia();
    mediaStreamRef.current = stream;
    setStreamActive(true);
    setIsCameraActive(true);
  };

  const handleStartCamera = async () => {
    if (isStarting || isStopping || streamActive) return;

    setIsStarting(true);
    setCameraError(null);

    try {
      await startStreamWithDevice(selectedDeviceIndex);
    } catch (err) {
      releaseLocalMedia();
      setStreamActive(false);
      setIsCameraActive(false);
      if (err instanceof SignApiError) {
        setCameraError(err.message);
      } else if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setCameraError(
          'Camera permission denied. Please allow webcam access in your browser.',
        );
      } else if (err instanceof DOMException && err.name === 'NotFoundError') {
        setCameraError('No webcam device found on this device.');
      } else if (err instanceof Error) {
        setCameraError(err.message);
      } else {
        setCameraError(
          'Unable to start camera. Check browser permissions and backend server.',
        );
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
    releaseLocalMedia();

    try {
      await stopCamera(sessionId);
    } catch (err) {
      if (err instanceof SignApiError) {
        setCameraError(err.message);
      } else {
        setCameraError('Failed to reset backend recognition session cleanly.');
      }
    } finally {
      setIsStopping(false);
    }
  };

  const handleSwitchCamera = async () => {
    if (videoDevices.length <= 1 || isStarting || isStopping) return;

    const nextIndex = (selectedDeviceIndex + 1) % videoDevices.length;
    setSelectedDeviceIndex(nextIndex);

    if (!streamActive) return;

    setIsStarting(true);
    setCameraError(null);
    try {
      await startStreamWithDevice(nextIndex);
    } catch (err) {
      releaseLocalMedia();
      setStreamActive(false);
      setIsCameraActive(false);
      setCameraError(
        err instanceof Error ? err.message : 'Unable to switch camera.',
      );
    } finally {
      setIsStarting(false);
    }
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
  const canSwitchCamera = videoDevices.length > 1;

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
          Browser Webcam • {CAPTURE_FPS} FPS
        </span>
      </div>

      {/* Camera Preview Container */}
      <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 select-none">
        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        {isStarting ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 bg-slate-900 text-slate-300">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-3">
              <Loader2 className="w-7 h-7 text-blue-400 animate-spin" />
            </div>
            <p className="text-base font-semibold text-white">Starting Camera...</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Requesting browser webcam access and connecting to Ishara backend.
            </p>
          </div>
        ) : streamActive ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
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
                'Click Start below to enable your browser webcam and begin sign recognition.'}
            </p>
          </div>
        )}

        {/* Bottom Overlay Camera Controls */}
        <div className="absolute bottom-3.5 inset-x-3 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            disabled={!canSwitchCamera || isBusy}
            onClick={handleSwitchCamera}
            title={
              canSwitchCamera
                ? 'Switch between available cameras'
                : 'Only one camera detected'
            }
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium backdrop-blur-sm border transition-colors ${
              canSwitchCamera && !isBusy
                ? 'bg-slate-900/75 hover:bg-slate-900/90 text-white border-white/15 cursor-pointer'
                : 'bg-slate-900/55 text-white/50 border-white/10 cursor-not-allowed'
            }`}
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
