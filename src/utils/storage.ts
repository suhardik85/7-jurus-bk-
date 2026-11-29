import { GameState, StageId, StageProgress } from '../types/game';

const STORAGE_KEY = 'detective_bk_7_jurus_v1';

const createEmptyStageProgress = (unlocked: boolean): StageProgress => ({
  unlocked,
  completed: false,
  bestScore: 0,
  stars: 0,
  cluesFound: [],
  miniGameDone: false,
  reflectionAnswers: {},
});

export const createInitialGameState = (): GameState => ({
  profile: null,
  xp: 0,
  level: 1,
  stages: {
    1: createEmptyStageProgress(true),
    2: createEmptyStageProgress(false),
    3: createEmptyStageProgress(false),
    4: createEmptyStageProgress(false),
    5: createEmptyStageProgress(false),
    6: createEmptyStageProgress(false),
    7: createEmptyStageProgress(false),
  },
  unlockedClues: [],
  badges: [],
  audio: {
    musicEnabled: true,
    sfxEnabled: true,
    volume: 0.45,
  },
  lastPlayedStage: 1,
  tutorialSeen: false,
});

export function loadGameState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialGameState();
    const mergedStages = { ...base.stages };
    ([1, 2, 3, 4, 5, 6, 7] as StageId[]).forEach((id) => {
      if (parsed.stages && parsed.stages[id]) {
        mergedStages[id] = {
          ...base.stages[id],
          ...parsed.stages[id],
        };
      }
    });
    return {
      ...base,
      ...parsed,
      stages: mergedStages,
      audio: {
        ...base.audio,
        ...(parsed.audio || {}),
      },
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetGameState(): GameState {
  const fresh = createInitialGameState();
  saveGameState(fresh);
  return fresh;
}

export function computeLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / 150) + 1);
}
