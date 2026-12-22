import { useEffect, useMemo, useReducer } from "react";
import { LEVEL_ORDER, type LevelId } from "./config";

export type SceneId = "entrance" | "finale";
export type ClueId =
  | "birthday-card"
  | "photo-back"
  | "lock-note"
  | "photo-clue"
  | "spot-clue"
  | "puzzle-clue"
  | "word-clue";
export type ItemId =
  | "heart-key"
  | "photo-fragment"
  | "magnifier"
  | "puzzle-piece"
  | "word-seal";

export interface GameState {
  version: 2;
  scene: SceneId;
  completedLevels: LevelId[];
  clues: ClueId[];
  inventory: ItemId[];
  hintLevel: number;
  wrongAttempts: number;
  finaleCompleted: boolean;
  startedAt: number;
}

export type GameAction =
  | { type: "COLLECT_CLUE"; clue: ClueId }
  | { type: "COMPLETE_LEVEL"; level: LevelId }
  | { type: "REGISTER_WRONG" }
  | { type: "USE_HINT" }
  | { type: "ENTER_FINALE" }
  | { type: "BACK_TO_ENTRANCE" }
  | { type: "COMPLETE_FINALE" }
  | { type: "RESET" };

const STORAGE_KEY = "study-react-2027-escape-v2";

const LEVEL_REWARDS: Record<LevelId, { clue: ClueId; item: ItemId }> = {
  password: { clue: "lock-note", item: "heart-key" },
  photo: { clue: "photo-clue", item: "photo-fragment" },
  spot: { clue: "spot-clue", item: "magnifier" },
  puzzle: { clue: "puzzle-clue", item: "puzzle-piece" },
  word: { clue: "word-clue", item: "word-seal" },
};

export function createInitialState(): GameState {
  return {
    version: 2,
    scene: "entrance",
    completedLevels: [],
    clues: [],
    inventory: [],
    hintLevel: 0,
    wrongAttempts: 0,
    finaleCompleted: false,
    startedAt: Date.now(),
  };
}

function loadState(fallback: GameState): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (parsed.version !== 2) return fallback;
    const validLevels = LEVEL_ORDER.filter((level) =>
      parsed.completedLevels?.includes(level),
    );
    return {
      ...fallback,
      ...parsed,
      completedLevels: validLevels,
      clues: Array.isArray(parsed.clues) ? parsed.clues : [],
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
      scene: parsed.scene === "finale" ? "finale" : "entrance",
    };
  } catch {
    return fallback;
  }
}

export function getCurrentLevel(state: GameState): LevelId | null {
  return LEVEL_ORDER.find((level) => !state.completedLevels.includes(level)) ?? null;
}

export function isFinaleUnlocked(state: GameState): boolean {
  return LEVEL_ORDER.every((level) => state.completedLevels.includes(level));
}

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "COLLECT_CLUE":
      if (state.clues.includes(action.clue)) return state;
      return { ...state, clues: [...state.clues, action.clue] };
    case "COMPLETE_LEVEL": {
      if (state.completedLevels.includes(action.level)) return state;
      const reward = LEVEL_REWARDS[action.level];
      return {
        ...state,
        completedLevels: [...state.completedLevels, action.level],
        clues: state.clues.includes(reward.clue)
          ? state.clues
          : [...state.clues, reward.clue],
        inventory: state.inventory.includes(reward.item)
          ? state.inventory
          : [...state.inventory, reward.item],
        hintLevel: 0,
        wrongAttempts: 0,
      };
    }
    case "REGISTER_WRONG":
      return { ...state, wrongAttempts: state.wrongAttempts + 1 };
    case "USE_HINT":
      return { ...state, hintLevel: Math.min(state.hintLevel + 1, 3) };
    case "ENTER_FINALE":
      if (!isFinaleUnlocked(state)) return state;
      return { ...state, scene: "finale" };
    case "BACK_TO_ENTRANCE":
      return { ...state, scene: "entrance" };
    case "COMPLETE_FINALE":
      return { ...state, finaleCompleted: true };
    case "RESET":
      return createInitialState();
    default:
      return state;
  }
}

export function useGameEngine() {
  const [state, dispatch] = useReducer(
    reducer,
    createInitialState(),
    loadState,
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage 不可用时静默降级，游戏仍可继续
    }
  }, [state]);

  const actions = useMemo(
    () => ({
      collectClue: (clue: ClueId) => dispatch({ type: "COLLECT_CLUE", clue }),
      completeLevel: (level: LevelId) => dispatch({ type: "COMPLETE_LEVEL", level }),
      registerWrong: () => dispatch({ type: "REGISTER_WRONG" }),
      useHint: () => dispatch({ type: "USE_HINT" }),
      enterFinale: () => dispatch({ type: "ENTER_FINALE" }),
      backToEntrance: () => dispatch({ type: "BACK_TO_ENTRANCE" }),
      completeFinale: () => dispatch({ type: "COMPLETE_FINALE" }),
      reset: () => dispatch({ type: "RESET" }),
    }),
    [],
  );

  return { state, actions };
}
