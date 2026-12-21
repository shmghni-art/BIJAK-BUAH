import { useState } from "react";
import { CheckCircle2, Download, Loader2, WifiOff, X } from "lucide-react";
import { audioEngine } from "../audio/audioEngine";
import { usePWAInstall } from "../hooks/usePWAInstall";
import type { OfflineStatusSnapshot } from "../offline/offlineManager";

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Sembunyikan secara automatik apabila sudah dipasang dalam mod standalone / APK
  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void audioEngine.unlock();
          void audioEngine.playSfx("click");
          void install();
        }}
        aria-label="Pasang aplikasi 50 Jenis Buah"
        className="btn-3d-emerald inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-bold text-white transition-transform duration-150 active:translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">Pasang Aplikasi</span>
        <span className="md:hidden">Pasang</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            void audioEngine.unlock();
            void audioEngine.playSfx("click");
            setShowIOSGuide(true);
          }}
          aria-label="Cara pasang aplikasi di iPhone atau iPad"
          className="btn-3d-cream inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-semibold text-emerald-900 transition-transform duration-150 active:translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <Download
            className="h-4 w-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Pasang iOS</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          >
            <div className="w-full max-w-sm rounded-3xl surface-cream-panel p-6 text-stone-800">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="font-display text-xl font-bold text-emerald-900"
                >
                  Pasang di iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    void audioEngine.playSfx("click");
                    setShowIOSGuide(false);
                  }}
                  aria-label="Tutup panduan"
                  className="rounded-xl p-1 text-stone-500 hover:bg-stone-100 hover:text-stone-800 cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-stone-700 list-decimal list-inside leading-relaxed">
                <li>
                  Tekan butang <strong>Kongsi (Share)</strong> pada bar Safari.
                </li>
                <li>
                  Tatal ke bawah dan pilih{" "}
                  <strong>Tambah ke Skrin Utama (Add to Home Screen)</strong>.
                </li>
                <li>
                  Tekan <strong>Tambah</strong> untuk bermain 100% tanpa
                  internet.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => {
                  void audioEngine.playSfx("click");
                  setShowIOSGuide(false);
                }}
                className="mt-5 w-full btn-3d-emerald min-h-[46px] rounded-2xl text-white font-display text-base font-bold cursor-pointer"
              >
                Faham
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

interface OfflineReadinessPanelProps {
  status: OfflineStatusSnapshot;
  onRetryCache: () => void;
}

export function OfflineReadinessPanel({
  status,
  onRetryCache,
}: OfflineReadinessPanelProps) {
  return (
    <div className="mt-4 rounded-2xl bg-[#F5EFE2]/90 border border-[#E2D6BE] px-3.5 py-2.5 text-xs text-stone-700">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {status.offlineReady ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>
              100% Luar Talian · {status.imagesCached}/{status.imagesTotal} buah
              3D + suara BM &amp; muzik
            </span>
          </span>
        ) : status.isCachingAssets ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800">
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin text-amber-700"
              aria-hidden="true"
            />
            <span>
              Menyimpan aset tempatan: {status.imagesCached}/
              {status.imagesTotal} buah · {status.voiceCached}/
              {status.voiceTotal} suara...
            </span>
          </span>
        ) : !status.isOnline ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-900">
            <WifiOff
              className="h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <span>
              Mod Luar Talian · {status.imagesCached}/{status.imagesTotal} buah
              3D + suara BM
            </span>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => {
              void audioEngine.unlock();
              void audioEngine.playSfx("click");
              onRetryCache();
            }}
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Simpan semua aset luar talian ({status.imagesCached}/
              {status.imagesTotal} buah + {status.voiceCached}/{status.voiceTotal}{" "}
              suara)
            </span>
          </button>
        )}

        <span className="text-[11px] font-medium text-stone-500 tabular-nums shrink-0">
          {status.isNativeApp ? "APK Luar Talian" : "~7.5 MB"}
        </span>
      </div>
    </div>
  );
}

export function OfflineBanner({
  isOnline,
  isNativeApp = false,
}: {
  isOnline: boolean;
  isNativeApp?: boolean;
}) {
  // Aplikasi APK Android dibungkus 100% luar talian; tidak perlu tunjuk amaran tanpa internet
  if (isOnline || isNativeApp) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-3 z-40 inline-flex items-center gap-2 rounded-2xl bg-amber-900/95 px-3.5 py-2 text-xs font-semibold text-amber-50 shadow-lg border border-amber-700/60"
    >
      <WifiOff
        className="h-3.5 w-3.5 shrink-0 text-amber-300"
        aria-hidden="true"
      />
      <span>Mod Luar Talian — suara BM &amp; 50 buah 3D aktif 100%</span>
    </div>
  );
}
