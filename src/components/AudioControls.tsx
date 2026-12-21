import { useEffect, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  Mic,
  MicOff,
  Music,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { AudioSettings } from "../audio/audioEngine";

interface AudioControlsProps {
  settings: AudioSettings;
  onToggleVoice: () => void;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
  onChangeVoiceVolume: (volume: number) => void;
  onChangeBgmVolume: (volume: number) => void;
  onChangeSfxVolume: (volume: number) => void;
  onTestVoice: () => void;
  onTestSfx: () => void;
  onToggleMuteAll: () => void;
}

export function AudioControls({
  settings,
  onToggleVoice,
  onToggleBgm,
  onToggleSfx,
  onChangeVoiceVolume,
  onChangeBgmVolume,
  onChangeSfxVolume,
  onTestVoice,
  onTestSfx,
  onToggleMuteAll,
}: AudioControlsProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!panelOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setPanelOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanelOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [panelOpen]);

  const voicePercent = settings.voiceEnabled
    ? Math.round(settings.voiceVolume * 100)
    : 0;
  const bgmPercent = settings.bgmEnabled
    ? Math.round(settings.bgmVolume * 100)
    : 0;
  const sfxPercent = settings.sfxEnabled
    ? Math.round(settings.sfxVolume * 100)
    : 0;
  const isAllMuted =
    !settings.voiceEnabled && !settings.bgmEnabled && !settings.sfxEnabled;

  const dockBtnBase =
    "inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[38px] sm:min-h-[40px] px-1.5 sm:px-2.5 py-1 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-150 active:translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600";

  return (
    <div ref={containerRef} className="relative">
      {/* Compact, Neatly Grouped Sound Control Dock */}
      <div
        className="inline-flex items-center gap-0.5 sm:gap-1 rounded-2xl bg-[#EFE8D9]/95 border border-[#DDD1BA] p-1 shadow-xs"
        role="group"
        aria-label="Kawalan Bunyi dan Suara"
      >
        <button
          type="button"
          onClick={onToggleVoice}
          aria-pressed={settings.voiceEnabled}
          aria-label={`Suara Bahasa Melayu ${settings.voiceEnabled ? "hidup" : "mati"}`}
          className={`${dockBtnBase} ${
            settings.voiceEnabled
              ? "bg-white text-emerald-950 shadow-xs border border-[#E5DAC5]"
              : "bg-transparent text-stone-500 hover:bg-white/60"
          }`}
        >
          {settings.voiceEnabled ? (
            <Volume2
              className="h-4 w-4 shrink-0 text-sky-600"
              aria-hidden="true"
            />
          ) : (
            <VolumeX
              className="h-4 w-4 shrink-0 text-stone-400"
              aria-hidden="true"
            />
          )}
          <span
            className={`hidden md:inline ${
              !settings.voiceEnabled ? "line-through" : ""
            }`}
          >
            Suara
          </span>
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full shrink-0 ${
              settings.voiceEnabled ? "bg-sky-500" : "bg-stone-300"
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onToggleBgm}
          aria-pressed={settings.bgmEnabled}
          aria-label={`Muzik latar ${settings.bgmEnabled ? "hidup" : "mati"}`}
          className={`${dockBtnBase} ${
            settings.bgmEnabled
              ? "bg-white text-emerald-950 shadow-xs border border-[#E5DAC5]"
              : "bg-transparent text-stone-500 hover:bg-white/60"
          }`}
        >
          <span className="relative inline-flex shrink-0" aria-hidden="true">
            <Music
              className={`h-4 w-4 ${
                settings.bgmEnabled ? "text-emerald-700" : "text-stone-400"
              }`}
            />
            {!settings.bgmEnabled && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="h-[1.75px] w-4 -rotate-45 rounded-full bg-stone-500" />
              </span>
            )}
          </span>
          <span
            className={`hidden md:inline ${
              !settings.bgmEnabled ? "line-through" : ""
            }`}
          >
            Muzik
          </span>
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full shrink-0 ${
              settings.bgmEnabled ? "bg-emerald-500" : "bg-stone-300"
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onToggleSfx}
          aria-pressed={settings.sfxEnabled}
          aria-label={`Kesan bunyi ${settings.sfxEnabled ? "hidup" : "mati"}`}
          className={`hidden sm:inline-flex ${dockBtnBase} ${
            settings.sfxEnabled
              ? "bg-white text-stone-900 shadow-xs border border-[#E5DAC5]"
              : "bg-transparent text-stone-500 hover:bg-white/60"
          }`}
        >
          {settings.sfxEnabled ? (
            <Bell
              className="h-4 w-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
          ) : (
            <BellOff
              className="h-4 w-4 shrink-0 text-stone-400"
              aria-hidden="true"
            />
          )}
          <span
            className={`hidden md:inline ${
              !settings.sfxEnabled ? "line-through" : ""
            }`}
          >
            Bunyi
          </span>
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full shrink-0 ${
              settings.sfxEnabled ? "bg-amber-500" : "bg-stone-300"
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => {
            onTestSfx();
            setPanelOpen((prev) => !prev);
          }}
          aria-expanded={panelOpen}
          aria-controls="pelarasan-bunyi-panel"
          aria-label="Pelarasan tahap suara dan bunyi"
          className={`${dockBtnBase} ${
            panelOpen
              ? "bg-emerald-700 text-white shadow-xs"
              : "bg-white/80 text-emerald-900 hover:bg-white border border-[#E5DAC5]"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden lg:inline">Laras</span>
        </button>
      </div>

      {/* Easy-to-Access Floating Sound Adjustment Popover */}
      {panelOpen && (
        <div
          id="pelarasan-bunyi-panel"
          role="dialog"
          aria-label="Pelarasan Suara dan Bunyi Permainan"
          className="absolute right-0 top-full mt-2.5 w-[min(20.5rem,calc(100vw-1.5rem))] rounded-3xl surface-cream-panel p-4 z-40 text-stone-800"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-stone-200/90">
            <div className="inline-flex items-center gap-2">
              <Volume2
                className="h-4 w-4 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-bold text-stone-900">
                Pelarasan Suara &amp; Bunyi
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                onTestSfx();
                setPanelOpen(false);
              }}
              aria-label="Tutup pelarasan bunyi"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFE8D9] text-stone-600 hover:text-stone-950 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3.5 space-y-4">
            {/* Bahasa Melayu Voice Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="slider-voice"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-stone-800"
                >
                  {settings.voiceEnabled ? (
                    <Mic
                      className="h-4 w-4 text-sky-600 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <MicOff
                      className="h-4 w-4 text-stone-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>Suara Bahasa Melayu</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-800 tabular-nums w-9 text-right">
                    {voicePercent}%
                  </span>
                  <button
                    type="button"
                    onClick={onToggleVoice}
                    className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      settings.voiceEnabled
                        ? "bg-sky-600 text-white"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {settings.voiceEnabled ? "HIDUP" : "MATI"}
                  </button>
                </div>
              </div>
              <input
                id="slider-voice"
                type="range"
                min={0}
                max={100}
                step={5}
                value={voicePercent}
                onChange={(e) => onChangeVoiceVolume(Number(e.target.value) / 100)}
                aria-label="Tahap kelantangan suara Bahasa Melayu"
                className="w-full h-2.5 rounded-full accent-sky-600 cursor-pointer"
              />
            </div>

            {/* BGM Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="slider-bgm"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-stone-800"
                >
                  <Music
                    className="h-4 w-4 text-emerald-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Muzik Latar</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-800 tabular-nums w-9 text-right">
                    {bgmPercent}%
                  </span>
                  <button
                    type="button"
                    onClick={onToggleBgm}
                    className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      settings.bgmEnabled
                        ? "bg-emerald-700 text-white"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {settings.bgmEnabled ? "HIDUP" : "MATI"}
                  </button>
                </div>
              </div>
              <input
                id="slider-bgm"
                type="range"
                min={0}
                max={100}
                step={5}
                value={bgmPercent}
                onChange={(e) => onChangeBgmVolume(Number(e.target.value) / 100)}
                aria-label="Tahap kelantangan muzik latar"
                className="w-full h-2.5 rounded-full accent-emerald-700 cursor-pointer"
              />
            </div>

            {/* SFX Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="slider-sfx"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-stone-800"
                >
                  <Bell
                    className="h-4 w-4 text-amber-600 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Kesan Bunyi</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-800 tabular-nums w-9 text-right">
                    {sfxPercent}%
                  </span>
                  <button
                    type="button"
                    onClick={onToggleSfx}
                    className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      settings.sfxEnabled
                        ? "bg-amber-600 text-white"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {settings.sfxEnabled ? "HIDUP" : "MATI"}
                  </button>
                </div>
              </div>
              <input
                id="slider-sfx"
                type="range"
                min={0}
                max={100}
                step={5}
                value={sfxPercent}
                onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                onMouseUp={onTestSfx}
                onTouchEnd={onTestSfx}
                onKeyUp={onTestSfx}
                aria-label="Tahap kelantangan kesan bunyi"
                className="w-full h-2.5 rounded-full accent-amber-600 cursor-pointer"
              />
            </div>

            {/* Quick Utility Buttons */}
            <div className="pt-2 border-t border-stone-200/90 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onTestVoice}
                className="btn-3d-cream inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold text-sky-900 cursor-pointer active:translate-y-0.5"
              >
                <Sparkles
                  className="h-3.5 w-3.5 text-sky-600 shrink-0"
                  aria-hidden="true"
                />
                <span>Cuba Suara BM</span>
              </button>

              <button
                type="button"
                onClick={onToggleMuteAll}
                className="btn-3d-cream inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold text-stone-700 cursor-pointer active:translate-y-0.5"
              >
                {isAllMuted ? (
                  <>
                    <Volume2
                      className="h-3.5 w-3.5 text-emerald-700 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Hidup Semua</span>
                  </>
                ) : (
                  <>
                    <VolumeX
                      className="h-3.5 w-3.5 text-stone-500 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Senyap Semua</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
