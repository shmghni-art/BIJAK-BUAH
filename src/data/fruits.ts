export type FruitCategoryId =
  | "all"
  | "popular"
  | "dusun"
  | "nusantara"
  | "limau"
  | "pasaran";

export interface FruitCategoryMeta {
  id: FruitCategoryId;
  label: string;
  shortLabel: string;
}

export interface FruitItem {
  id: string;
  name: string;
  spokenName: string;
  category: Exclude<FruitCategoryId, "all">;
  origin: string;
  imageUrl?: string;
  fallbackColor: string;
  accentHex: string;
}

export interface QuizQuestion {
  id: string;
  target: FruitItem;
  options: FruitItem[];
  promptText: string;
}

export const FRUIT_CATEGORIES: FruitCategoryMeta[] = [
  { id: "all", label: "Semua 50 Buah", shortLabel: "Semua (50)" },
  { id: "popular", label: "Popular Malaysia", shortLabel: "Popular" },
  { id: "dusun", label: "Buah Dusun", shortLabel: "Dusun" },
  { id: "nusantara", label: "Nusantara & Borneo", shortLabel: "Nusantara" },
  { id: "limau", label: "Limau & Segar", shortLabel: "Limau" },
  { id: "pasaran", label: "Pasaran Malaysia", shortLabel: "Pasaran" },
];

