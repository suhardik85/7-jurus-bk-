export type ScreenId =
  | 'splash'
  | 'profile'
  | 'hq'
  | 'map'
  | 'briefing'
  | 'stage'
  | 'report'
  | 'certificate';

export type GradeLevel = 'VII' | 'VIII' | 'XI';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type StageId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type CharacterAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'inspect'
  | 'celebrate'
  | 'think'
  | 'talk'
  | 'retry';

export interface PlayerProfile {
  name: string;
  grade: GradeLevel;
  difficulty: Difficulty;
  uniformAccent: string;
  hairColor: string;
  skinTone: string;
}

export interface ClueEntry {
  id: string;
  stageId: StageId;
  title: string;
  detail: string;
  category?: string;
}

export interface ReflectionPrompt {
  id: string;
  question: string;
  placeholder: string;
}

export interface StageDefinition {
  id: StageId;
  jurus: string;
  caseTitle: string;
  miniGameTitle: string;
  locationName: string;
  badgeName: string;
  badgeIcon: string;
  color: string;
  accentHex: string;
  goalBK: string;
  storyline: string;
  briefingQuote: string;
  bkMaterialSummary: string[];
  hints: string[];
  reflections: ReflectionPrompt[];
}

export interface StageProgress {
  unlocked: boolean;
  completed: boolean;
  bestScore: number;
  stars: number; // 0..3
  cluesFound: string[];
  miniGameDone: boolean;
  reflectionAnswers: Record<string, string>;
}

export interface AudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number; // 0..1
}

export interface GameState {
  profile: PlayerProfile | null;
  xp: number;
  level: number;
  stages: Record<StageId, StageProgress>;
  unlockedClues: ClueEntry[];
  badges: string[];
  audio: AudioSettings;
  lastPlayedStage: StageId;
  tutorialSeen: boolean;
}

export interface InteractiveTarget3D {
  id: string;
  label: string;
  subtitle?: string;
  type: 'clue' | 'npc' | 'station' | 'prop' | 'portal';
  position: [number, number, number];
  collected?: boolean;
  stageId?: StageId;
  color?: string;
}

export interface WorldActionEvent {
  targetId: string;
  type: InteractiveTarget3D['type'];
  label: string;
}
