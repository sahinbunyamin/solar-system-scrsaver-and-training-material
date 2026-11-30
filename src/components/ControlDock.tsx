import {
  ChevronDown,
  ChevronUp,
  CircleDot,
  GraduationCap,
  Maximize2,
  Minimize2,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Square,
  Sun,
  Video,
} from 'lucide-react';
import type { CameraPresetId, PlanetId } from '../solar/SolarSystemEngine';
import { PWAInstallButton } from './PWAInstallControl';

export interface ControlDockProps {
  visible: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  paused: boolean;
  onTogglePause: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  sunBrightness: number;
  onSunBrightnessChange: (value: number) => void;
  cameraPreset: CameraPresetId;
  onCameraPresetChange: (preset: CameraPresetId) => void;
  onResetDefaultView: () => void;
  showOrbits: boolean;
  onToggleOrbits: () => void;
  educationMode: boolean;
  onToggleEducationMode: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  isRecording: boolean;
  recordingSeconds: number;
  recordingSupported: boolean;
  onToggleRecord: () => void;
  onInteraction: () => void;
}

const SPEED_OPTIONS = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
  { value: 4, label: '4×' },
  { value: 6, label: '6×' },
  { value: 8, label: '8×' },
];

const OVERVIEW_OPTIONS: { id: 'wide' | 'no-sun' | 'ecliptic'; label: string }[] = [
  { id: 'wide', label: 'Geniş Sistem' },
  { id: 'no-sun', label: 'Güneşsiz Açı' },
  { id: 'ecliptic', label: 'Ekliptik' },
];

const PLANET_OPTIONS: { id: PlanetId; label: string }[] = [
  { id: 'mercury', label: 'Merkür' },
  { id: 'venus', label: 'Venüs' },
  { id: 'earth', label: 'Dünya' },
  { id: 'mars', label: 'Mars' },
  { id: 'jupiter', label: 'Jüpiter' },
  { id: 'saturn', label: 'Satürn' },
  { id: 'uranus', label: 'Uranüs' },
  { id: 'neptune', label: 'Neptün' },
];