export const FRUITS: FruitItem[] = [
  // =========================================================================
  // 1. POPULAR MALAYSIA (10 buah — semua 10 mempunyai paparan 3D studio)
  // =========================================================================
  {
    id: "mangga",
    name: "Mangga",
    spokenName: "mangga",
    category: "popular",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_mangga_1796488903577.jpg",
    fallbackColor: "#F59E0B",
    accentHex: "#D97706",
  },
  {
    id: "durian",
    name: "Durian",
    spokenName: "durian",
    category: "popular",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_durian_1796623503973.jpg",
    fallbackColor: "#A3A82D",
    accentHex: "#657116",
  },
  {
    id: "rambutan",
    name: "Rambutan",
    spokenName: "rambutan",
    category: "popular",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_rambutan_1796623503294.jpg",
    fallbackColor: "#DC2626",
    accentHex: "#991B1B",
  },
  {
    id: "manggis",
    name: "Manggis",
    spokenName: "manggis",
    category: "popular",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_manggis_1796623504436.jpg",
    fallbackColor: "#581C87",
    accentHex: "#3B0764",
  },
  {
    id: "tembikai",
    name: "Tembikai",
    spokenName: "tembikai",
    category: "popular",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_tembikai_1796488903383.jpg",
    fallbackColor: "#EF4444",
    accentHex: "#15803D",
  },
  {
    id: "pisang",
    name: "Pisang",
    spokenName: "pisang",
    category: "popular",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_pisang_1796488903628.jpg",
    fallbackColor: "#FACC15",
    accentHex: "#CA8A04",
  },
  {
    id: "nanas",
    name: "Nanas",
    spokenName: "nanas",
    category: "popular",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_nanas_1796488907929.jpg",
    fallbackColor: "#D97706",
    accentHex: "#92400E",
  },
  {
    id: "betik",
    name: "Betik",
    spokenName: "betik",
    category: "popular",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_betik_1796623506009.jpg",
    fallbackColor: "#F97316",
    accentHex: "#C2410C",
  },
  {
    id: "buah-naga",
    name: "Buah Naga",
    spokenName: "naga",
    category: "popular",
    origin: "Malaysia & Vietnam",
    imageUrl: "/src/assets/images/fruit_3d_buah_naga_1796623506562.jpg",
    fallbackColor: "#E11D48",
    accentHex: "#9F1239",
  },
  {
    id: "kelapa",
    name: "Kelapa",
    spokenName: "kelapa",
    category: "popular",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_kelapa_1796623506327.jpg",
    fallbackColor: "#65A30D",
    accentHex: "#3F6212",
  },

  // =========================================================================
  // 2. BUAH DUSUN & MUSIM MALAYSIA (12 buah)
  // =========================================================================
  {
    id: "langsat",
    name: "Langsat",
    spokenName: "langsat",
    category: "dusun",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_langsat_1796624445864.jpg",
    fallbackColor: "#E5C17B",
    accentHex: "#B5893C",
  },
  {
    id: "duku",
    name: "Duku",
    spokenName: "duku",
    category: "dusun",
    origin: "Malaysia & Indonesia",
    imageUrl: "/src/assets/images/fruit_3d_duku_1796634597002.jpg",
    fallbackColor: "#D9A95B",
    accentHex: "#9A6B26",
  },
  {
    id: "dokong",
    name: "Dokong",
    spokenName: "dokong",
    category: "dusun",
    origin: "Malaysia & Thailand",
    imageUrl: "/src/assets/images/fruit_3d_dokong_1796634598628.jpg",
    fallbackColor: "#EAB95D",
    accentHex: "#A16F20",
  },
  {
    id: "pulasan",
    name: "Pulasan",
    spokenName: "pulasan",
    category: "dusun",
    origin: "Malaysia & Brunei",
    imageUrl: "/src/assets/images/fruit_3d_pulasan_1796634600622.jpg",
    fallbackColor: "#9F1239",
    accentHex: "#6B0F2B",
  },
  {
    id: "cempedak",
    name: "Cempedak",
    spokenName: "cempedak",
    category: "dusun",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_cempedak_1796624447145.jpg",
    fallbackColor: "#9A9B3B",
    accentHex: "#66671E",
  },
  {
    id: "nangka",
    name: "Nangka",
    spokenName: "nangka",
    category: "dusun",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_nangka_1796624448574.jpg",
    fallbackColor: "#65A30D",
    accentHex: "#3F6212",
  },
  {
    id: "mata-kucing",
    name: "Mata Kucing",
    spokenName: "mata kucing",
    category: "dusun",
    origin: "Malaysia & Thailand",
    imageUrl: "/src/assets/images/fruit_3d_mata_kucing_1796634600732.jpg",
    fallbackColor: "#B47B3D",
    accentHex: "#784C1E",
  },
  {
    id: "ciku",
    name: "Ciku",
    spokenName: "ciku",
    category: "dusun",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_ciku_1796634601816.jpg",
    fallbackColor: "#A66E43",
    accentHex: "#6E4423",
  },
  {
    id: "belimbing",
    name: "Belimbing",
    spokenName: "belimbing",
    category: "dusun",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_belimbing_1796624449394.jpg",
    fallbackColor: "#EAB308",
    accentHex: "#A16207",
  },
  {
    id: "jambu-batu",
    name: "Jambu Batu",
    spokenName: "jambu batu",
    category: "dusun",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_jambu_batu_1796624449280.jpg",
    fallbackColor: "#4ADE80",
    accentHex: "#15803D",
  },
  {
    id: "jambu-air",
    name: "Jambu Air",
    spokenName: "jambu air",
    category: "dusun",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_jambu_air_1796624451231.jpg",
    fallbackColor: "#F43F5E",
    accentHex: "#BE123C",
  },
  {
    id: "kedondong",
    name: "Kedondong",
    spokenName: "kedondong",
    category: "dusun",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_kedondong_1796634602775.jpg",
    fallbackColor: "#65A30D",
    accentHex: "#365314",
  },

  // =========================================================================
  // 3. BUAH TRADISI NUSANTARA & BORNEO (10 buah)
  // =========================================================================
  {
    id: "salak",
    name: "Salak",
    spokenName: "salak",
    category: "nusantara",
    origin: "Malaysia & Indonesia",
    imageUrl: "/src/assets/images/fruit_3d_salak_1796634889598.jpg",
    fallbackColor: "#8B4513",
    accentHex: "#542608",
  },
  {
    id: "kundang",
    name: "Kundang",
    spokenName: "kundang",
    category: "nusantara",
    origin: "Malaysia & Thailand",
    imageUrl: "/src/assets/images/fruit_3d_kundang_1796634891567.jpg",
    fallbackColor: "#FB923C",
    accentHex: "#C2410C",
  },
  {
    id: "kuini",
    name: "Kuini",
    spokenName: "kuini",
    category: "nusantara",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_kuini_1796634892777.jpg",
    fallbackColor: "#4D7C0F",
    accentHex: "#365314",
  },
  {
    id: "dabai",
    name: "Dabai",
    spokenName: "dabai",
    category: "nusantara",
    origin: "Sarawak, Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_dabai_1796634893256.jpg",
    fallbackColor: "#312E81",
    accentHex: "#1E1B4B",
  },
  {
    id: "tarap",
    name: "Tarap",
    spokenName: "tarap",
    category: "nusantara",
    origin: "Sabah & Sarawak, Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_tarap_1796634894480.jpg",
    fallbackColor: "#84CC16",
    accentHex: "#4D7C0F",
  },
  {
    id: "bambangan",
    name: "Bambangan",
    spokenName: "bambangan",
    category: "nusantara",
    origin: "Sabah, Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_bambangan_1796634894400.jpg",
    fallbackColor: "#92572E",
    accentHex: "#5C3418",
  },
  {
    id: "rambai",
    name: "Rambai",
    spokenName: "rambai",
    category: "nusantara",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_rambai_1796635159951.jpg",
    fallbackColor: "#E7C873",
    accentHex: "#B5913A",
  },
  {
    id: "sentul",
    name: "Sentul",
    spokenName: "sentul",
    category: "nusantara",
    origin: "Malaysia & Thailand",
    imageUrl: "/src/assets/images/fruit_3d_sentul_1796635161249.jpg",
    fallbackColor: "#D99B38",
    accentHex: "#9A6416",
  },
  {
    id: "cermai",
    name: "Cermai",
    spokenName: "cermai",
    category: "nusantara",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_cermai_1796635161349.jpg",
    fallbackColor: "#BEF264",
    accentHex: "#65A30D",
  },
  {
    id: "durian-belanda",
    name: "Durian Belanda",
    spokenName: "durian belanda",
    category: "nusantara",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_durian_belanda_1796635163117.jpg",
    fallbackColor: "#15803D",
    accentHex: "#14532D",
  },

  // =========================================================================
  // 4. LIMAU & BUAH SEGAR ASIA TENGGARA (10 buah)
  // =========================================================================
  {
    id: "limau-bali",
    name: "Limau Bali",
    spokenName: "limau bali",
    category: "limau",
    origin: "Perak & Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_limau_bali_1796635165414.jpg",
    fallbackColor: "#A3E635",
    accentHex: "#4D7C0F",
  },
  {
    id: "limau-kasturi",
    name: "Limau Kasturi",
    spokenName: "limau kasturi",
    category: "limau",
    origin: "Malaysia & Filipina",
    imageUrl: "/src/assets/images/fruit_3d_limau_kasturi_1796635163937.jpg",
    fallbackColor: "#16A34A",
    accentHex: "#14532D",
  },
  {
    id: "limau-nipis",
    name: "Limau Nipis",
    spokenName: "limau nipis",
    category: "limau",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_limau_nipis_1796635454806.jpg",
    fallbackColor: "#22C55E",
    accentHex: "#15803D",
  },
  {
    id: "limau-purut",
    name: "Limau Purut",
    spokenName: "limau purut",
    category: "limau",
    origin: "Malaysia & Thailand",
    imageUrl: "/src/assets/images/fruit_3d_limau_purut_1796635455751.jpg",
    fallbackColor: "#15803D",
    accentHex: "#052E16",
  },
  {
    id: "limau-mandarin",
    name: "Limau Mandarin",
    spokenName: "limau mandarin",
    category: "limau",
    origin: "Pasaran Malaysia & Asia",
    imageUrl: "/src/assets/images/fruit_3d_limau_mandarin_1796635455778.jpg",
    fallbackColor: "#F97316",
    accentHex: "#C2410C",
  },
  {
    id: "laici",
    name: "Laici",
    spokenName: "laici",
    category: "limau",
    origin: "Pasaran Malaysia & Asia",
    imageUrl: "/src/assets/images/fruit_3d_laici_1796635457030.jpg",
    fallbackColor: "#E11D48",
    accentHex: "#9F1239",
  },
  {
    id: "longan",
    name: "Longan",
    spokenName: "longan",
    category: "limau",
    origin: "Malaysia & Thailand",
    imageUrl: "/src/assets/images/fruit_3d_longan_1796635458433.jpg",
    fallbackColor: "#D4A359",
    accentHex: "#9A6B29",
  },
  {
    id: "markisa",
    name: "Markisa",
    spokenName: "markisa",
    category: "limau",
    origin: "Malaysia & Indonesia",
    imageUrl: "/src/assets/images/fruit_3d_markisa_1796635458799.jpg",
    fallbackColor: "#7E22CE",
    accentHex: "#4C1D95",
  },
  {
    id: "nona",
    name: "Buah Nona",
    spokenName: "nona",
    category: "limau",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_nona_1796635977787.jpg",
    fallbackColor: "#86EFAC",
    accentHex: "#16A34A",
  },
  {
    id: "asam-jawa",
    name: "Asam Jawa",
    spokenName: "asam jawa",
    category: "limau",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_asam_jawa_1796635980184.jpg",
    fallbackColor: "#92400E",
    accentHex: "#5C2808",
  },

  // =========================================================================
  // 5. BUAH LAZAT DI PASARAN MALAYSIA (8 buah)
  // =========================================================================
  {
    id: "epal",
    name: "Epal",
    spokenName: "epal",
    category: "pasaran",
    origin: "Pasaran Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_epal_1796488905014.jpg",
    fallbackColor: "#DC2626",
    accentHex: "#B91C1C",
  },
  {
    id: "strawberi",
    name: "Strawberi",
    spokenName: "strawberi",
    category: "pasaran",
    origin: "Cameron Highlands, Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_strawberi_1796488906032.jpg",
    fallbackColor: "#F43F5E",
    accentHex: "#E11D48",
  },
  {
    id: "anggur",
    name: "Anggur",
    spokenName: "anggur",
    category: "pasaran",
    origin: "Pasaran Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_anggur_1796635980128.jpg",
    fallbackColor: "#7C3AED",
    accentHex: "#4C1D95",
  },
  {
    id: "tembikai-susu",
    name: "Tembikai Susu",
    spokenName: "tembikai susu",
    category: "pasaran",
    origin: "Malaysia & ASEAN",
    imageUrl: "/src/assets/images/fruit_3d_tembikai_susu_1796635980980.jpg",
    fallbackColor: "#D9F99D",
    accentHex: "#65A30D",
  },
  {
    id: "sukun",
    name: "Sukun",
    spokenName: "sukun",
    category: "pasaran",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_sukun_1796635982132.jpg",
    fallbackColor: "#84CC16",
    accentHex: "#4D7C0F",
  },
  {
    id: "delima",
    name: "Delima",
    spokenName: "delima",
    category: "pasaran",
    origin: "Pasaran Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_delima_1796635981526.jpg",
    fallbackColor: "#DC2626",
    accentHex: "#7F1D1D",
  },
  {
    id: "avokado",
    name: "Avokado",
    spokenName: "avokado",
    category: "pasaran",
    origin: "Sabah & Pasaran Malaysia",
    imageUrl: "/src/assets/images/fruit_3d_avokado_1796636212471.jpg",
    fallbackColor: "#3F6212",
    accentHex: "#1A2E05",
  },
  {
    id: "buah-bidara",
    name: "Buah Bidara",
    spokenName: "bidara",
    category: "pasaran",
    origin: "Malaysia & Nusantara",
    imageUrl: "/src/assets/images/fruit_3d_buah_bidara_1796636214504.jpg",
    fallbackColor: "#4ADE80",
    accentHex: "#15803D",
  },
];

