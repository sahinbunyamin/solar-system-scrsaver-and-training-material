import { Compass, X } from 'lucide-react';
import {
  CELESTIAL_DATA,
  type CelestialObjectId,
} from '../solar/celestialData';
import type { CameraPresetId, HoverPayload } from '../solar/SolarSystemEngine';

export interface EducationOverlayProps {
  enabled: boolean;
  hovered: HoverPayload | null;
  selectedId: CelestialObjectId | null;
  onCloseSelected: () => void;
  onFocusObject: (preset: CameraPresetId) => void;
}

export function EducationOverlay({
  enabled,
  hovered,
  selectedId,
  onCloseSelected,
  onFocusObject,
}: EducationOverlayProps) {
  if (!enabled) return null;

  const hoveredInfo = hovered ? CELESTIAL_DATA[hovered.id] : null;
  const selectedInfo = selectedId ? CELESTIAL_DATA[selectedId] : null;

  // Clamp tooltip safely inside viewport bounds
  const tooltipX = hovered
    ? Math.min(hovered.x + 18, Math.max(16, window.innerWidth - 290))
    : 0;
  const tooltipY = hovered
    ? Math.min(hovered.y + 18, Math.max(16, window.innerHeight - 130))
    : 0;

  return (
    <>
      {/* Subtle single-line guidance when Education Mode is active and no card is open */}
      {!selectedInfo && (
        <div className="pointer-events-none fixed top-5 left-1/2 z-10 -translate-x-1/2 rounded-lg border border-sky-400/25 bg-[#090b10]/92 px-3.5 py-1.5 text-xs text-sky-100/90 whitespace-nowrap">
          Eğitim Modu Açık · İpucu için gezegenlerin üzerine gelin, detay için tıklayın
        </div>
      )}

      {/* Floating hover tooltip ("ipucu") following cursor */}
      {hovered && hoveredInfo && hovered.id !== selectedId && (
        <div
          role="tooltip"
          style={{
            transform: `translate3d(${tooltipX}px, ${tooltipY}px, 0)`,
          }}
          className="pointer-events-none fixed top-0 left-0 z-30 w-68 rounded-lg border border-white/15 bg-[#090b10]/95 px-3.5 py-2.5 shadow-2xl"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-zinc-100">
              {hoveredInfo.name}
            </span>
            <span className="text-[11px] text-zinc-400 truncate">
              {hoveredInfo.category}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-300">
            {hoveredInfo.shortHint}
          </p>
          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-1.5 text-[11px] text-zinc-400">
            <span className="font-mono-tabular">
              {hoveredInfo.stats[0]?.label}: {hoveredInfo.stats[0]?.value}
            </span>
            <span className="text-sky-300">Tıklayın</span>
          </div>
        </div>
      )}

      {/* Detailed Student Fact Sheet Card anchored top-right (central 3D viewport stays clear) */}
      {selectedInfo && (
        <aside
          aria-label={`${selectedInfo.name} bilgi kartı`}
          className="fixed top-5 right-5 z-20 w-[340px] max-w-[calc(100vw-2.5rem)] rounded-xl border border-white/14 bg-[#090b10]/96 p-4 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {selectedInfo.name}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                {selectedInfo.category}
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseSelected}
              aria-label="Bilgi kartını kapat"
              title="Kapat (Esc)"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-400 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400 cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Summary */}
          <p className="mt-3 text-xs leading-relaxed text-zinc-300">
            {selectedInfo.summary}
          </p>

          {/* 2x2 Tabular Scientific Metrics Grid */}
          <dl className="mt-3.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
            {selectedInfo.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-2"
              >
                <dt className="text-[11px] text-zinc-400">{stat.label}</dt>
                <dd className="mt-0.5 text-xs font-medium font-mono-tabular text-zinc-100">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Did You Know Box (subtle hairline border, no thick left bar) */}
          <div className="mt-3 rounded-lg border border-sky-400/20 bg-sky-500/[0.07] px-3 py-2.5">
            <p className="text-[11px] font-medium text-sky-300">
              Biliyor muydunuz?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-200">
              {selectedInfo.funFact}
            </p>
          </div>

          {/* Action Row */}
          {selectedInfo.focusPreset && (
            <div className="mt-3.5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => onFocusObject(selectedInfo.focusPreset!)}
                className="flex h-8 items-center gap-1.5 rounded-lg bg-sky-500/20 border border-sky-400/40 px-3 text-xs font-medium text-sky-100 transition-colors hover:bg-sky-500/30 focus-visible:outline-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {selectedInfo.focusPreset === 'wide'
                    ? 'Geniş Açıya Geç'
                    : 'Yakından İncele'}
                </span>
              </button>
            </div>
          )}
        </aside>
      )}
    </>
  );
}