const VIEW_LABELS: Record<CameraPresetId, string> = {
  wide: 'Güneş Sistemi · Geniş Açı',
  'no-sun': 'Dış Uzay · Güneşsiz Kadraj',
  ecliptic: 'Ekliptik Düzlem · Süzülüş',
  mercury: 'Merkür · Yakın İnceleme',
  venus: 'Venüs · Yakın İnceleme',
  earth: 'Dünya ve Ay · Yakın İnceleme',
  mars: 'Mars · Yakın İnceleme',
  jupiter: 'Jüpiter ve Uyduları · Yakın İnceleme',
  saturn: 'Satürn ve Halkaları · Yakın İnceleme',
  uranus: 'Uranüs · Yakın İnceleme',
  neptune: 'Neptün · Yakın İnceleme',
};

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ControlDock({
  visible,
  collapsed,
  onToggleCollapse,
  paused,
  onTogglePause,
  speed,
  onSpeedChange,
  sunBrightness,
  onSunBrightnessChange,
  cameraPreset,
  onCameraPresetChange,
  onResetDefaultView,
  showOrbits,
  onToggleOrbits,
  educationMode,
  onToggleEducationMode,
  isFullscreen,
  onToggleFullscreen,
  isRecording,
  recordingSeconds,
  recordingSupported,
  onToggleRecord,
  onInteraction,
}: ControlDockProps) {
  const hudVisible = visible || isRecording || educationMode;
  const brightnessPercent = Math.round(sunBrightness * 100);

  return (
    <>
      {/* Minimal auto-hiding title in top-left — never obstructs the 3D viewport */}
      <header
        className={`pointer-events-none fixed top-5 left-6 z-10 transition-opacity duration-500 ${
          hudVisible && !collapsed ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <h1 className="text-sm font-medium tracking-wide text-zinc-100/90">
          Helios
        </h1>
        <p className="mt-0.5 text-xs text-zinc-400/85">
          {VIEW_LABELS[cameraPreset]}
        </p>
      </header>

      {/* Single collapsible bottom dock (zero backdrop-blur over WebGL, zero side panels) */}
      <div
        onMouseEnter={onInteraction}
        onMouseMove={onInteraction}
        className={`fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center transition-all duration-300 ease-out ${
          hudVisible
            ? 'pointer-events-auto opacity-100 translate-y-0'
            : 'pointer-events-none opacity-0 translate-y-3'
        }`}
        style={{ maxWidth: 'min(1140px, 96vw)' }}
      >
        {/* Collapse / Expand toggle tab */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          title={collapsed ? 'Kontrolleri Göster (H)' : 'Kontrolleri Gizle (H)'}
          className="mb-1.5 flex items-center gap-1.5 rounded-t-lg border border-white/12 bg-[#090b10]/94 px-3 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {collapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kontrolleri Göster</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kontrolleri Gizle</span>
            </>
          )}
        </button>

        {/* Main consolidated two-row compact dock surface */}
        {!collapsed && (
          <div className="flex flex-col gap-2 rounded-xl border border-white/12 bg-[#090b10]/94 px-4 py-2.5 shadow-2xl">
            {/* Row 1: Education Mode, Playback, Speeds (0.5x–8x), Sun Potentiometer, Reset & Export/Install */}
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
              {/* Interactive Education Mode Toggle */}
              <button
                type="button"
                onClick={onToggleEducationMode}
                aria-pressed={educationMode}
                title="Eğitim Modu: Gezegen ve uyduların üzerine gelerek veya tıklayarak bilgi alın (E)"
                className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 cursor-pointer ${
                  educationMode
                    ? 'border-sky-400/55 bg-sky-500/22 text-sky-100'
                    : 'border-white/10 bg-white/5 text-zinc-200 hover:border-sky-400/35 hover:bg-sky-500/12 hover:text-sky-100'
                }`}
              >
                <GraduationCap
                  className={`h-3.5 w-3.5 ${educationMode ? 'text-sky-300' : 'text-sky-400/80'}`}
                  aria-hidden="true"
                />
                <span>Eğitim Modu</span>
              </button>

              <div className="hidden h-5 w-px bg-white/10 sm:block" aria-hidden="true" />

              {/* Play / Pause */}
              <button
                type="button"
                onClick={onTogglePause}
                title={paused ? 'Devam Et (Boşluk)' : 'Duraklat (Boşluk)'}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs font-medium text-zinc-100 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {paused ? (
                  <>
                    <Play className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>Oynat</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>Duraklat</span>
                  </>
                )}
              </button>

              {/* Speed Segmented Control: 0.5x - 8x */}
              <div
                className="flex items-center gap-0.5 rounded-lg bg-white/5 p-0.5"
                role="group"
                aria-label="Oynatma Hızı"
              >
                {SPEED_OPTIONS.map((opt) => {
                  const active = speed === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onSpeedChange(opt.value)}
                      className={`h-7 rounded-md px-2 text-xs font-medium font-mono-tabular transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                          : 'text-zinc-400 hover:text-zinc-100 border border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="hidden h-5 w-px bg-white/10 sm:block" aria-hidden="true" />

              {/* Sun Brightness Potentiometer */}
              <label
                htmlFor="sun-brightness-slider"
                className="flex h-8 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-zinc-300 whitespace-nowrap shrink-0"
                title="Güneş Parlaklığını Ayarla"
              >
                <Sun className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                <span className="hidden lg:inline text-zinc-400">Güneş</span>
                <input
                  id="sun-brightness-slider"
                  type="range"
                  min={0.1}
                  max={1.5}
                  step={0.05}
                  value={sunBrightness}
                  onChange={(e) => onSunBrightnessChange(parseFloat(e.target.value))}
                  aria-label="Güneş Parlaklığı"
                  className="sun-slider w-20 sm:w-22 cursor-pointer"
                />
                <span className="w-9 text-right text-[11px] font-mono-tabular text-amber-200/90">
                  {brightnessPercent}%
                </span>
              </label>

              <div className="hidden h-5 w-px bg-white/10 sm:block" aria-hidden="true" />

              {/* Orbit Guides Toggle */}
              <button
                type="button"
                onClick={onToggleOrbits}
                aria-pressed={showOrbits}
                title="Yörünge Çizgilerini Göster / Gizle"
                className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer ${
                  showOrbits
                    ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                    : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/12 hover:text-white'
                }`}
              >
                <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Yörüngeler</span>
              </button>

              {/* Quick Factory Default Camera Reset */}
              <button
                type="button"
                onClick={onResetDefaultView}
                title="Varsayılan Fabrika Açısına Dön (R)"
                className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/40 hover:bg-amber-500/12 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Varsayılan Açı</span>
              </button>

              {/* Video Recording / WebM Export */}
              {recordingSupported && (
                <button
                  type="button"
                  onClick={onToggleRecord}
                  title={
                    isRecording
                      ? 'Kaydı Durdur ve İndir'
                      : 'Ekran Koruyucu Videosu Kaydet (WebM)'
                  }
                  className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer ${
                    isRecording
                      ? 'border-red-400/50 bg-red-600/25 text-red-100 hover:bg-red-600/35'
                      : 'border-white/10 bg-white/5 text-zinc-200 hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="h-3 w-3 fill-red-400 text-red-400" aria-hidden="true" />
                      <span className="font-mono-tabular">
                        Bitir · {formatDuration(recordingSeconds)}
                      </span>
                    </>
                  ) : (
                    <>
                      <Video className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      <span>Video Kaydet</span>
                    </>
                  )}
                </button>
              )}

              {/* Standalone Offline PWA Install Button (auto-hides when already installed) */}
              <PWAInstallButton />

              {/* Fullscreen Toggle */}
              <button
                type="button"
                onClick={onToggleFullscreen}
                title={isFullscreen ? 'Tam Ekrandan Çık (F)' : 'Tam Ekran (F)'}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Çıkış</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tam Ekran</span>
                  </>
                )}
              </button>
            </div>

            {/* Hairline row divider */}
            <div className="h-px w-full bg-white/8" aria-hidden="true" />

            {/* Row 2: Overview Angles + Close-up Focus for All 8 Planets */}
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5">
              {/* Overview Angles */}
              <div
                className="flex items-center gap-0.5 rounded-lg bg-white/5 p-0.5"
                role="group"
                aria-label="Genel Kamera Açıları"
              >
                {OVERVIEW_OPTIONS.map((cam) => {
                  const active = cameraPreset === cam.id;
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => onCameraPresetChange(cam.id)}
                      className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-zinc-100 text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {cam.label}
                    </button>
                  );
                })}
              </div>

              <div className="hidden h-5 w-px bg-white/10 md:block" aria-hidden="true" />

              {/* Close-up Inspection Angles for All 8 Planets */}
              <div
                className="flex flex-wrap items-center justify-center gap-0.5 rounded-lg bg-white/5 p-0.5"
                role="group"
                aria-label="Gezegen Yakın İnceleme Açıları"
              >
                {PLANET_OPTIONS.map((planet) => {
                  const active = cameraPreset === planet.id;
                  return (
                    <button
                      key={planet.id}
                      type="button"
                      onClick={() => onCameraPresetChange(planet.id)}
                      className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-amber-500/25 text-amber-100 border border-amber-400/50'
                          : 'text-zinc-400 hover:text-zinc-100 border border-transparent'
                      }`}
                    >
                      {planet.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Quiet inline recording note when dock is collapsed */}
        {isRecording && collapsed && (
          <div className="mt-1 flex items-center gap-2 rounded-lg border border-red-500/30 bg-[#090b10]/92 px-3 py-1 text-xs text-red-200">
            <CircleDot className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
            <span className="font-mono-tabular">Kayıt · {formatDuration(recordingSeconds)}</span>
            <button
              type="button"
              onClick={onToggleRecord}
              className="ml-1 underline hover:text-white cursor-pointer"
            >
              Durdur
            </button>
          </div>
        )}
      </div>
    </>
  );
}