// Deterministic warm Bahasa Melayu Malaysia question patterns (one consistent phrase per fruit
// so bundled offline voice clips & PWA caches hit 100% and never say "buah buah ...").
const QUESTION_TEMPLATES: Array<(spokenName: string) => string> = [
  (n) => `Mana satu buah ${n}?`,
  (n) => `Adik, cuba cari buah ${n}!`,
  (n) => `Di manakah buah ${n}?`,
  (n) => `Jom cari buah ${n}!`,
  (n) => `Cuba tekan buah ${n}!`,
  (n) => `Boleh adik cari buah ${n}?`,
];

const CORRECT_TEMPLATES: Array<(spokenName: string) => string> = [
  (n) => `Betul! Ini buah ${n}!`,
  (n) => `Pandai! Ini buah ${n}!`,
  (n) => `Syabas! Ini buah ${n}!`,
  (n) => `Hebat! Ini buah ${n}!`,
];

export const VOICE_ASSET_BASE = "/src/assets/audio/voice";

export const UI_VOICE_CLIPS = {
  wrong1: `${VOICE_ASSET_BASE}/ui-wrong-1.mp3`,
  wrong2: `${VOICE_ASSET_BASE}/ui-wrong-2.mp3`,
  wrong3: `${VOICE_ASSET_BASE}/ui-wrong-3.mp3`,
  complete: `${VOICE_ASSET_BASE}/ui-complete.mp3`,
  welcome: `${VOICE_ASSET_BASE}/ui-welcome.mp3`,
} as const;

