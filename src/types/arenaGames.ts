import type { CurriculumType } from '../types';
import type { ColorObjectKind } from '../data/arenaData';

export type ArenaGameCategory =
  | 'quiz'
  | 'counting'
  | 'sorting'
  | 'pattern'
  | 'memory'
  | 'action';

export interface ArenaQuizOption {
  id: string;
  label: string;
  color: string;
  objectKind?: ColorObjectKind;
  shortTag?: string;
}

export interface ArenaQuizQuestion {
  prompt: string;
  audioSrc: string;
  options: ArenaQuizOption[];
  answerId: string;
  fact: string;
}

export interface ArenaCountingRound {
  prompt: string;
  objectKind: ColorObjectKind;
  count: number;
  choices: number[];
  audioSrc: string;
}

export interface ArenaSortItem {
  id: string;
  label: string;
  group: 'A' | 'B';
  color: string;
}

export interface ArenaPatternToken {
  label: string;
  color: string;
  shape: 'circle' | 'square' | 'triangle' | 'star' | 'diamond';
}

export interface ArenaPatternPuzzle {
  prompt: string;
  sequence: ArenaPatternToken[];
  answer: ArenaPatternToken;
  options: ArenaPatternToken[];
  audioSrc: string;
}

export interface ArenaMemoryPair {
  id: string;
  label: string;
  color: string;
  objectKind?: ColorObjectKind;
  tag: string;
}

export interface ArenaActionStep {
  title: string;
  instruction: string;
  seconds: number;
  audioSrc: string;
}

interface ArenaGameBase {
  id: string;
  title: string;
  subtitle: string;
  category: ArenaGameCategory;
  curriculum: CurriculumType;
  ageLabel: '1–3 th' | '2–4 th' | '3–5 th';
  audioSrc: string;
  accentBg: string;
  accentText: string;
  swatchHex: string;
}

export type ArenaGame =
  | (ArenaGameBase & {
      category: 'quiz';
      questions: ArenaQuizQuestion[];
    })
  | (ArenaGameBase & {
      category: 'counting';
      rounds: ArenaCountingRound[];
    })
  | (ArenaGameBase & {
      category: 'sorting';
      groupA: { label: string; hint: string; bg: string; text: string };
      groupB: { label: string; hint: string; bg: string; text: string };
      items: ArenaSortItem[];
    })
  | (ArenaGameBase & {
      category: 'pattern';
      puzzles: ArenaPatternPuzzle[];
    })
  | (ArenaGameBase & {
      category: 'memory';
      pairs: ArenaMemoryPair[];
    })
  | (ArenaGameBase & {
      category: 'action';
      steps: ArenaActionStep[];
      realWorldTip: string;
    });
