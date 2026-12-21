import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { RefreshCw, Sparkles, Star } from "lucide-react";
import { audioEngine } from "../audio/audioEngine";
import { FruitArtwork } from "./FruitArtwork";
import type { FruitItem } from "../data/fruits";

interface HomeHeroStageProps {
  categoryFruits: FruitItem[];
  discoveredCount: number;
  totalFruits: number;
  totalStarsEarned: number;
  onSelectSpotlightFruit: (fruit: FruitItem) => void;
}

const BOB_CLASSES = [
  "animate-fruit-bob-1",
  "animate-fruit-bob-2",
  "animate-fruit-bob-3",
] as const;

const SHADOW_CLASSES = [
  "animate-fruit-shadow-1",
  "animate-fruit-shadow-2",
  "animate-fruit-shadow-3",
] as const;

const CONFETTI_SPARKS: Array<{ tx: string; ty: string; color: string }> = [
  { tx: "-28px", ty: "-28px", color: "#F59E0B" },
  { tx: "28px", ty: "-26px", color: "#10B981" },
  { tx: "-24px", ty: "16px", color: "#F43F5E" },
  { tx: "26px", ty: "14px", color: "#38BDF8" },
];

export function HomeHeroStage({
  categoryFruits,
  discoveredCount,
  totalFruits,
  totalStarsEarned,
  onSelectSpotlightFruit,
}: HomeHeroStageProps) {
  const [groupIndex, setGroupIndex] = useState(0);
  const [poppedFruit, setPoppedFruit] = useState<{ id: string; seq: number } | null>(null);
  const [activeFruitName, setActiveFruitName] = useState<string | null>(null);
  const popTimerRef = useRef<number | null>(null);

  // Clean up pending pop timer on unmount
  useEffect(() => {
    return () => {
      if (popTimerRef.current !== null) {
        window.clearTimeout(popTimerRef.current);
      }
    };
  }, []);

  // Reset carousel index when category changes
  useEffect(() => {
    setGroupIndex(0);
    setActiveFruitName(null);
  }, [categoryFruits]);

  // Gently cycle the 3 bouncing 3D fruit friends every 5.2 seconds
  useEffect(() => {
    if (categoryFruits.length <= 3) return;
    const timer = window.setInterval(() => {
      setGroupIndex((prev) => (prev + 3) % categoryFruits.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [categoryFruits.length]);

  const trio = useMemo(() => {
    if (categoryFruits.length === 0) return [];
    const count = Math.min(3, categoryFruits.length);
    const items: FruitItem[] = [];
    for (let i = 0; i < count; i += 1) {
      items.push(categoryFruits[(groupIndex + i) % categoryFruits.length]);
    }
    return items;
  }, [categoryFruits, groupIndex]);

  const progressPercent =
    totalFruits > 0 ? Math.min(100, Math.round((discoveredCount / totalFruits) * 100)) : 0;

  const handleTapHeroFruit = (fruit: FruitItem) => {
    // onSelectSpotlightFruit handles audio unlock, single click SFX, BM voice & BGM start
    const nextSeq = Date.now();
    setPoppedFruit({ id: fruit.id, seq: nextSeq });
    setActiveFruitName(fruit.spokenName);
    onSelectSpotlightFruit(fruit);
    if (popTimerRef.current !== null) {
      window.clearTimeout(popTimerRef.current);
    }
    popTimerRef.current = window.setTimeout(() => {
      popTimerRef.current = null;
      setPoppedFruit((curr) => (curr?.seq === nextSeq ? null : curr));
    }, 520);
  };

  const handleShuffleTrio = () => {
    if (categoryFruits.length <= 3) return;
    void audioEngine.unlock();
    void audioEngine.playSfx("click");
    audioEngine.ensureBgmIfEnabled();
    setGroupIndex((prev) => (prev + 3) % categoryFruits.length);
    setActiveFruitName(null);
  };

  return (
    <div>
      {/* Animated Sunlit Mini Orchard Stage with 3 Bouncing Interactive 3D Fruits */}
      <div className="relative overflow-hidden rounded-[1.5rem] border-2 border-[#E3D7BC] bg-gradient-to-b from-[#D7F1FF] via-[#F2FBE7] to-[#D4EFAA] px-3 pt-4 pb-3.5 shadow-inner">
        {/* Festive Orchard Bunting Flags along the Top Rim */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 22"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 h-4 w-full opacity-90"
        >
          <path
            d="M0 2 Q90 14 180 6 T360 2"
            fill="none"
            stroke="#C7AE83"
            strokeWidth="1.5"
          />
          <polygon points="18,4 38,6 26,18" fill="#F59E0B" />
          <polygon points="56,7 76,8 65,19" fill="#F43F5E" />
          <polygon points="94,9 114,9 104,20" fill="#10B981" />
          <polygon points="134,8 154,7 145,19" fill="#38BDF8" />
          <polygon points="174,6 194,7 184,18" fill="#FB923C" />
          <polygon points="214,8 234,9 224,20" fill="#A855F7" />
          <polygon points="254,9 274,8 265,19" fill="#10B981" />
          <polygon points="294,7 314,6 305,18" fill="#F59E0B" />
          <polygon points="330,4 348,3 340,15" fill="#F43F5E" />
        </svg>

        {/* Soft Sunlit Grassy Ground Curve with Swaying Grass Tufts & Blooming Daisies */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-t-[100%] bg-gradient-to-b from-[#98DB56]/70 to-[#65B339]/60"
        >
          <svg
            viewBox="0 0 28 18"
            className="absolute left-3 bottom-1 h-4 w-6 animate-grass-sway opacity-80"
          >
            <path d="M8 18 Q6 8 2 3 Q9 7 12 18 Z" fill="#4D9B2A" />
            <path d="M14 18 Q15 7 19 2 Q18 10 18 18 Z" fill="#5CB332" />
            <circle cx="22" cy="11" r="2.2" fill="#FFFDF5" />
            <circle cx="22" cy="11" r="1" fill="#F59E0B" />
          </svg>
          <svg
            viewBox="0 0 28 18"
            className="absolute right-3 bottom-1 h-4 w-6 animate-grass-sway opacity-80"
          >
            <path d="M10 18 Q9 7 5 2 Q12 8 14 18 Z" fill="#5CB332" />
            <path d="M16 18 Q18 9 23 4 Q21 11 20 18 Z" fill="#4D9B2A" />
            <circle cx="5" cy="12" r="2.2" fill="#FFFDF5" />
            <circle cx="5" cy="12" r="1" fill="#F43F5E" />
          </svg>
        </div>

        {/* Top Bar inside Stage: Cheerful Prompt + Shuffle Friends Button */}
        <div className="relative z-10 flex items-center justify-between gap-2 pb-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-950">
            <Sparkles
              className="h-3.5 w-3.5 text-amber-500 animate-star-twinkle shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">
              {activeFruitName
                ? `Wah! Ini buah ${activeFruitName}!`
                : "Tekan buah untuk dengar nama!"}
            </span>
          </span>

          {categoryFruits.length > 3 && (
            <button
              type="button"
              onClick={handleShuffleTrio}
              aria-label="Tukar paparan 3 buah lain"
              className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-2.5 py-1 text-[11px] font-bold text-emerald-900 border border-emerald-200/90 hover:bg-white transition-transform duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <RefreshCw className="h-3 w-3 text-emerald-700" aria-hidden="true" />
              <span>Buah Lain</span>
            </button>
          )}
        </div>

        {/* 3 Bouncing 3D Fruit Friends */}
        <div className="relative z-10 mt-1 grid grid-cols-3 gap-2 items-end">
          {trio.map((fruit, idx) => {
            const isCenter = idx === 1;
            const isPopped = poppedFruit?.id === fruit.id;
            return (
              <button
                key={`${fruit.id}-${idx}`}
                type="button"
                onClick={() => handleTapHeroFruit(fruit)}
                aria-label={`Kenali dan dengar sebutan buah ${fruit.spokenName}`}
                className="group relative flex flex-col items-center justify-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-2xl py-1 cursor-pointer"
              >
                {/* Sparkle Confetti Burst when Child Taps a Fruit */}
                {isPopped && (
                  <div
                    key={poppedFruit.seq}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-5 z-20 flex items-center justify-center"
                  >
                    {CONFETTI_SPARKS.map((spark, sIdx) => (
                      <span
                        key={sIdx}
                        className="absolute h-2.5 w-2.5 rounded-full animate-confetti-pop"
                        style={
                          {
                            backgroundColor: spark.color,
                            "--tx": spark.tx,
                            "--ty": spark.ty,
                          } as CSSProperties
                        }
                      />
                    ))}
                  </div>
                )}

                <div
                  key={isPopped ? `${fruit.id}-jump-${poppedFruit.seq}` : fruit.id}
                  className={`relative flex items-center justify-center rounded-2xl bg-white/95 p-1.5 border-2 border-white shadow-md transition-transform duration-150 group-hover:scale-108 group-active:scale-95 ${
                    isCenter ? "h-[78px] w-[78px] sm:h-[88px] sm:w-[88px]" : "h-[64px] w-[64px] sm:h-[74px] sm:w-[74px]"
                  } ${isPopped ? "animate-fruit-jump ring-2 ring-amber-400" : BOB_CLASSES[idx]}`}
                >
                  <FruitArtwork
                    fruit={fruit}
                    className="h-full w-full"
                    priority={true}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className={`mt-1.5 h-2 w-11 rounded-full bg-emerald-950 ${SHADOW_CLASSES[idx]}`}
                />
                <span className="mt-1 font-display text-xs sm:text-[13px] font-bold text-emerald-950 leading-tight truncate max-w-full">
                  {fruit.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Playful Storybook Title + Kid-Friendly Collection Meter */}
      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs sm:text-sm font-semibold text-emerald-800 tabular-nums">
          <span>Malaysia &amp; Nusantara · {discoveredCount} / {totalFruits} buah dikenali</span>
          <span className="inline-flex items-center gap-1 text-amber-800 font-bold">
            <Star
              className="h-3.5 w-3.5 fill-amber-400 text-amber-600 animate-star-twinkle"
              aria-hidden="true"
            />
            <span>{totalStarsEarned} Bintang</span>
          </span>
        </div>

        {/* Visual Star Collection Progress Bar */}
        <div
          className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE6D2] border border-[#DFD2B8]"
          role="progressbar"
          aria-valuenow={discoveredCount}
          aria-valuemin={0}
          aria-valuemax={totalFruits}
          aria-label={`Koleksi buah dikenali ${discoveredCount} daripada ${totalFruits}`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-lime-500 to-amber-400 transition-all duration-300"
            style={{ width: `${Math.max(progressPercent, discoveredCount > 0 ? 6 : 0)}%` }}
          />
        </div>

        <div className="mt-3 flex items-center gap-2">
          <h1
            className="font-display text-4xl sm:text-[2.75rem] font-bold tracking-tight text-stone-900 leading-[1.06]"
            style={{ textWrap: "balance" }}
          >
            50 Jenis Buah
          </h1>
          <Sparkles
            className="h-6 w-6 text-amber-500 animate-star-twinkle shrink-0"
            aria-hidden="true"
          />
        </div>

        <p className="mt-2 text-sm sm:text-[15px] text-stone-600 leading-relaxed">
          Jom kenal buah-buahan Malaysia! Dengar suara Bahasa Melayu atau baca
          arahan mudah, kemudian pilih gambar buah 3D yang betul untuk kumpul
          bintang.
        </p>
      </div>
    </div>
  );
}
