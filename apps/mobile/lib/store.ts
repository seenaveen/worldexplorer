import { create } from 'zustand';

type GameState = {
  guesses: string[];
  score: number;
  setScore: (n: number) => void;
  addGuess: (g: string) => void;
  reset: () => void;
};

export const useGame = create<GameState>((set) => ({
  guesses: [],
  score: 100,
  setScore: (n) => set({ score: n }),
  addGuess: (g) => set((s) => ({ guesses: [...s.guesses, g] })),
  reset: () => set({ guesses: [], score: 100 }),
}));
