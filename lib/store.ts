import { create } from "zustand";

export type Operator = "+" | "-" | "×" | "÷";
export type EndConditionType = "failures" | "time";

export interface GameSettings {
  operators: Operator[];
  baseNumber: number;
  timeLimit: number;
  endConditionType: EndConditionType;
  endConditionValue: number;
}

export interface QuestionLog {
  question: string;
  userAnswer: number | null;
  correctAnswer: number;
  isCorrect: boolean;
}

export interface GameState {
  // Settings
  settings: GameSettings;
  currentSettings: GameSettings;

  // Game state
  gamePhase: "setup" | "countdown" | "playing" | "result";
  correctCount: number;
  failureCount: number;
  questionLogs: QuestionLog[];
  elapsedTime: number;

  // Current question
  currentQuestion: {
    num1: number;
    num2: number;
    operator: Operator;
    answer: number;
  } | null;

  // Actions
  setSettings: (settings: Partial<GameSettings>) => void;
  startGame: () => void;
  setGamePhase: (phase: "setup" | "countdown" | "playing" | "result") => void;
  generateQuestion: () => void;
  submitAnswer: (answer: number) => boolean;
  adjustDifficulty: (isCorrect: boolean) => void;
  incrementTime: () => void;
  resetGame: () => void;
}

const defaultSettings: GameSettings = {
  operators: ["+"],
  baseNumber: 10,
  timeLimit: 10,
  endConditionType: "failures",
  endConditionValue: 3,
};

const generateQuestionData = (settings: GameSettings) => {
  const operator =
    settings.operators[Math.floor(Math.random() * settings.operators.length)];
  let num1: number, num2: number, answer: number;

  const variation = Math.floor(settings.baseNumber * 0.3);
  const baseMin = Math.max(1, settings.baseNumber - variation);
  const baseMax = settings.baseNumber + variation;

  switch (operator) {
    case "+":
      num1 = Math.floor(Math.random() * (baseMax - baseMin + 1)) + baseMin;
      num2 = Math.floor(Math.random() * (baseMax - baseMin + 1)) + baseMin;
      answer = num1 + num2;
      break;
    case "-":
      num1 = Math.floor(Math.random() * (baseMax - baseMin + 1)) + baseMin;
      num2 = Math.floor(Math.random() * Math.min(num1, baseMax - baseMin + 1)) + 1;
      answer = num1 - num2;
      break;
    case "×":
      num1 = Math.floor(Math.random() * Math.min(baseMax, 12)) + 1;
      num2 = Math.floor(Math.random() * Math.min(baseMax, 12)) + 1;
      answer = num1 * num2;
      break;
    case "÷":
      num2 = Math.floor(Math.random() * Math.min(baseMax, 12)) + 1;
      answer = Math.floor(Math.random() * Math.min(baseMax, 12)) + 1;
      num1 = num2 * answer;
      break;
    default:
      num1 = 1;
      num2 = 1;
      answer = 2;
  }

  return { num1, num2, operator, answer };
};

export const useGameStore = create<GameState>((set, get) => ({
  settings: { ...defaultSettings },
  currentSettings: { ...defaultSettings },
  gamePhase: "setup",
  correctCount: 0,
  failureCount: 0,
  questionLogs: [],
  elapsedTime: 0,
  currentQuestion: null,

  setSettings: (newSettings) =>
    set((state) => ({
      settings: { ...state.settings, ...newSettings },
    })),

  startGame: () => {
    const { settings } = get();
    set({
      currentSettings: { ...settings },
      gamePhase: "countdown",
      correctCount: 0,
      failureCount: 0,
      questionLogs: [],
      elapsedTime: 0,
      currentQuestion: null,
    });
  },

  setGamePhase: (phase) => set({ gamePhase: phase }),

  generateQuestion: () => {
    const { currentSettings } = get();
    const question = generateQuestionData(currentSettings);
    set({ currentQuestion: question });
  },

  submitAnswer: (answer) => {
    const { currentQuestion, questionLogs, currentSettings, failureCount } = get();
    if (!currentQuestion) return false;

    const isCorrect = answer === currentQuestion.answer;
    const log: QuestionLog = {
      question: `${currentQuestion.num1} ${currentQuestion.operator} ${currentQuestion.num2}`,
      userAnswer: answer,
      correctAnswer: currentQuestion.answer,
      isCorrect,
    };

    const newFailureCount = isCorrect ? failureCount : failureCount + 1;

    set((state) => ({
      correctCount: isCorrect ? state.correctCount + 1 : state.correctCount,
      failureCount: newFailureCount,
      questionLogs: [...questionLogs, log],
    }));

    // Check end condition
    if (
      currentSettings.endConditionType === "failures" &&
      newFailureCount >= currentSettings.endConditionValue
    ) {
      set({ gamePhase: "result" });
    }

    // Adjust difficulty
    get().adjustDifficulty(isCorrect);

    return isCorrect;
  },

  adjustDifficulty: (isCorrect) => {
    set((state) => {
      const { currentSettings, correctCount, failureCount } = state;
      const newSettings = { ...currentSettings };

      if (isCorrect) {
        // Increase difficulty every 3 correct answers
        if ((correctCount + 1) % 3 === 0) {
          newSettings.baseNumber = Math.min(newSettings.baseNumber + 2, 100);
          newSettings.timeLimit = Math.max(newSettings.timeLimit - 1, 3);
        }
      } else {
        // Decrease difficulty after 2 consecutive failures
        if (failureCount > 0 && (failureCount + 1) % 2 === 0) {
          newSettings.baseNumber = Math.max(newSettings.baseNumber - 1, 5);
          newSettings.timeLimit = Math.min(newSettings.timeLimit + 1, 30);
        }
      }

      return { currentSettings: newSettings };
    });
  },

  incrementTime: () => {
    set((state) => {
      const newElapsedTime = state.elapsedTime + 1;
      const { currentSettings } = state;

      // Check time-based end condition
      if (
        currentSettings.endConditionType === "time" &&
        newElapsedTime >= currentSettings.endConditionValue
      ) {
        return { elapsedTime: newElapsedTime, gamePhase: "result" };
      }

      return { elapsedTime: newElapsedTime };
    });
  },

  resetGame: () =>
    set({
      gamePhase: "setup",
      correctCount: 0,
      failureCount: 0,
      questionLogs: [],
      elapsedTime: 0,
      currentQuestion: null,
      currentSettings: { ...get().settings },
    }),
}));
