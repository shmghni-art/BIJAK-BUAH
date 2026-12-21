import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  Home,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  X,
} from "lucide-react";
import {
  audioEngine,
  type AudioSettings,
} from "./audio/audioEngine";
import { AudioControls } from "./components/AudioControls";
import { CopyrightWatermark } from "./components/CopyrightWatermark";
import { FruitArtwork } from "./components/FruitArtwork";
import { GameInfoModal, type GameInfoTab } from "./components/GameInfoModal";
import { HomeHeroStage } from "./components/HomeHeroStage";
import { OrchardBackdrop } from "./components/OrchardBackdrop";
import {
  OfflineBanner,
  OfflineReadinessPanel,
  PWAInstallButton,
} from "./components/PWAInstallButton";
import {
  buildRoundQuestions,
  FRUIT_CATEGORIES,
  FRUITS,
  getFruitCorrectPrompt,
  getFruitCorrectVoiceUrl,
  getFruitPreviewPrompt,
  getFruitPreviewVoiceUrl,
  getFruitQuestionVoiceUrl,
  getFruitsByCategory,
  UI_VOICE_CLIPS,
  WRONG_FEEDBACK_MESSAGES,
  type FruitCategoryId,
  type FruitItem,
  type QuizQuestion,
} from "./data/fruits";
import {
  loadProgressFromDb,
  loadProgressSync,
  saveProgressEverywhere,
  type SavedQuizSession,
} from "./offline/offlineDb";
import {
  offlineManager,
  type OfflineStatusSnapshot,
} from "./offline/offlineManager";

type GameState = "TITLE_MENU" | "PLAYING" | "GAME_OVER";

const FRUIT_BY_ID = new Map<string, FruitItem>(FRUITS.map((f) => [f.id, f]));
const VALID_FRUIT_IDS = new Set<string>(FRUITS.map((f) => f.id));

const CATEGORY_ACTIVE_STYLES: Record<FruitCategoryId, string> = {
  all: "bg-emerald-700 text-white shadow-xs",
  popular: "bg-amber-600 text-white shadow-xs",
  dusun: "bg-green-700 text-white shadow-xs",
  nusantara: "bg-teal-700 text-white shadow-xs",
  limau: "bg-lime-700 text-white shadow-xs",
  pasaran: "bg-rose-600 text-white shadow-xs",
};

function serializeQuestions(qs: QuizQuestion[]) {
  return qs.map((q) => ({
    id: q.id,
    targetId: q.target.id,
    optionIds: q.options.map((o) => o.id),
    promptText: q.promptText,
  }));
}

function hydrateSessionQuestions(session: SavedQuizSession): QuizQuestion[] | null {
  if (!session.questions || session.questions.length === 0) return null;
  const hydrated: QuizQuestion[] = [];
  for (const q of session.questions) {
    const target = FRUIT_BY_ID.get(q.targetId);
    if (!target) return null;
    const options = q.optionIds
      .map((id) => FRUIT_BY_ID.get(id))
      .filter((f): f is FruitItem => Boolean(f));
    if (options.length < 2) return null;
    hydrated.push({
      id: q.id,
      target,
      options,
      promptText: q.promptText,
    });
  }
  return hydrated;
}