export const WRONG_FEEDBACK_MESSAGES = [
  "Cuba lagi ya, adik!",
  "Hampir tepat! Cuba pilih buah yang lain.",
  "Tidak mengapa, cuba lagi ya!",
] as const;

const FRUIT_INDEX_MAP = new Map<string, number>(
  FRUITS.map((fruit, idx) => [fruit.id, idx])
);

export function getFruitQuestionPrompt(fruit: FruitItem): string {
  const idx = FRUIT_INDEX_MAP.get(fruit.id) ?? 0;
  const tpl = QUESTION_TEMPLATES[idx % QUESTION_TEMPLATES.length];
  return tpl(fruit.spokenName);
}

export function getFruitCorrectPrompt(fruit: FruitItem): string {
  const idx = FRUIT_INDEX_MAP.get(fruit.id) ?? 0;
  const tpl = CORRECT_TEMPLATES[idx % CORRECT_TEMPLATES.length];
  return tpl(fruit.spokenName);
}

export function getFruitPreviewPrompt(fruit: FruitItem): string {
  return `Ini buah ${fruit.spokenName}!`;
}

export function getFruitPreviewVoiceUrl(fruit: FruitItem): string {
  return `${VOICE_ASSET_BASE}/preview-${fruit.id}.mp3`;
}

