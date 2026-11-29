import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  HelpCircle,
  Home,
  Lock,
  Map as MapIcon,
  Pause,
  Play,
  Star,
} from 'lucide-react';
import { GameCanvas3D } from './components/GameCanvas3D';
import { VirtualJoystick } from './components/VirtualJoystick';
import {
  BadgeCollectionModal,
  BriefingModal,
  GuideModal,
  HintModal,
  PauseModal,
  ReflectionModal,
  RewardModal,
  SettingsModal,
} from './components/overlays/GameModals';
import { InWorldIconPrompt } from './components/overlays/InWorldIconPrompt';
import { NotebookModal } from './components/overlays/NotebookModal';
import { CertificateScreen } from './components/screens/CertificateScreen';
import { FinalReportScreen } from './components/screens/FinalReportScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import { SplashScreen } from './components/screens/SplashScreen';
import { STAGE_ORDER, STAGES_DATA, getStage3DTargets } from './data/stagesData';
import {
  AudioSettings,
  CharacterAnimState,
  ClueEntry,
  GameState,
  InteractiveTarget3D,
  PlayerProfile,
  ScreenId,
  StageId,
  WorldActionEvent,
} from './types/game';
import { audioEngine } from './utils/audio';
import { computeLevel, loadGameState, resetGameState, saveGameState } from './utils/storage';