export default function App() {
  const initialProgress = useMemo(() => loadProgressSync(VALID_FRUIT_IDS), []);

  const [gameState, setGameState] = useState<GameState>("TITLE_MENU");
  const [selectedCategory, setSelectedCategory] = useState<FruitCategoryId>(
    initialProgress.selectedCategory
  );
  const [questionCount, setQuestionCount] = useState<6 | 10 | 15>(
    initialProgress.questionCount
  );
  const [optionCount, setOptionCount] = useState<3 | 4>(
    initialProgress.optionCount
  );
  const [showFruitLabels, setShowFruitLabels] = useState<boolean>(
    initialProgress.showFruitLabels
  );

  // Shelf browser filter state
  const [shelfCategory, setShelfCategory] = useState<FruitCategoryId>(
    initialProgress.selectedCategory
  );
  const [shelfSearch, setShelfSearch] = useState<string>("");

  // Discovered fruits tracker (out of 50) + durable lifetime stats
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(
    () => new Set(initialProgress.discoveredIds)
  );
  const [totalStarsEarned, setTotalStarsEarned] = useState<number>(
    initialProgress.totalStarsEarned
  );
  const [completedRounds, setCompletedRounds] = useState<number>(
    initialProgress.completedRounds
  );
  const [resumableSession, setResumableSession] =
    useState<SavedQuizSession | null>(initialProgress.activeSession);

  const [roundId, setRoundId] = useState<number>(
    initialProgress.activeSession?.roundId ?? 0
  );
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [starsEarned, setStarsEarned] = useState<number>(0);

  // Per-question feedback state
  const [solvedFruitId, setSolvedFruitId] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState<Record<string, boolean>>(
    {}
  );
  const [wrongFeedbackText, setWrongFeedbackText] = useState<string | null>(
    null
  );
  const [firstTryCount, setFirstTryCount] = useState<number>(0);
  const [wobbleFruitId, setWobbleFruitId] = useState<string | null>(null);
  const [previewFruitId, setPreviewFruitId] = useState<string | null>(null);
  const [infoModalTab, setInfoModalTab] = useState<GameInfoTab | null>(null);

  // Offline readiness & PWA cache status
  const [offlineStatus, setOfflineStatus] = useState<OfflineStatusSnapshot>(() =>
    offlineManager.getSnapshot()
  );

  // Audio reactive state (Suara BM Malaysia konsisten, Muzik Latar & Kesan Bunyi)
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    audioEngine.getSettings()
  );
  const [isSpeaking, setIsSpeaking] = useState<boolean>(() =>
    audioEngine.getIsSpeaking()
  );

  // Refs to coordinate clean transitions
  const advanceTimerRef = useRef<number | null>(null);
  const wobbleTimerRef = useRef<number | null>(null);
  const wrongVoiceIndexRef = useRef<number>(0);
  const activeRunTokenRef = useRef<number>(0);
  const [dbHydrated, setDbHydrated] = useState<boolean>(false);

  // Initialize Service Worker + Offline Asset Manager & merge IndexedDB backup without losing local data
  useEffect(() => {
    offlineManager.init();
    const unsubOffline = offlineManager.subscribe(setOfflineStatus);

    let cancelled = false;
    void loadProgressFromDb()
      .then((dbProgress) => {
        if (cancelled || !dbProgress) return;

        // Union discovered fruits so existing progress is never lost or overwritten
        setDiscoveredIds((prev) => {
          const merged = new Set(prev);
          for (const id of dbProgress.discoveredIds) {
            if (VALID_FRUIT_IDS.has(id)) merged.add(id);
          }
          return merged.size === prev.size ? prev : merged;
        });
        setTotalStarsEarned((prev) =>
          Math.max(prev, dbProgress.totalStarsEarned || 0)
        );
        setCompletedRounds((prev) =>
          Math.max(prev, dbProgress.completedRounds || 0)
        );
        setResumableSession((prev) => {
          if (prev) return prev;
          return dbProgress.activeSession ?? null;
        });
      })
      .finally(() => {
        if (!cancelled) {
          setDbHydrated(true);
        }
      });

    return () => {
      cancelled = true;
      unsubOffline();
    };
  }, []);

  // Auto-save player progress, settings, rewards & active round to LocalStorage + IndexedDB
  useEffect(() => {
    if (!dbHydrated) return;

    const activeSession: SavedQuizSession | null =
      gameState === "PLAYING" && questions.length > 0
        ? {
            roundId,
            questions: serializeQuestions(questions),
            questionIndex,
            starsEarned,
            solvedFruitId,
            wrongAttempts,
          }
        : gameState === "GAME_OVER"
        ? null
        : resumableSession;

    void saveProgressEverywhere({
      discoveredIds: Array.from(discoveredIds),
      selectedCategory,
      questionCount,
      optionCount,
      showFruitLabels,
      totalStarsEarned,
      completedRounds,
      activeSession,
      updatedAt: Date.now(),
    });
  }, [
    dbHydrated,
    discoveredIds,
    selectedCategory,
    questionCount,
    optionCount,
    showFruitLabels,
    totalStarsEarned,
    completedRounds,
    gameState,
    roundId,
    questions,
    questionIndex,
    starsEarned,
    solvedFruitId,
    wrongAttempts,
    resumableSession,
  ]);

  useEffect(() => {
    const unsubSettings = audioEngine.subscribeSettings(setAudioSettings);
    const unsubSpeaking = audioEngine.subscribeSpeaking(setIsSpeaking);
    return () => {
      unsubSettings();
      unsubSpeaking();
    };
  }, []);

  // Cleanup timers and audio on unmount
  useEffect(() => {
    return () => {
      activeRunTokenRef.current += 1;
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      if (wobbleTimerRef.current) window.clearTimeout(wobbleTimerRef.current);
      audioEngine.stopVoice();
      audioEngine.stopBgm();
    };
  }, []);

  const currentQuestion: QuizQuestion | null =
    gameState === "PLAYING" ? questions[questionIndex] ?? null : null;

  // Filtered fruits for the interactive 50-fruit showcase shelf
  const shelfFruits = useMemo(() => {
    const base = getFruitsByCategory(shelfCategory);
    const q = shelfSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (fruit) =>
        fruit.name.toLowerCase().includes(q) ||
        fruit.origin.toLowerCase().includes(q)
    );
  }, [shelfCategory, shelfSearch]);

  const selectedCategoryFruits = useMemo(
    () => getFruitsByCategory(selectedCategory),
    [selectedCategory]
  );
  const activeCategoryPoolSize = selectedCategoryFruits.length;
  const effectiveRoundLength = Math.min(questionCount, activeCategoryPoolSize);
  const previewFruit = previewFruitId
    ? FRUIT_BY_ID.get(previewFruitId) ?? null
    : null;


  const clearPendingTimers = useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (wobbleTimerRef.current) {
      window.clearTimeout(wobbleTimerRef.current);
      wobbleTimerRef.current = null;
    }
  }, []);

  const handleToggleVoice = useCallback(() => {
    void audioEngine.unlock();
    const next = !audioEngine.getSettings().voiceEnabled;
    audioEngine.setVoiceEnabled(next);
    void audioEngine.playSfx("click");
    if (next) {
      if (gameState === "PLAYING" && currentQuestion && solvedFruitId === null) {
        void audioEngine.speakClip(
          getFruitQuestionVoiceUrl(currentQuestion.target),
          currentQuestion.promptText
        );
      } else {
        void audioEngine.speakClip(
          UI_VOICE_CLIPS.welcome,
          "Selamat datang ke lima puluh jenis buah! Jom main!"
        );
      }
    }
  }, [gameState, currentQuestion, solvedFruitId]);

  const handleToggleBgm = useCallback(() => {
    void audioEngine.unlock();
    const next = !audioEngine.getSettings().bgmEnabled;
    audioEngine.setBgmEnabled(next);
    void audioEngine.playSfx("click");
  }, []);

  const handleToggleSfx = useCallback(() => {
    void audioEngine.unlock();
    const next = !audioEngine.getSettings().sfxEnabled;
    audioEngine.setSfxEnabled(next);
    if (next) {
      void audioEngine.playSfx("click");
    }
  }, []);

  const handleChangeVoiceVolume = useCallback((volume: number) => {
    void audioEngine.unlock();
    audioEngine.setVoiceVolume(volume);
  }, []);

  const handleChangeBgmVolume = useCallback((volume: number) => {
    void audioEngine.unlock();
    audioEngine.setBgmVolume(volume);
  }, []);

  const handleChangeSfxVolume = useCallback((volume: number) => {
    void audioEngine.unlock();
    audioEngine.setSfxVolume(volume);
  }, []);

  const handleTestVoice = useCallback(() => {
    void audioEngine.unlock();
    audioEngine.ensureBgmIfEnabled();
    if (!audioEngine.getSettings().voiceEnabled) {
      audioEngine.setVoiceEnabled(true);
    }
    if (gameState === "PLAYING" && currentQuestion) {
      void audioEngine.speakClip(
        getFruitQuestionVoiceUrl(currentQuestion.target),
        currentQuestion.promptText
      );
    } else {
      void audioEngine.speakClip(
        UI_VOICE_CLIPS.welcome,
        "Selamat datang ke lima puluh jenis buah! Jom main!"
      );
    }
  }, [gameState, currentQuestion]);

  const handleTestSfx = useCallback(() => {
    void audioEngine.unlock();
    void audioEngine.playSfx("click");
    audioEngine.ensureBgmIfEnabled();
  }, []);

  const handleToggleMuteAll = useCallback(() => {
    void audioEngine.unlock();
    const current = audioEngine.getSettings();
    const shouldMute =
      current.voiceEnabled || current.bgmEnabled || current.sfxEnabled;
    audioEngine.setAllMuted(shouldMute);
    if (!shouldMute) {
      void audioEngine.playSfx("click");
    }
  }, []);

  const handleReplayQuestionVoice = useCallback(() => {
    if (!currentQuestion) return;
    void audioEngine.unlock();
    audioEngine.ensureBgmIfEnabled();
    if (!audioEngine.getSettings().voiceEnabled) {
      audioEngine.setVoiceEnabled(true);
    }
    void audioEngine.speakClip(
      getFruitQuestionVoiceUrl(currentQuestion.target),
      currentQuestion.promptText
    );
  }, [currentQuestion]);

  // Auto-speak Bahasa Melayu question when entering a new question + preload upcoming clips
  useEffect(() => {
    if (gameState !== "PLAYING" || !currentQuestion || solvedFruitId !== null) {
      return;
    }

    const runToken = activeRunTokenRef.current;
    const questionVoiceUrl = getFruitQuestionVoiceUrl(currentQuestion.target);

    // Preload current celebration clip & next question clip for instant seamless audio
    const preloadUrls = [
      getFruitCorrectVoiceUrl(currentQuestion.target),
      UI_VOICE_CLIPS.wrong1,
      UI_VOICE_CLIPS.wrong2,
      UI_VOICE_CLIPS.wrong3,
    ];
    const nextQuestion = questions[questionIndex + 1];
    if (nextQuestion) {
      preloadUrls.push(getFruitQuestionVoiceUrl(nextQuestion.target));
    } else {
      preloadUrls.push(UI_VOICE_CLIPS.complete);
    }
    audioEngine.preloadVoice(preloadUrls);

    const speakTimer = window.setTimeout(() => {
      if (activeRunTokenRef.current !== runToken) return;
      void audioEngine.speakClip(questionVoiceUrl, currentQuestion.promptText);
    }, 180);

    return () => {
      window.clearTimeout(speakTimer);
    };
  }, [gameState, roundId, questionIndex, currentQuestion, solvedFruitId, questions]);

  const startNewRound = useCallback(async () => {
    clearPendingTimers();
    audioEngine.stopVoice();
    activeRunTokenRef.current += 1;

    await audioEngine.unlock();
    void audioEngine.playSfx("click");

    if (audioEngine.getSettings().bgmEnabled) {
      void audioEngine.startBgm();
    }

    const newQuestions = buildRoundQuestions({
      optionCount,
      questionCount,
      category: selectedCategory,
      prioritizeUnseenIds: discoveredIds,
    });

    setResumableSession(null);
    setQuestions(newQuestions);
    setQuestionIndex(0);
    setStarsEarned(0);
    setFirstTryCount(0);
    setSolvedFruitId(null);
    setWrongAttempts({});
    setWrongFeedbackText(null);
    setWobbleFruitId(null);
    setRoundId((prev) => prev + 1);
    setGameState("PLAYING");
  }, [
    clearPendingTimers,
    optionCount,
    questionCount,
    selectedCategory,
    discoveredIds,
  ]);

  const resumeSavedRound = useCallback(async () => {
    if (!resumableSession) return;
    const hydrated = hydrateSessionQuestions(resumableSession);
    if (!hydrated) {
      setResumableSession(null);
      return;
    }

    clearPendingTimers();
    audioEngine.stopVoice();
    activeRunTokenRef.current += 1;

    await audioEngine.unlock();
    void audioEngine.playSfx("click");

    if (audioEngine.getSettings().bgmEnabled) {
      void audioEngine.startBgm();
    }

    let safeIndex = Math.min(
      Math.max(0, resumableSession.questionIndex),
      hydrated.length - 1
    );
    let safeSolvedId = resumableSession.solvedFruitId;
    let safeWrongAttempts = resumableSession.wrongAttempts || {};

    // Prevent softlock if player exited right after solving a question before auto-advance completed
    if (safeSolvedId !== null) {
      if (safeIndex < hydrated.length - 1) {
        safeIndex += 1;
        safeSolvedId = null;
        safeWrongAttempts = {};
      } else {
        setQuestions(hydrated);
        setStarsEarned(Math.max(resumableSession.starsEarned, hydrated.length));
        setFirstTryCount(resumableSession.starsEarned);
        setResumableSession(null);
        setCompletedRounds((prev) => prev + 1);
        setGameState("GAME_OVER");
        void audioEngine.playSfx("complete");
        void audioEngine.speakClip(
          UI_VOICE_CLIPS.complete,
          "Tahniah, adik hebat! Semua buah berjaya dijumpai!"
        );
        return;
      }
    }

    setQuestions(hydrated);
    setQuestionIndex(safeIndex);
    setStarsEarned(resumableSession.starsEarned);
    setFirstTryCount(resumableSession.starsEarned);
    setSolvedFruitId(safeSolvedId);
    setWrongAttempts(safeWrongAttempts);
    setWrongFeedbackText(null);
    setWobbleFruitId(null);
    setRoundId(resumableSession.roundId + 1);
    setGameState("PLAYING");
  }, [clearPendingTimers, resumableSession]);

  const handleReturnHome = useCallback(() => {
    clearPendingTimers();
    audioEngine.stopVoice();
    activeRunTokenRef.current += 1;
    void audioEngine.unlock();
    void audioEngine.playSfx("click");
    audioEngine.ensureBgmIfEnabled();
    if (gameState === "PLAYING" && questions.length > 0) {
      // Save cleanly; if current question was already solved, advance saved index so resume never softlocks
      const alreadySolved = solvedFruitId !== null;
      const isLast = questionIndex >= questions.length - 1;
      if (alreadySolved && isLast) {
        setResumableSession(null);
      } else {
        setResumableSession({
          roundId,
          questions: serializeQuestions(questions),
          questionIndex: alreadySolved ? questionIndex + 1 : questionIndex,
          starsEarned,
          solvedFruitId: null,
          wrongAttempts: alreadySolved ? {} : wrongAttempts,
        });
      }
    }
    setSolvedFruitId(null);
    setWrongAttempts({});
    setWrongFeedbackText(null);
    setWobbleFruitId(null);
    setGameState("TITLE_MENU");
  }, [
    clearPendingTimers,
    gameState,
    questions,
    roundId,
    questionIndex,
    starsEarned,
    solvedFruitId,
    wrongAttempts,
  ]);

  const handlePreviewFruit = useCallback((fruit: FruitItem) => {
    void audioEngine.unlock();
    void audioEngine.playSfx("click");
    audioEngine.ensureBgmIfEnabled();
    setPreviewFruitId(fruit.id);
    void audioEngine.speakClip(
      getFruitPreviewVoiceUrl(fruit),
      getFruitPreviewPrompt(fruit)
    );
  }, []);

  const handleChooseFruit = useCallback(
    (fruit: FruitItem) => {
      if (!currentQuestion || solvedFruitId !== null) return;
      if (wrongAttempts[fruit.id]) return;
      void audioEngine.unlock();
      audioEngine.ensureBgmIfEnabled();

      const isCorrect = fruit.id === currentQuestion.target.id;

      if (isCorrect) {
        const hadWrongBefore = Object.keys(wrongAttempts).length > 0;
        setSolvedFruitId(fruit.id);
        setWrongFeedbackText(null);
        setStarsEarned((prev) => prev + 1);
        setTotalStarsEarned((prev) => prev + 1);
        if (!hadWrongBefore) {
          setFirstTryCount((prev) => prev + 1);
        }
        void audioEngine.playSfx("correct");

        setDiscoveredIds((prev) => {
          if (prev.has(fruit.id)) return prev;
          const next = new Set(prev);
          next.add(fruit.id);
          return next;
        });

        const runToken = activeRunTokenRef.current;
        const isLastQuestion = questionIndex >= questions.length - 1;

        const minDelayPromise = new Promise<void>((resolve) => {
          advanceTimerRef.current = window.setTimeout(resolve, 1150);
        });
        const voiceDonePromise = Promise.race([
          audioEngine.speakClip(
            getFruitCorrectVoiceUrl(fruit),
            getFruitCorrectPrompt(fruit)
          ),
          new Promise<void>((resolve) => window.setTimeout(resolve, 2600)),
        ]);

        void Promise.all([minDelayPromise, voiceDonePromise]).then(() => {
          if (activeRunTokenRef.current !== runToken) return;
          advanceTimerRef.current = null;

          if (isLastQuestion) {
            setResumableSession(null);
            setCompletedRounds((prev) => prev + 1);
            setGameState("GAME_OVER");
            void audioEngine.playSfx("complete");
            void audioEngine.speakClip(
              UI_VOICE_CLIPS.complete,
              "Tahniah, adik hebat! Semua buah berjaya dijumpai!"
            );
          } else {
            setSolvedFruitId(null);
            setWrongAttempts({});
            setWrongFeedbackText(null);
            setWobbleFruitId(null);
            setQuestionIndex((prev) => prev + 1);
          }
        });
      } else {
        // Gentle, soft non-scary wrong feedback + warm Bahasa Melayu encouragement
        void audioEngine.playSfx("wrong");
        const msgIdx = wrongVoiceIndexRef.current % WRONG_FEEDBACK_MESSAGES.length;
        wrongVoiceIndexRef.current += 1;
        const encouragement = WRONG_FEEDBACK_MESSAGES[msgIdx];
        const wrongClips = [
          UI_VOICE_CLIPS.wrong1,
          UI_VOICE_CLIPS.wrong2,
          UI_VOICE_CLIPS.wrong3,
        ];
        setWrongFeedbackText(encouragement);
        void audioEngine.speakClip(wrongClips[msgIdx], encouragement);

        setWrongAttempts((prev) => ({ ...prev, [fruit.id]: true }));
        setWobbleFruitId(fruit.id);

        if (wobbleTimerRef.current) {
          window.clearTimeout(wobbleTimerRef.current);
        }
        wobbleTimerRef.current = window.setTimeout(() => {
          setWobbleFruitId(null);
        }, 320);
      }
    },
    [
      currentQuestion,
      solvedFruitId,
      wrongAttempts,
      questionIndex,
      questions.length,
    ]
  );

  // Android Hardware Back Button & browser back navigation support (prevent accidental APK exit)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleBackAction = () => {
      if (infoModalTab !== null) {
        setInfoModalTab(null);
        return true;
      }
      if (gameState === "PLAYING" || gameState === "GAME_OVER") {
        handleReturnHome();
        return true;
      }
      if (previewFruitId !== null) {
        setPreviewFruitId(null);
        return true;
      }
      return false;
    };

    const onAndroidBack = (e: Event) => {
      if (handleBackAction()) {
        e.preventDefault();
      }
    };

    const onPopState = () => {
      handleBackAction();
    };

    document.addEventListener("backbutton", onAndroidBack);
    window.addEventListener("mindanova:back", onAndroidBack);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("backbutton", onAndroidBack);
      window.removeEventListener("mindanova:back", onAndroidBack);
      window.removeEventListener("popstate", onPopState);
    };
  }, [infoModalTab, gameState, previewFruitId, handleReturnHome]);

  // Push a history entry on web/PWA whenever entering quiz/modal so browser-back returns cleanly
  useEffect(() => {
    if (typeof window === "undefined" || offlineStatus.isNativeApp) return;
    if (gameState !== "TITLE_MENU" || infoModalTab !== null) {
      if (window.history.state?.screen !== `${gameState}:${infoModalTab ?? ""}`) {
        window.history.pushState(
          { screen: `${gameState}:${infoModalTab ?? ""}` },
          ""
        );
      }
    }
  }, [gameState, infoModalTab, offlineStatus.isNativeApp]);

  const handleOpenInfoModal = useCallback((tab: GameInfoTab) => {
    void audioEngine.unlock();
    void audioEngine.playSfx("click");
    audioEngine.ensureBgmIfEnabled();
    setInfoModalTab(tab);
  }, []);

  // Desktop & laptop keyboard shortcuts during active quiz (keys 1-4, Esc to return home)
  useEffect(() => {
    if (gameState !== "PLAYING" || !currentQuestion || infoModalTab !== null) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === "INPUT" ||
          targetEl.tagName === "TEXTAREA" ||
          targetEl.isContentEditable)
      ) {
        return;
      }

      if (e.key >= "1" && e.key <= "4") {
        const idx = Number(e.key) - 1;
        const option = currentQuestion.options[idx];
        if (option) {
          e.preventDefault();
          handleChooseFruit(option);
        }
      } else if (e.key === "r" || e.key === "R" || e.key === " ") {
        e.preventDefault();
        handleReplayQuestionVoice();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleReturnHome();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    gameState,
    currentQuestion,
    infoModalTab,
    handleChooseFruit,
    handleReplayQuestionVoice,
    handleReturnHome,
  ]);

  const progressPercent =
    questions.length > 0
      ? Math.round((starsEarned / questions.length) * 100)
      : 0;

  return (
    <div className="relative min-h-screen flex flex-col text-[#1F241B]">
      {/* Full-Screen 3D Cartoon Realistic Orchard Environment */}
      <OrchardBackdrop isHomeScreen={gameState === "TITLE_MENU"} />

      {/* Floating 3D Storybook Top Bar */}
      <header className="sticky top-0 z-20 w-full px-2 sm:px-6 pt-2 sm:pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-4 rounded-3xl surface-cream-panel px-2.5 sm:px-5 py-2 sm:py-2.5">
          <button
            type="button"
            onClick={handleReturnHome}
            className="font-display text-base sm:text-2xl font-bold tracking-tight text-emerald-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-emerald-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-xl px-1 py-0.5"
          >
            50 Jenis Buah
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => handleOpenInfoModal("parents")}
              aria-label="Panduan Ibu Bapa dan Maklumat Hak Cipta"
              className="btn-3d-cream inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[42px] px-2 sm:px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-semibold text-emerald-900 transition-all duration-150 active:translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              <BookOpen
                className="h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span className="hidden md:inline">Panduan</span>
            </button>
            <PWAInstallButton />
            <AudioControls
              settings={audioSettings}
              onToggleVoice={handleToggleVoice}
              onToggleBgm={handleToggleBgm}
              onToggleSfx={handleToggleSfx}
              onChangeVoiceVolume={handleChangeVoiceVolume}
              onChangeBgmVolume={handleChangeBgmVolume}
              onChangeSfxVolume={handleChangeSfxVolume}
              onTestVoice={handleTestVoice}
              onTestSfx={handleTestSfx}
              onToggleMuteAll={handleToggleMuteAll}
            />
          </div>
        </div>
      </header>

      {/* Main Interactive 3D Game Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-3.5 sm:px-6 py-4 sm:py-7">
        {gameState === "TITLE_MENU" && (
          <section
            aria-label="Halaman Utama 50 Jenis Buah"
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch"
          >
            {/* Left Column: Animated Kid-Friendly Welcome Stage, Dominant Play CTA + Setup Controls */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-[2rem] surface-cream-panel p-5 sm:p-6">
              <div>
                <HomeHeroStage
                  categoryFruits={selectedCategoryFruits}
                  discoveredCount={discoveredIds.size}
                  totalFruits={FRUITS.length}
                  totalStarsEarned={totalStarsEarned}
                  onSelectSpotlightFruit={handlePreviewFruit}
                />

                {/* Dominant 3D Emerald CTA placed right below Hero Stage for Instant Kid Tap */}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => void startNewRound()}
                    className="group relative overflow-hidden btn-3d-emerald animate-cta-breathe inline-flex w-full items-center justify-center gap-3 min-h-[62px] px-7 py-3 rounded-2xl text-white font-display text-2xl font-bold tracking-wide transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-cta-shine"
                    />
                    <Play
                      className="relative h-6 w-6 fill-current transition-transform duration-150 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span className="relative">
                      Mula ({effectiveRoundLength} Soalan)
                    </span>
                  </button>

                  {resumableSession && resumableSession.questions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void resumeSavedRound()}
                      className="mt-2.5 btn-3d-cream inline-flex w-full items-center justify-center gap-2 min-h-[46px] px-5 py-2 rounded-2xl text-emerald-900 font-semibold text-sm transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                    >
                      <RotateCcw className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>
                        Sambung Pusingan (Soalan{" "}
                        {Math.min(
                          resumableSession.questionIndex + 1,
                          resumableSession.questions.length
                        )}
                        /{resumableSession.questions.length})
                      </span>
                    </button>
                  )}
                </div>

                {/* Kid & Parent Tactile Setup Controls */}
                <div className="mt-5 space-y-3 border-t border-stone-200/90 pt-4">
                  {/* Category Picker */}
                  <div>
                    <span className="block text-xs sm:text-sm font-semibold text-stone-700 mb-2">
                      Pilih Kategori Kuiz
                    </span>
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label="Pilih kategori buah untuk kuiz"
                    >
                      {FRUIT_CATEGORIES.map((cat) => {
                        const active = selectedCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              void audioEngine.unlock();
                              void audioEngine.playSfx("click");
                              audioEngine.ensureBgmIfEnabled();
                              setSelectedCategory(cat.id);
                              setShelfCategory(cat.id);
                            }}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? CATEGORY_ACTIVE_STYLES[cat.id]
                                : "bg-[#EFE8D9] text-stone-700 hover:bg-[#E7DEC9] border border-[#DDD2BC]"
                            }`}
                          >
                            {cat.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Round Length Picker */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-semibold text-stone-700">
                      Soalan Setiap Pusingan
                    </span>
                    <div
                      className="inline-flex items-center gap-1 rounded-2xl bg-[#EFE8D9] p-1 border border-[#DDD2BC]"
                      role="group"
                      aria-label="Bilangan soalan sepusingan"
                    >
                      {([6, 10, 15] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => {
                            void audioEngine.unlock();
                            void audioEngine.playSfx("click");
                            audioEngine.ensureBgmIfEnabled();
                            setQuestionCount(cnt);
                          }}
                          className={`min-h-[38px] px-3 py-1 rounded-xl text-xs sm:text-sm font-semibold tabular-nums transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                            questionCount === cnt
                              ? "bg-white text-emerald-900 shadow-sm border border-stone-200"
                              : "text-stone-600 hover:text-stone-900"
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Choice Count Picker */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-semibold text-stone-700">
                      Bilangan Pilihan
                    </span>
                    <div
                      className="inline-flex items-center gap-1 rounded-2xl bg-[#EFE8D9] p-1 border border-[#DDD2BC]"
                      role="group"
                      aria-label="Bilangan pilihan buah"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          void audioEngine.unlock();
                          void audioEngine.playSfx("click");
                          audioEngine.ensureBgmIfEnabled();
                          setOptionCount(3);
                        }}
                        className={`min-h-[38px] px-3 py-1 rounded-xl text-xs sm:text-sm font-semibold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                          optionCount === 3
                            ? "bg-white text-emerald-900 shadow-sm border border-stone-200"
                            : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        3 Buah
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void audioEngine.unlock();
                          void audioEngine.playSfx("click");
                          audioEngine.ensureBgmIfEnabled();
                          setOptionCount(4);
                        }}
                        className={`min-h-[38px] px-3 py-1 rounded-xl text-xs sm:text-sm font-semibold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                          optionCount === 4
                            ? "bg-white text-emerald-900 shadow-sm border border-stone-200"
                            : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        4 Buah
                      </button>
                    </div>
                  </div>

                  {/* Show Name Toggle */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-semibold text-stone-700">
                      Tunjuk Nama pada Kad
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showFruitLabels}
                      onClick={() => {
                        void audioEngine.unlock();
                        void audioEngine.playSfx("click");
                        audioEngine.ensureBgmIfEnabled();
                        setShowFruitLabels((prev) => !prev);
                      }}
                      className={`min-h-[38px] px-3.5 py-1 rounded-xl text-xs sm:text-sm font-semibold transition-all active:translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer ${
                        showFruitLabels
                          ? "bg-emerald-50 border-2 border-emerald-600 text-emerald-900 shadow-xs"
                          : "btn-3d-cream text-stone-700"
                      }`}
                    >
                      {showFruitLabels ? "Ya, Tunjuk" : "Tidak"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Verified Offline Readiness & Parent/Copyright Quick Access */}
              <div className="mt-4">
                <OfflineReadinessPanel
                  status={offlineStatus}
                  onRetryCache={() => void offlineManager.syncLocalAssetsToCache()}
                />

                {/* Akses Pantas SOP MindaNova: Nota Ibu Bapa & Hak Cipta */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenInfoModal("parents")}
                    className="btn-3d-cream inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-900 transition-transform duration-150 active:translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <BookOpen
                      className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                    <span className="truncate">Nota Ibu Bapa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenInfoModal("copyright")}
                    className="btn-3d-cream inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-semibold text-stone-700 transition-transform duration-150 active:translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <ShieldCheck
                      className="h-3.5 w-3.5 shrink-0 text-amber-700"
                      aria-hidden="true"
                    />
                    <span className="truncate">Hak Cipta &amp; Info</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Sculpted 3D Wooden 50-Fruit Interactive Shelf */}
            <div className="lg:col-span-7 flex">
              <div className="w-full rounded-[2rem] surface-wood-frame p-3.5 sm:p-5 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pb-2.5 text-white">
                  <h2 className="inline-flex items-center gap-1.5 font-display text-xl sm:text-2xl font-bold drop-shadow-xs">
                    <Sparkles
                      className="h-5 w-5 text-amber-200 animate-star-twinkle shrink-0"
                      aria-hidden="true"
                    />
                    <span>Rak 50 Jenis Buah 3D</span>
                  </h2>
                  <span className="text-xs sm:text-sm font-medium text-amber-50 tabular-nums">
                    Tekan buah untuk dengar nama · {shelfFruits.length}/
                    {FRUITS.length}
                  </span>
                </div>

                {/* Filter & Search Bar inside the Wooden Cabinet */}
                <div className="surface-wood-inner flex-1 rounded-[1.5rem] p-3 sm:p-4 flex flex-col">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-stone-200/80">
                    <div
                      className="flex items-center gap-1 overflow-x-auto pb-0.5"
                      role="tablist"
                      aria-label="Tapis rak buah mengikut kategori"
                    >
                      {FRUIT_CATEGORIES.map((cat) => {
                        const active = shelfCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              void audioEngine.unlock();
                              void audioEngine.playSfx("click");
                              audioEngine.ensureBgmIfEnabled();
                              setShelfCategory(cat.id);
                            }}
                            className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? CATEGORY_ACTIVE_STYLES[cat.id]
                                : "bg-[#EFE8D9] text-stone-700 hover:bg-[#E7DEC9]"
                            }`}
                          >
                            {cat.shortLabel}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative shrink-0 sm:w-44">
                      <Search
                        className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={shelfSearch}
                        onChange={(e) => setShelfSearch(e.target.value)}
                        placeholder="Cari buah..."
                        aria-label="Cari nama buah"
                        className="w-full min-h-[36px] rounded-xl border border-stone-300 bg-white pl-8 pr-7 text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                      {shelfSearch && (
                        <button
                          type="button"
                          onClick={() => {
                            void audioEngine.playSfx("click");
                            setShelfSearch("");
                          }}
                          aria-label="Kosongkan carian"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Interactive Animated Fruit Spotlight Banner when a Child Taps Any Fruit */}
                  {previewFruit && (
                    <div
                      key={previewFruit.id}
                      className="mt-3 flex items-center justify-between gap-3 rounded-2xl border-2 border-emerald-200 bg-gradient-to-r from-emerald-50 via-[#FFFDF6] to-amber-50/80 px-3.5 py-2.5 animate-spotlight-enter"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-14 w-14 shrink-0 rounded-2xl bg-white p-1.5 shadow-sm border border-emerald-100 animate-fruit-bob-2">
                          <FruitArtwork
                            fruit={previewFruit}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-lg sm:text-xl font-bold text-emerald-950 truncate">
                              {previewFruit.name}
                            </span>
                            <Sparkles
                              className="h-4 w-4 text-amber-500 animate-star-twinkle shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="text-xs text-stone-600 truncate">
                            {previewFruit.origin} ·{" "}
                            <span className="font-semibold text-emerald-800">
                              {discoveredIds.has(previewFruit.id)
                                ? "Sudah dikenali!"
                                : "Jom cari dalam kuiz!"}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePreviewFruit(previewFruit)}
                          aria-label={`Dengar semula sebutan buah ${previewFruit.spokenName}`}
                          className="btn-3d-amber inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold text-[#451A03] cursor-pointer active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                        >
                          <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Dengar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void audioEngine.playSfx("click");
                            audioEngine.stopVoice();
                            setPreviewFruitId(null);
                          }}
                          aria-label="Tutup sorotan buah"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/90 text-stone-500 hover:bg-white hover:text-stone-800 border border-stone-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Scrollable 3D Fruit Grid */}
                  <div className="mt-3 max-h-[460px] sm:max-h-[540px] overflow-y-auto pr-1">
                    {shelfFruits.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center text-stone-500">
                        <p className="text-sm font-semibold">
                          Tiada buah sepadan dengan &ldquo;{shelfSearch}&rdquo;.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            void audioEngine.playSfx("click");
                            setShelfSearch("");
                            setShelfCategory("all");
                          }}
                          className="mt-2 text-xs font-semibold text-emerald-700 underline cursor-pointer"
                        >
                          Tunjuk semua 50 buah
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                        {shelfFruits.map((fruit) => {
                          const isPreviewed = previewFruitId === fruit.id;
                          const isDiscovered = discoveredIds.has(fruit.id);
                          return (
                            <button
                              key={fruit.id}
                              type="button"
                              onClick={() => handlePreviewFruit(fruit)}
                              aria-label={`Dengar dan lihat buah ${fruit.spokenName}`}
                              className={`group relative flex flex-col items-center justify-center rounded-2xl p-2.5 transition-transform duration-150 hover:-translate-y-1 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                                isPreviewed
                                  ? "fruit-pedestal-3d-solved animate-happy-pop"
                                  : "fruit-pedestal-3d"
                              }`}
                            >
                              {isDiscovered && (
                                <Star
                                  className="absolute right-2 top-2 h-3.5 w-3.5 fill-amber-400 text-amber-600"
                                  aria-label="Buah telah dikenali"
                                />
                              )}
                              <div className="aspect-square w-full max-w-[84px] flex items-center justify-center">
                                <FruitArtwork
                                  fruit={fruit}
                                  className="h-full w-full transition-transform duration-150 group-hover:scale-110 group-hover:rotate-3"
                                />
                              </div>
                              <span className="mt-1.5 inline-flex items-center gap-1 font-display text-sm font-bold text-stone-800 text-center leading-tight">
                                <span>{fruit.name}</span>
                                {isPreviewed && (
                                  <Sparkles
                                    className="h-3.5 w-3.5 text-emerald-700 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <span className="mt-0.5 text-[11px] text-stone-500 truncate max-w-full">
                                {fruit.origin}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {gameState === "PLAYING" && currentQuestion && (
          <section
            aria-label="Paparan Permainan"
            className="mx-auto flex w-full max-w-5xl flex-col"
          >
            {/* Sculpted 3D Progress Bar & Star Medals */}
            <div className="surface-cream-panel rounded-3xl px-4 sm:px-6 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm sm:text-base font-bold text-stone-800 tabular-nums">
                <span>
                  Soalan {questionIndex + 1} / {questions.length}
                </span>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span className="text-emerald-800">
                  Bintang: {starsEarned}
                </span>
              </div>

              {/* Tactile 3D Progress Track */}
              <div
                role="progressbar"
                aria-label="Kemajuan permainan"
                aria-valuemin={0}
                aria-valuemax={questions.length}
                aria-valuenow={starsEarned}
                className="hidden md:block flex-1 max-w-xs h-3.5 rounded-full bg-[#EAE2D2] border border-[#D8CEBA] p-0.5 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-300"
                  style={{ width: `${Math.max(progressPercent, 8)}%` }}
                />
              </div>

              {/* Dimensional Star Medals (scales cleanly for 6, 10, or 15 questions) */}
              <div
                className="flex flex-wrap items-center gap-1"
                aria-label={`${starsEarned} daripada ${questions.length} bintang diperoleh`}
              >
                {questions.map((q, idx) => {
                  const earned = idx < starsEarned;
                  const compactStars = questions.length > 10;
                  return (
                    <Star
                      key={q.id}
                      className={`${
                        compactStars
                          ? "h-4 w-4 sm:h-5 sm:w-5"
                          : "h-5 w-5 sm:h-6 sm:w-6"
                      } transition-transform duration-200 ${
                        earned
                          ? "fill-amber-400 text-amber-600 scale-110 drop-shadow-xs"
                          : "fill-stone-200 text-stone-300"
                      }`}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
            </div>

            {/* Sculpted 3D Wooden Orchard Question Signboard */}
            <div className="mt-4 sm:mt-6 surface-wood-frame rounded-[2rem] p-2.5 sm:p-3.5">
              <div className="surface-wood-inner rounded-[1.45rem] px-4 sm:px-7 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex-1 text-center sm:text-left">
                  <p className="text-xs sm:text-sm font-semibold text-emerald-800">
                    Dengar suara atau baca arahan, kemudian pilih gambar buah 3D
                    yang betul
                  </p>
                  <h1
                    className="mt-1 font-display text-2xl sm:text-4xl font-bold text-stone-900 leading-snug"
                    style={{ textWrap: "balance" }}
                  >
                    {currentQuestion.promptText}
                  </h1>
                  {wrongFeedbackText && solvedFruitId === null && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1 text-xs sm:text-sm font-semibold text-amber-900"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                      <span>{wrongFeedbackText}</span>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleReplayQuestionVoice}
                  aria-label={`Dengar semula soalan: ${currentQuestion.promptText}`}
                  className={`btn-3d-amber inline-flex items-center justify-center gap-2.5 min-h-[54px] sm:min-h-[60px] px-5 sm:px-6 py-2.5 rounded-2xl text-[#451A03] font-display text-base sm:text-lg font-bold whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 ${
                    isSpeaking ? "ring-4 ring-amber-300/80 scale-[1.02]" : ""
                  }`}
                >
                  <Volume2
                    className={`h-5 w-5 sm:h-6 sm:w-6 text-amber-900 shrink-0 ${
                      isSpeaking ? "animate-pulse" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>{isSpeaking ? "Sedang Membaca..." : "Dengar Soalan"}</span>
                </button>
              </div>
            </div>

            {/* 3D Tactile Fruit Pedestal Cards */}
            <div
              className={`mt-5 sm:mt-7 grid gap-4 sm:gap-6 ${
                currentQuestion.options.length === 3
                  ? "grid-cols-2 sm:grid-cols-3"
                  : "grid-cols-2 lg:grid-cols-4"
              }`}
            >
              {currentQuestion.options.map((fruit, idx) => {
                const isSolvedTarget = solvedFruitId === fruit.id;
                const isOtherAfterSolved =
                  solvedFruitId !== null && solvedFruitId !== fruit.id;
                const wasTriedWrong = Boolean(wrongAttempts[fruit.id]);
                const isWobbling = wobbleFruitId === fruit.id;
                const isCenteredThirdMobile =
                  currentQuestion.options.length === 3 && idx === 2;

                return (
                  <button
                    key={`${currentQuestion.id}-${fruit.id}`}
                    type="button"
                    disabled={solvedFruitId !== null || wasTriedWrong}
                    onClick={() => handleChooseFruit(fruit)}
                    aria-label={`Pilih buah ${fruit.spokenName}`}
                    className={`group relative flex flex-col items-center justify-center rounded-[1.85rem] p-4 sm:p-6 min-h-[168px] sm:min-h-[260px] transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
                      isCenteredThirdMobile
                        ? "col-span-2 mx-auto w-[calc(50%-0.5rem)] sm:col-span-1 sm:w-full"
                        : ""
                    } ${
                      isSolvedTarget
                        ? "fruit-pedestal-3d-solved animate-happy-pop"
                        : isOtherAfterSolved || wasTriedWrong
                        ? "fruit-pedestal-3d-muted opacity-50 cursor-default"
                        : "fruit-pedestal-3d hover:-translate-y-1.5 active:translate-y-1 cursor-pointer"
                    } ${isWobbling ? "animate-gentle-wobble" : ""}`}
                  >
                    <div className="aspect-square w-full max-w-[130px] sm:max-w-[195px] flex items-center justify-center">
                      <FruitArtwork
                        fruit={fruit}
                        priority
                        className="h-full w-full transition-transform duration-150 group-hover:scale-105"
                      />
                    </div>

                    {isSolvedTarget ? (
                      <div className="mt-2.5 sm:mt-3.5 inline-flex items-center gap-1.5 font-display text-base sm:text-xl font-bold text-emerald-800">
                        <Check
                          className="h-5 w-5 stroke-[3] text-emerald-700 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Betul! {fruit.name}</span>
                      </div>
                    ) : showFruitLabels ? (
                      <span className="mt-2.5 sm:mt-3.5 font-display text-base sm:text-xl font-bold text-stone-800 text-center">
                        {fruit.name}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Clean Bottom Orchard Navigation Dock */}
            <div className="mt-6 sm:mt-8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleReturnHome}
                className="btn-3d-cream inline-flex items-center gap-2 min-h-[46px] px-4 py-2 rounded-2xl text-sm font-semibold text-stone-700 hover:text-stone-950 transition-transform duration-150 active:translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Home className="h-4 w-4 text-emerald-800" aria-hidden="true" />
                <span>Kembali ke Halaman Utama</span>
              </button>

              <span className="hidden sm:inline text-sm font-semibold text-emerald-950/80 bg-white/75 backdrop-blur-xs px-4 py-2 rounded-2xl border border-white/80">
                Tekan gambar buah 3D yang betul
              </span>
            </div>
          </section>
        )}

        {gameState === "GAME_OVER" && (
          <section
            aria-label="Permainan Tamat"
            className="mx-auto w-full max-w-3xl surface-wood-frame rounded-[2.2rem] p-3.5 sm:p-5"
          >
            <div className="surface-wood-inner rounded-[1.6rem] px-5 sm:px-10 py-7 sm:py-9 flex flex-col items-center text-center">
              {/* 3D Golden Trophy & Star Crown */}
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl trophy-medal-3d text-[#451A03]">
                <Award className="h-11 w-11 stroke-[2.2]" aria-hidden="true" />
              </div>

              <div
                className="mt-4 flex flex-wrap items-center justify-center gap-1.5"
                aria-label={`Tahniah! ${starsEarned} bintang diperoleh`}
              >
                {Array.from({ length: questions.length || 6 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`${
                      questions.length > 10
                        ? "h-5 w-5 sm:h-6 sm:w-6"
                        : "h-7 w-7 sm:h-8 sm:w-8"
                    } fill-amber-400 text-amber-600 drop-shadow-xs`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <h1
                className="mt-4 font-display text-3xl sm:text-5xl font-bold text-stone-900"
                style={{ textWrap: "balance" }}
              >
                Tahniah, Adik Hebat!
              </h1>

              <p className="mt-2.5 text-base sm:text-lg text-stone-600 max-w-lg">
                Adik berjaya mencari semua{" "}
                <span className="font-bold text-emerald-800 tabular-nums">
                  {starsEarned}
                </span>{" "}
                buah dalam pusingan ini. Jumlah terkumpul:{" "}
                <span className="font-bold text-emerald-800 tabular-nums">
                  {discoveredIds.size} / {FRUITS.length}
                </span>{" "}
                jenis buah dikenali.
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-900 tabular-nums">
                  <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>
                    Tepat Cubaan Pertama: {firstTryCount}/{questions.length || starsEarned}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1 text-amber-900 tabular-nums">
                  <Award className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <span>Pusingan Selesai: {completedRounds}</span>
                </span>
                {discoveredIds.size >= FRUITS.length && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-100 to-emerald-100 border border-amber-300 px-3 py-1 text-emerald-950">
                    <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>Juara 50 Buah Malaysia!</span>
                  </span>
                )}
              </div>

              {/* Found 3D Fruits Showcase Strip for THIS round (tap any fruit to hear its BM name!) */}
              <div className="mt-6 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5 w-full border-y border-stone-200/90 py-5 max-h-[260px] overflow-y-auto">
                {questions.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      void audioEngine.unlock();
                      void audioEngine.playSfx("click");
                      void audioEngine.speakClip(
                        getFruitPreviewVoiceUrl(q.target),
                        getFruitPreviewPrompt(q.target)
                      );
                    }}
                    aria-label={`Dengar sebutan buah ${q.target.spokenName}`}
                    className="group flex flex-col items-center justify-center rounded-2xl bg-[#FFFDF8] border border-stone-200/80 p-2 shadow-xs hover:border-emerald-400 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <div className="h-12 w-12 sm:h-14 sm:w-14 flex items-center justify-center">
                      <FruitArtwork fruit={q.target} className="h-full w-full" />
                    </div>
                    <span className="mt-1 inline-flex items-center gap-0.5 font-display text-xs font-bold text-stone-800 leading-tight">
                      <span>{q.target.name}</span>
                      <Volume2
                        className="h-3 w-3 text-emerald-700 opacity-70 group-hover:opacity-100 shrink-0"
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                ))}
              </div>

              {/* Tactile 3D Restart & Home Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => void startNewRound()}
                  className="btn-3d-emerald inline-flex w-full sm:w-auto items-center justify-center gap-2.5 min-h-[58px] px-7 py-3 rounded-2xl text-white font-display text-xl font-bold transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                >
                  <RotateCcw className="h-5 w-5" aria-hidden="true" />
                  <span>Pusingan Baharu</span>
                </button>

                <button
                  type="button"
                  onClick={handleReturnHome}
                  className="btn-3d-cream inline-flex w-full sm:w-auto items-center justify-center gap-2 min-h-[58px] px-6 py-3 rounded-2xl text-stone-800 font-semibold text-base transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                >
                  <Home className="h-4 w-4 text-emerald-800" aria-hidden="true" />
                  <span>Halaman Utama</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
      <CopyrightWatermark />
      <OfflineBanner
        isOnline={offlineStatus.isOnline}
        isNativeApp={offlineStatus.isNativeApp}
      />
      <GameInfoModal
        open={infoModalTab !== null}
        activeTab={infoModalTab ?? "parents"}
        onChangeTab={(tab) => setInfoModalTab(tab)}
        onClose={() => setInfoModalTab(null)}
      />
    </div>
  );
}
