import { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Already running as standalone installed desktop/mobile app
  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="Çevrimdışı ve Bağımsız Uygulama Olarak Kur"
        className="flex h-8 items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/18 px-2.5 text-xs font-medium text-sky-100 transition-colors hover:bg-sky-500/30 focus-visible:outline-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
        <span>Uygulamayı Kur</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="iPad / iPhone Ana Ekranına Kur"
          className="flex h-8 items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/18 px-2.5 text-xs font-medium text-sky-100 transition-colors hover:bg-sky-500/30 focus-visible:outline-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
          <span>Uygulamayı Kur</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-xl border border-white/15 bg-[#090b10] p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-100">
                  iPhone / iPad Kurulumu
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Kapat"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                1. Safari araç çubuğundaki <strong>Paylaş</strong> simgesine dokunun.
                <br />
                2. Aşağı kaydırıp <strong>Ana Ekrana Ekle</strong> seçeneğini seçin.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-lg border border-white/12 bg-white/8 py-2 text-xs font-medium text-zinc-100 hover:bg-white/15 cursor-pointer"
              >
                Anladım
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineNotice() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="pointer-events-none fixed top-16 left-6 z-20 flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-[#090b10]/94 px-2.5 py-1 text-xs text-amber-200">
      <WifiOff className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
      <span>Çevrimdışı Mod · Yerel Önbellek Aktif</span>
    </div>
  );
}