export function getFruitQuestionVoiceUrl(fruit: FruitItem): string {
  return `${VOICE_ASSET_BASE}/question-${fruit.id}.mp3`;
}

export function getFruitCorrectVoiceUrl(fruit: FruitItem): string {
  return `${VOICE_ASSET_BASE}/correct-${fruit.id}.mp3`;
}

export function getAllVoiceClipUrls(): string[] {
  const urls: string[] = [
    UI_VOICE_CLIPS.wrong1,
    UI_VOICE_CLIPS.wrong2,
    UI_VOICE_CLIPS.wrong3,
    UI_VOICE_CLIPS.complete,
    UI_VOICE_CLIPS.welcome,
  ];
  for (const fruit of FRUITS) {
    urls.push(
      getFruitPreviewVoiceUrl(fruit),
      getFruitQuestionVoiceUrl(fruit),
      getFruitCorrectVoiceUrl(fruit)
    );
  }
  return urls;
}

export function getFruitsByCategory(category: FruitCategoryId): FruitItem[] {
  if (category === "all") return FRUITS;
  return FRUITS.filter((f) => f.category === category);
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface RoundConfig {
  optionCount: 3 | 4;
  questionCount: 6 | 10 | 15;
  category: FruitCategoryId;
  prioritizeUnseenIds?: Set<string>;
}

export function buildRoundQuestions(config: RoundConfig): QuizQuestion[] {
  const { optionCount, questionCount, category, prioritizeUnseenIds } = config;
  const categoryPool = getFruitsByCategory(category);
  const actualCount = Math.min(questionCount, categoryPool.length);

  // Gently prioritize fruits the child hasn't discovered yet so exploring all 50 feels rewarding!
  let orderedTargets: FruitItem[];
  if (prioritizeUnseenIds && prioritizeUnseenIds.size > 0) {
    const unseen = shuffleArray(
      categoryPool.filter((f) => !prioritizeUnseenIds.has(f.id))
    );
    const seen = shuffleArray(
      categoryPool.filter((f) => prioritizeUnseenIds.has(f.id))
    );
    orderedTargets = [...unseen, ...seen].slice(0, actualCount);
    orderedTargets = shuffleArray(orderedTargets);
  } else {
    orderedTargets = shuffleArray(categoryPool).slice(0, actualCount);
  }

  return orderedTargets.map((target, index) => {
    // Prefer distractors from the active category first, then top up from all 50 if needed
    const sameCategoryOthers = shuffleArray(
      categoryPool.filter((f) => f.id !== target.id)
    );
    const distractors: FruitItem[] = sameCategoryOthers.slice(
      0,
      optionCount - 1
    );

    if (distractors.length < optionCount - 1) {
      const usedIds = new Set([target.id, ...distractors.map((d) => d.id)]);
      const extra = shuffleArray(FRUITS.filter((f) => !usedIds.has(f.id)));
      distractors.push(...extra.slice(0, optionCount - 1 - distractors.length));
    }

    const options = shuffleArray([target, ...distractors]);
    return {
      id: `${target.id}-${index}`,
      target,
      options,
      promptText: getFruitQuestionPrompt(target),
    };
  });
}