const CLUE_DETAILS: Record<string, { title: string; detail: string }> = {
  s1_ball: { title: 'Bola Basket', detail: 'Olahraga melatih koordinasi, ketekunan, dan kerja sama.' },
  s1_camera: { title: 'Kamera Retro', detail: 'Fotografi & videografi melatih kreativitas visual dan bercerita.' },
  s1_book: { title: 'Buku Ensiklopedia', detail: 'Membaca mengembangkan pengetahuan dan kemampuan berpikir.' },
  s1_mic: { title: 'Mikrofon Panggung', detail: 'Presentasi & bernyanyi melatih komunikasi percaya diri.' },
  s1_brush: { title: 'Kuas & Palet Seni', detail: 'Menggambar dan melukis mengembangkan kreativitas.' },
  s2_zone_happy: { title: 'Tabung Bahagia', detail: 'Kebahagiaan muncul saat mengalami momen menyenangkan.' },
  s2_zone_sad: { title: 'Tabung Sedih', detail: 'Rasa sedih wajar muncul saat kecewa atau kehilangan.' },
  s2_zone_angry: { title: 'Tabung Marah', detail: 'Marah perlu dikelola agar tidak menyakiti diri maupun orang lain.' },
  s2_zone_anxious: { title: 'Tabung Cemas', detail: 'Cemas sebelum tampil dapat diredakan dengan persiapan & napas tenang.' },
  s2_zone_calm: { title: 'Sudut STOP Tenang', detail: 'Stop, Take a breath, Observe, Proceed menenangkan emosi.' },
  s3_clue_blueprint: { title: 'Blueprint Rusak', detail: 'Kurangnya rencana sebelum bertindak menyebabkan kegagalan.' },
  s3_clue_material: { title: 'Peti Material', detail: 'Jangan ragu meminta bantuan saat persediaan atau kemampuan kurang.' },
  s3_clue_strategy: { title: 'Catatan Strategi', detail: 'Evaluasi kegagalan membantu menemukan strategi alternatif.' },
  s3_clue_team: { title: 'Bendera Tim', detail: 'Membagi tugas menjadi langkah kecil menjaga semangat tim.' },
  s4_clock: { title: 'Pos Waktu Pagi', detail: 'Disiplin pagi dimulai dari tidur cukup dan bangun teratur.' },
  s4_books: { title: 'Pos Tugas Sore', detail: 'Prioritaskan tugas penting sebelum waktu bermain.' },
  s4_bag: { title: 'Pos Persiapan Malam', detail: 'Siapkan buku dan seragam pada malam sebelumnya.' },
  s4_gadget: { title: 'Pos Kendali Gadget', detail: 'Batasi distraksi layar saat jam belajar dan tidur.' },
  s4_calendar: { title: 'Pos Tracker 7 Hari', detail: 'Kebiasaan kecil yang diulang 7 hari membangun konsistensi.' },
  s5_npc_rina: { title: 'Cerita Rina', detail: 'Rina sedih dan ingin didengarkan tanpa dihakimi.' },
  s5_npc_bagas: { title: 'Cerita Bagas', detail: 'Terjadi salah paham tanpa niat buruk saat jam istirahat.' },
  s5_npc_tari: { title: 'Cerita Tari', detail: 'Pesan chat singkat perlu diklarifikasi sopan secara langsung.' },
  s6_npc_gurubk: { title: 'Peran Guru BK', detail: 'Membantu memahami kebutuhan siswa dan menjaga kerahasiaan.' },
  s6_npc_gurumapel: { title: 'Peran Guru Mapel', detail: 'Mendukung pembelajaran dan strategi akademik siswa.' },
  s6_npc_walikelas: { title: 'Peran Wali Kelas', detail: 'Mengkoordinasikan pemantauan perkembangan siswa di kelas.' },
  s6_npc_ortu: { title: 'Peran Orang Tua', detail: 'Mendukung rutinitas positif dan pendampingan di rumah.' },
  s7_desk: { title: 'Meja Melintang', detail: 'Jalur berjalan di kelas harus lega dan aman.' },
  s7_trash: { title: 'Sampah Berserakan', detail: 'Kebersihan kelas menjaga kenyamanan dan fokus belajar.' },
  s7_chair: { title: 'Kursi Rusak', detail: 'Kursi patah ditandai, disisihkan, dan dilaporkan.' },
  s7_cable: { title: 'Kabel Berbahaya', detail: 'Jangan sentuh kabel! Tandai area dan laporkan pada guru.' },
  s7_books: { title: 'Buku Berantakan', detail: 'Menata buku di rak membuat kelas rapi dan mudah diakses.' },
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => loadGameState());
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [activeStage, setActiveStage] = useState<StageId>(1);

  const [showNotebook, setShowNotebook] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showPause, setShowPause] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showBadges, setShowBadges] = useState(false);
  const [showBriefing, setShowBriefing] = useState(false);
  const [activeIconTarget, setActiveIconTarget] = useState<string | null>(null);
  const [showReflection, setShowReflection] = useState(false);
  const [rewardInfo, setRewardInfo] = useState<{ xp: number; stars: number } | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [joystickVec, setJoystickVec] = useState({ x: 0, y: 0 });
  const [nearestTarget, setNearestTarget] = useState<InteractiveTarget3D | null>(null);
  const [interactTriggerCount, setInteractTriggerCount] = useState(0);
  const [animOverride, setAnimOverride] = useState<CharacterAnimState | null>(null);
  const [toastMsg, setToastMsg] = useState<{ title: string; detail: string } | null>(null);
  const [stageScoreBuffer, setStageScoreBuffer] = useState(0);
  const [bridgeBuiltCount, setBridgeBuiltCount] = useState(0);
  const [crossingSequence, setCrossingSequence] = useState(false);
  const [classroomClean, setClassroomClean] = useState(false);

  useEffect(() => {
    audioEngine.updateSettings(gameState.audio);
  }, []);

  useEffect(() => {
    saveGameState(gameState);
  }, [gameState]);

  const showTimedToast = useCallback((title: string, detail: string) => {
    setToastMsg({ title, detail });
    setTimeout(() => {
      setToastMsg((prev) => (prev?.title === title ? null : prev));
    }, 4200);
  }, []);

  const addXp = useCallback((amount: number) => {
    audioEngine.playXp();
    setStageScoreBuffer((s) => s + amount);
    setGameState((prev) => {
      const nextXp = prev.xp + amount;
      return {
        ...prev,
        xp: nextXp,
        level: computeLevel(nextXp),
      };
    });
  }, []);

  const handleSaveProfile = (profile: PlayerProfile) => {
    setGameState((prev) => ({ ...prev, profile }));
    setScreen('hq');
    showTimedToast(
      `Selamat datang, Detektif ${profile.name}!`,
      'Gerakkan karaktermu menghampiri ikon di Markas atau langsung buka Peta Misi.'
    );
  };

  const handleUpdateAudio = (nextAudio: AudioSettings) => {
    audioEngine.updateSettings(nextAudio);
    setGameState((prev) => ({ ...prev, audio: nextAudio }));
  };

  const handleResetAll = () => {
    const fresh = resetGameState();
    setGameState(fresh);
    setScreen('splash');
    setActiveIconTarget(null);
    setShowReflection(false);
    setRewardInfo(null);
    showTimedToast('Game Direset', 'Semua progres telah dikembalikan ke awal.');
  };

  const enterStageWithBriefing = (sid: StageId) => {
    if (!gameState.stages[sid].unlocked) {
      audioEngine.playWrong();
      showTimedToast('Stage Terkunci', `Selesaikan Jurus ${sid - 1} terlebih dahulu untuk membuka lokasi ini.`);
      return;
    }
    setActiveStage(sid);
    setStageScoreBuffer(0);
    setBridgeBuiltCount(gameState.stages[sid].completed ? 5 : 0);
    setCrossingSequence(false);
    setClassroomClean(sid === 7 && gameState.stages[7].completed);
    setActiveIconTarget(null);
    setShowReflection(false);
    setRewardInfo(null);
    setGameState((prev) => ({ ...prev, lastPlayedStage: sid }));
    setScreen('stage');
    setShowBriefing(true);
  };

  // Direct 3D Icon / NPC interaction inside the game world!
  const handleWorldInteract = useCallback(
    (event: WorldActionEvent) => {
      if (screen === 'hq') {
        if (event.targetId === 'hq_prof') {
          showTimedToast(
            'Profesor BK',
            'Jalanlah ke Meja Peta 3D atau Pintu Misi untuk langsung berpetualang di 7 lokasi berbeda!'
          );
          setAnimOverride('talk');
          setTimeout(() => setAnimOverride(null), 1200);
        } else if (event.targetId === 'hq_map') {
          setScreen('map');
        } else if (event.targetId === 'hq_notebook') {
          setShowNotebook(true);
        } else if (event.targetId === 'hq_badges') {
          setShowBadges(true);
        } else if (event.targetId === 'hq_portal') {
          enterStageWithBriefing(gameState.lastPlayedStage);
        }
        return;
      }

      if (screen === 'map') {
        if (event.targetId.startsWith('map_stage_')) {
          const sid = Number(event.targetId.replace('map_stage_', '')) as StageId;
          enterStageWithBriefing(sid);
        }
        return;
      }

      if (screen === 'stage') {
        setAnimOverride('inspect');
        setTimeout(() => setAnimOverride(null), 850);
        setActiveIconTarget(event.targetId);
      }
    },
    [screen, gameState.lastPlayedStage, showTimedToast]
  );

  const stageTargets = useMemo(() => {
    if (screen !== 'stage') return undefined;
    return getStage3DTargets(activeStage, gameState.profile?.difficulty || 'easy');
  }, [screen, activeStage, gameState.profile?.difficulty]);

  const currentStageDef = STAGES_DATA[activeStage];
  const currentStageProg = gameState.stages[activeStage];

  const handleSolveIcon = (targetId: string, xpEarned: number) => {
    addXp(xpEarned);
    const clueMeta = CLUE_DETAILS[targetId];
    setGameState((prev) => {
      const st = prev.stages[activeStage];
      const nextClues = st.cluesFound.includes(targetId) ? st.cluesFound : [...st.cluesFound, targetId];
      const newEntry: ClueEntry | null = clueMeta
        ? { id: targetId, stageId: activeStage, title: clueMeta.title, detail: clueMeta.detail }
        : null;
      return {
        ...prev,
        stages: {
          ...prev.stages,
          [activeStage]: { ...st, cluesFound: nextClues },
        },
        unlockedClues:
          newEntry && !prev.unlockedClues.some((c) => c.id === targetId)
            ? [...prev.unlockedClues, newEntry]
            : prev.unlockedClues,
      };
    });
    if (clueMeta) {
      showTimedToast(`${clueMeta.title} Selesai!`, `${clueMeta.detail} (+${xpEarned} XP)`);
    }
  };

  const handleCompleteStage = () => {
    setActiveIconTarget(null);
    setGameState((prev) => ({
      ...prev,
      stages: {
        ...prev.stages,
        [activeStage]: { ...prev.stages[activeStage], miniGameDone: true },
      },
    }));
    // Small pause if Stage 3 crossing or Stage 7 makeover is playing in 3D!
    const delay = activeStage === 3 || activeStage === 7 ? 2600 : 350;
    setTimeout(() => {
      setShowReflection(true);
    }, delay);
  };

  const handleReflectionSubmit = (answers: Record<string, string>) => {
    const reflectionXp = 20;
    const totalStageScore = stageScoreBuffer + reflectionXp;
    const targetLen = stageTargets ? stageTargets.length : 4;
    const solvedCount = currentStageProg.cluesFound.length;
    const stars = solvedCount >= targetLen ? 3 : solvedCount >= 2 ? 2 : 1;
    const stageBadge = currentStageDef.badgeName;

    setGameState((prev) => {
      const nextXp = prev.xp + reflectionXp;
      const nextStages = { ...prev.stages };
      nextStages[activeStage] = {
        ...nextStages[activeStage],
        completed: true,
        bestScore: Math.max(nextStages[activeStage].bestScore, totalStageScore),
        stars: Math.max(nextStages[activeStage].stars, stars),
        reflectionAnswers: answers,
      };
      if (activeStage < 7) {
        const nextId = (activeStage + 1) as StageId;
        nextStages[nextId] = { ...nextStages[nextId], unlocked: true };
      }

      const allDone = STAGE_ORDER.every((id) => nextStages[id].completed);
      const nextBadges = prev.badges.includes(stageBadge)
        ? [...prev.badges]
        : [...prev.badges, stageBadge];
      if (allDone && !nextBadges.includes('MASTER DETECTIVE — 7 JURUS BK HEBAT')) {
        nextBadges.push('MASTER DETECTIVE — 7 JURUS BK HEBAT');
      }

      return {
        ...prev,
        xp: nextXp,
        level: computeLevel(nextXp),
        stages: nextStages,
        badges: nextBadges,
      };
    });

    setShowReflection(false);
    setAnimOverride('celebrate');
    setTimeout(() => setAnimOverride(null), 2600);
    setRewardInfo({ xp: totalStageScore, stars });
  };

  const completedStagesCount = STAGE_ORDER.filter((id) => gameState.stages[id].completed).length;
  const totalStars = STAGE_ORDER.reduce((acc, id) => acc + gameState.stages[id].stars, 0);
  const allCompleted = completedStagesCount === 7;

  const isAnyModalOpen =
    showNotebook ||
    showHint ||
    showPause ||
    showSettings ||
    showGuide ||
    showBadges ||
    showBriefing ||
    Boolean(activeIconTarget) ||
    showReflection ||
    Boolean(rewardInfo) ||
    screen === 'report' ||
    screen === 'certificate';

  const maxHintsForDifficulty =
    gameState.profile?.difficulty === 'hard'
      ? 1
      : gameState.profile?.difficulty === 'medium'
        ? 2
        : 3;

  const canvasMode =
    screen === 'splash' || screen === 'profile'
      ? 'splash'
      : screen === 'map'
        ? 'map'
        : screen === 'stage'
          ? 'stage'
          : 'hq';

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      {/* Persistent 3D World Viewport */}
      <GameCanvas3D
        mode={canvasMode}
        stageId={activeStage}
        profile={gameState.profile}
        targets={stageTargets}
        collectedIds={currentStageProg.cluesFound}
        stagesProgress={gameState.stages}
        classroomClean={classroomClean}
        bridgeBuiltCount={bridgeBuiltCount}
        controlsEnabled={!isAnyModalOpen && screen !== 'splash' && screen !== 'profile'}
        animOverride={animOverride}
        crossingSequence={crossingSequence}
        joystickVector={joystickVec}
        onInteractTarget={handleWorldInteract}
        onNearestTargetChange={setNearestTarget}
        interactTriggerCount={interactTriggerCount}
      />

      {screen === 'splash' && (
        <SplashScreen
          hasSavedProfile={Boolean(gameState.profile)}
          onStart={() => {
            if (gameState.profile) setScreen('hq');
            else setScreen('profile');
          }}
          onOpenGuide={() => setShowGuide(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {screen === 'profile' && (
        <ProfileScreen
          initialProfile={gameState.profile}
          onSaveProfile={handleSaveProfile}
          onBack={() => setScreen('splash')}
        />
      )}

      {(screen === 'hq' || screen === 'map' || screen === 'stage') && (
        <>
          <header className="fixed top-3 left-3 right-3 z-20 flex items-center justify-between gap-3 pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-3 bg-white/95 border border-slate-200 rounded-2xl px-4 py-2 shadow-lg">
              <div className="w-8 h-8 rounded-xl bg-sky-600 text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                {gameState.level}
              </div>
              <div className="min-w-0">
                <div className="font-display font-bold text-xs md:text-sm text-slate-900 truncate">
                  {gameState.profile?.name || 'Detektif'} · Kelas {gameState.profile?.grade || 'VII'}
                </div>
                <div className="font-mono-num text-[11px] text-slate-600 flex items-center gap-2">
                  <span className="font-bold text-sky-700">{gameState.xp} XP</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                    {totalStars} <Star className="w-3 h-3 fill-amber-400" />
                  </span>
                  <span>·</span>
                  <span>{completedStagesCount}/7 Misi</span>
                </div>
              </div>
            </div>

            {screen === 'stage' && (
              <div className="hidden md:flex pointer-events-auto items-center gap-3 bg-slate-900/92 text-white rounded-2xl px-4 py-2 shadow-lg border border-white/10">
                <Compass className="w-4 h-4 text-amber-400" />
                <div className="text-xs">
                  <span className="font-bold">{currentStageDef.locationName}</span>
                  <span className="text-amber-300 font-semibold ml-2">
                    Ikon Selesai: {currentStageProg.cluesFound.length}/{stageTargets?.length || 5}
                  </span>
                </div>
              </div>
            )}

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowNotebook(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow-md cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Notebook</span>
              </button>

              {screen === 'stage' && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setShowHint(true);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 font-bold text-xs shadow-md border border-slate-200 cursor-pointer whitespace-nowrap"
                >
                  <HelpCircle className="w-4 h-4 text-amber-500" />
                  <span className="hidden sm:inline">Hint</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowPause(true);
                }}
                className="p-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 shadow-md border border-slate-200 cursor-pointer"
                aria-label="Menu Jeda"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </header>

          {toastMsg && (
            <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 w-[92vw] max-w-md bg-slate-900/95 text-white border border-amber-400/50 rounded-2xl px-4 py-3 shadow-2xl animate-pop-in pointer-events-none">
              <div className="text-xs font-bold text-amber-400">{toastMsg.title}</div>
              <div className="text-xs text-slate-200 mt-0.5 leading-relaxed">{toastMsg.detail}</div>
            </div>
          )}

          {!isAnyModalOpen && (
            <VirtualJoystick
              onVectorChange={setJoystickVec}
              nearestTarget={nearestTarget}
              onInteract={() => setInteractTriggerCount((c) => c + 1)}
            />
          )}

          {/* Collapsible Bottom Dock — Clean navigation without Mystery Board button */}
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[95vw]">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setDockCollapsed((v) => !v);
              }}
              className="mb-1.5 px-3 py-1 rounded-lg bg-slate-900/88 text-white text-[11px] font-semibold flex items-center gap-1 border border-white/15 shadow cursor-pointer"
            >
              {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{dockCollapsed ? 'Tampilkan Menu' : 'Sembunyikan Menu'}</span>
            </button>

            {!dockCollapsed && (
              <div className="bg-white/95 border border-slate-200 rounded-2xl px-3 py-2.5 shadow-2xl flex items-center gap-2 overflow-x-auto max-w-full">
                {screen === 'hq' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        enterStageWithBriefing(gameState.lastPlayedStage);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Lanjutkan Misi (Jurus {gameState.lastPlayedStage})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setScreen('map');
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MapIcon className="w-3.5 h-3.5" />
                      <span>Peta Misi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setShowBadges(true);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Badge ({gameState.badges.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setScreen('report');
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Laporan Progres</span>
                    </button>
                  </>
                )}

                {screen === 'map' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setScreen('hq');
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5" />
                      <span>Markas</span>
                    </button>
                    {STAGE_ORDER.map((sid) => {
                      const d = STAGES_DATA[sid];
                      const p = gameState.stages[sid];
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => enterStageWithBriefing(sid)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                            p.completed
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : p.unlocked
                                ? 'bg-sky-600 border-sky-600 text-white shadow'
                                : 'bg-slate-100 border-slate-200 text-slate-400'
                          }`}
                        >
                          {!p.unlocked && <Lock className="w-3 h-3" />}
                          <span>{sid}. {d.locationName}</span>
                          {p.completed && <span className="text-amber-500">{p.stars}★</span>}
                        </button>
                      );
                    })}
                  </>
                )}

                {screen === 'stage' && (
                  <>
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                      Gerakkan detektif &amp; klik ikon di dunia 3D ({currentStageProg.cluesFound.length}/{stageTargets?.length || 5})
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setShowBriefing(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Briefing
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setScreen('map');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Peta Misi
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* Direct In-World Per-Icon Gameplay Action */}
      {screen === 'stage' && activeIconTarget && (
        <InWorldIconPrompt
          stageId={activeStage}
          targetId={activeIconTarget}
          solvedIds={currentStageProg.cluesFound}
          onSolveIcon={handleSolveIcon}
          onTriggerBridgeBuild={(count) => setBridgeBuiltCount(count)}
          onTriggerCrossing={() => {
            setCrossingSequence(true);
            setTimeout(() => setCrossingSequence(false), 3800);
          }}
          onTriggerClassroomClean={() => setClassroomClean(true)}
          onCompleteStage={handleCompleteStage}
          onClose={() => setActiveIconTarget(null)}
        />
      )}

      {showBriefing && screen === 'stage' && (
        <BriefingModal
          stage={currentStageDef}
          grade={gameState.profile?.grade || 'VII'}
          onStart={() => setShowBriefing(false)}
          onCancel={() => {
            setShowBriefing(false);
            setScreen('map');
          }}
        />
      )}

      {showNotebook && (
        <NotebookModal
          state={gameState}
          activeStageId={activeStage}
          onClose={() => setShowNotebook(false)}
        />
      )}

      {showHint && screen === 'stage' && (
        <HintModal
          stage={currentStageDef}
          maxHints={maxHintsForDifficulty}
          onClose={() => setShowHint(false)}
        />
      )}

      {showPause && (
        <PauseModal
          onResume={() => setShowPause(false)}
          onRestartStage={() => {
            setShowPause(false);
            if (screen === 'stage') enterStageWithBriefing(activeStage);
          }}
          onOpenSettings={() => {
            setShowPause(false);
            setShowSettings(true);
          }}
          onExitToHQ={() => {
            setShowPause(false);
            setActiveIconTarget(null);
            setScreen('hq');
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          audio={gameState.audio}
          hasProfile={Boolean(gameState.profile)}
          onUpdateAudio={handleUpdateAudio}
          onRequestReset={handleResetAll}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {showBadges && (
        <BadgeCollectionModal state={gameState} onClose={() => setShowBadges(false)} />
      )}

      {showReflection && (
        <ReflectionModal
          stage={currentStageDef}
          initialAnswers={currentStageProg.reflectionAnswers}
          onSubmit={handleReflectionSubmit}
        />
      )}

      {rewardInfo && (
        <RewardModal
          stage={currentStageDef}
          earnedXp={rewardInfo.xp}
          stars={rewardInfo.stars}
          allCompleted={allCompleted}
          onNextStage={() => {
            setRewardInfo(null);
            if (activeStage < 7) enterStageWithBriefing((activeStage + 1) as StageId);
          }}
          onOpenReport={() => {
            setRewardInfo(null);
            setScreen('report');
          }}
          onBackMap={() => {
            setRewardInfo(null);
            setScreen('map');
          }}
        />
      )}

      {screen === 'report' && (
        <FinalReportScreen
          state={gameState}
          onViewCertificate={() => setScreen('certificate')}
          onReplayMissions={() => setScreen('map')}
          onBackHQ={() => setScreen('hq')}
          onRequestReset={() => setShowSettings(true)}
        />
      )}

      {screen === 'certificate' && (
        <CertificateScreen state={gameState} onBack={() => setScreen('report')} />
      )}
    </div>
  );
}
