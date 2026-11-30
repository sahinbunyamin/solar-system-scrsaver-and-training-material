/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ControlDock } from './components/ControlDock';
import { EducationOverlay } from './components/EducationOverlay';
import { OfflineNotice } from './components/PWAInstallControl';
import type { CelestialObjectId } from './solar/celestialData';
import {
  SolarSystemEngine,
  type CameraPresetId,
  type HoverPayload,
} from './solar/SolarSystemEngine';

const AUTO_HIDE_MS = 5000;
const DEFAULT_SUN_BRIGHTNESS = 0.45;

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SolarSystemEngine | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordIntervalRef = useRef<number | null>(null);

  const [ready, setReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [hudVisible, setHudVisible] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [sunBrightness, setSunBrightness] = useState(DEFAULT_SUN_BRIGHTNESS);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('wide');
  const [showOrbits, setShowOrbits] = useState(false);
  const [educationMode, setEducationMode] = useState(false);
  const [hoveredObject, setHoveredObject] = useState<HoverPayload | null>(null);
  const [selectedObjectId, setSelectedObjectId] =
    useState<CelestialObjectId | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingSupported, setRecordingSupported] = useState(false);

  // Reset idle auto-hide timer so HUD fades out cleanly in screensaver mode
  const bumpActivity = useCallback(() => {
    setHudVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setHudVisible(false);
    }, AUTO_HIDE_MS);
  }, []);

  // Mount Three.js engine once in isolated container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const engine = new SolarSystemEngine(container, {
        onReady: () => setReady(true),
        onContextLost: () => setContextLost(true),
        onContextRestored: () => setContextLost(false),
        onObjectHover: (payload) => setHoveredObject(payload),
        onObjectClick: (id) => setSelectedObjectId(id),
      });
      engineRef.current = engine;

      const canvas = engine.getCanvas();
      const canRecord =
        typeof MediaRecorder !== 'undefined' &&
        typeof canvas.captureStream === 'function';
      setRecordingSupported(canRecord);
    } catch {
      setWebglError(
        'Tarayıcınızda WebGL 3B hızlandırma başlatılamadı. Lütfen donanım hızlandırmanın açık olduğundan emin olun.',
      );
    }

    bumpActivity();

    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      if (recordIntervalRef.current !== null) {
        window.clearInterval(recordIntervalRef.current);
      }
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [bumpActivity]);

  // Pointer activity reveals screensaver controls gently
  useEffect(() => {
    const onPointerMove = () => bumpActivity();
    const onPointerDown = () => bumpActivity();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [bumpActivity]);

  // Track Fullscreen API state
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const handleTogglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      engineRef.current?.setPaused(next);
      return next;
    });
    bumpActivity();
  }, [bumpActivity]);

  const handleSpeedChange = useCallback(
    (nextSpeed: number) => {
      setSpeed(nextSpeed);
      engineRef.current?.setSpeed(nextSpeed);
      bumpActivity();
    },
    [bumpActivity],
  );

  const handleSunBrightnessChange = useCallback(
    (nextBrightness: number) => {
      setSunBrightness(nextBrightness);
      engineRef.current?.setSunBrightness(nextBrightness);
      bumpActivity();
    },
    [bumpActivity],
  );

  const handleCameraPresetChange = useCallback(
    (preset: CameraPresetId) => {
      setCameraPreset(preset);
      engineRef.current?.setCameraPreset(preset);
      // In Education Mode, selecting a planet from the dock also opens its info card if a card is open
      if (
        educationMode &&
        preset !== 'wide' &&
        preset !== 'no-sun' &&
        preset !== 'ecliptic'
      ) {
        setSelectedObjectId(preset);
      }
      bumpActivity();
    },
    [bumpActivity, educationMode],
  );

  const handleResetDefaultView = useCallback(() => {
    setCameraPreset('wide');
    engineRef.current?.resetToDefaultView();
    bumpActivity();
  }, [bumpActivity]);

  const handleToggleOrbits = useCallback(() => {
    setShowOrbits((prev) => {
      const next = !prev;
      engineRef.current?.setShowOrbits(next);
      return next;
    });
    bumpActivity();
  }, [bumpActivity]);

  const handleToggleEducationMode = useCallback(() => {
    setEducationMode((prev) => {
      const next = !prev;
      engineRef.current?.setEducationMode(next);
      if (!next) {
        setHoveredObject(null);
        setSelectedObjectId(null);
      }
      return next;
    });
    bumpActivity();
  }, [bumpActivity]);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked inside embedded preview iframes
    }
    bumpActivity();
  }, [bumpActivity]);

  const handleToggleRecord = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;

    if (isRecording && mediaRecorderRef.current) {
      if (mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recordIntervalRef.current !== null) {
        window.clearInterval(recordIntervalRef.current);
        recordIntervalRef.current = null;
      }
      setIsRecording(false);
      return;
    }

    try {
      const canvas = engine.getCanvas();
      const stream = canvas.captureStream(60);
      const preferredTypes = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      const mimeType =
        preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';

      const recorder = mimeType
        ? new MediaRecorder(stream, {
            mimeType,
            videoBitsPerSecond: 10_000_000,
          })
        : new MediaRecorder(stream);

      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, {
          type: mimeType || 'video/webm',
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `gunes-sistemi-ekran-koruyucu-${Date.now()}.webm`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        window.setTimeout(() => URL.revokeObjectURL(url), 5000);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setRecordingSeconds(0);
      setIsRecording(true);
      recordIntervalRef.current = window.setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setIsRecording(false);
    }
  }, [isRecording]);

  // Keyboard shortcuts: Space (pause), E (education), H (hide HUD), F (fullscreen), R/0 (default), 1-8 (planets), Esc (close card)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePause();
      } else if (e.key === 'e' || e.key === 'E') {
        handleToggleEducationMode();
      } else if (e.key === 'Escape') {
        setSelectedObjectId(null);
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((c) => !c);
        bumpActivity();
      } else if (e.key === 'f' || e.key === 'F') {
        handleToggleFullscreen();
      } else if (e.key === 'r' || e.key === 'R' || e.key === '0') {
        handleResetDefaultView();
      } else if (e.key === '1') {
        handleCameraPresetChange('mercury');
      } else if (e.key === '2') {
        handleCameraPresetChange('venus');
      } else if (e.key === '3') {
        handleCameraPresetChange('earth');
      } else if (e.key === '4') {
        handleCameraPresetChange('mars');
      } else if (e.key === '5') {
        handleCameraPresetChange('jupiter');
      } else if (e.key === '6') {
        handleCameraPresetChange('saturn');
      } else if (e.key === '7') {
        handleCameraPresetChange('uranus');
      } else if (e.key === '8') {
        handleCameraPresetChange('neptune');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    bumpActivity,
    handleCameraPresetChange,
    handleResetDefaultView,
    handleToggleEducationMode,
    handleToggleFullscreen,
    handleTogglePause,
  ]);

  const hideCursor = !hudVisible && !educationMode && !isRecording;

  return (
    <main
      className={`relative h-screen w-screen overflow-hidden bg-black ${
        hideCursor ? 'cursor-none' : 'cursor-default'
      }`}
    >
      {/* Isolated WebGL canvas mount container */}
      <div
        ref={mountRef}
        className="h-full w-full"
        aria-label="Güneş Sistemi 3B Ekran Koruyucu ve Eğitim Uygulaması"
      />

      {/* Offline resilience notice */}
      <OfflineNotice />

      {/* Interactive Education Mode hover tooltips & click fact sheet cards */}
      {ready && !webglError && (
        <EducationOverlay
          enabled={educationMode}
          hovered={hoveredObject}
          selectedId={selectedObjectId}
          onCloseSelected={() => setSelectedObjectId(null)}
          onFocusObject={handleCameraPresetChange}
        />
      )}

      {/* Graceful loading backdrop while procedural planetary textures compile */}
      {!ready && !webglError && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-black">
          <div className="text-center">
            <p className="text-sm font-medium tracking-wide text-zinc-200">
              Güneş Sistemi Hazırlanıyor
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Gezegen dokuları ve ışık efektleri oluşturuluyor
            </p>
          </div>
        </div>
      )}

      {/* WebGL fallback or context-lost notice */}
      {(webglError || contextLost) && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#030408] p-6">
          <div className="max-w-md rounded-xl border border-white/10 bg-[#0b0e16] p-6 text-center">
            <h2 className="text-base font-semibold text-zinc-100">
              {contextLost ? 'Grafik Bağlantısı Kesildi' : '3B Görünüm Başlatılamadı'}
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              {webglError ||
                'WebGL bağlamı geçici olarak kesildi. Sayfayı yenileyerek uygulamayı yeniden başlatabilirsiniz.'}
            </p>
          </div>
        </div>
      )}

      {/* Minimal, auto-hiding collapsible bottom dock */}
      {ready && !webglError && (
        <ControlDock
          visible={hudVisible}
          collapsed={dockCollapsed}
          onToggleCollapse={() => {
            setDockCollapsed((prev) => !prev);
            bumpActivity();
          }}
          paused={paused}
          onTogglePause={handleTogglePause}
          speed={speed}
          onSpeedChange={handleSpeedChange}
          sunBrightness={sunBrightness}
          onSunBrightnessChange={handleSunBrightnessChange}
          cameraPreset={cameraPreset}
          onCameraPresetChange={handleCameraPresetChange}
          onResetDefaultView={handleResetDefaultView}
          showOrbits={showOrbits}
          onToggleOrbits={handleToggleOrbits}
          educationMode={educationMode}
          onToggleEducationMode={handleToggleEducationMode}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          isRecording={isRecording}
          recordingSeconds={recordingSeconds}
          recordingSupported={recordingSupported}
          onToggleRecord={handleToggleRecord}
          onInteraction={bumpActivity}
        />
      )}
    </main>
  );
}
