export type TrackKind = 'nutrition' | 'fitness' | 'sexual' | 'lifestyle' | 'custom';

export interface Track {
  id: number;
  key: string;
  name: string;
  kind: TrackKind;
  phase: number;
  maxPhase: number;
  thresholds: number[]; // thresholds[p-1] = completion days needed in phase p to reach p+1
  confirmAdvance: boolean; // false = auto-advance
  hold: boolean; // true = never advance automatically
  sessionSize: number; // entries per generated session (generic/fitness/lifestyle)
  phaseStartedOn: string; // YYYY-MM-DD
  archived: boolean;
  sortOrder: number;
}

export interface Item {
  id: number;
  name: string;
  category: string;
  minPhase: number; // lowest supported phase tag
  available: boolean;
  custom: boolean;
  notes: string;
}

export interface MealData { slot: 'breakfast' | 'lunch' | 'dinner' | 'snack'; kcal: number; protein: number; carbs: number; fat: number; estimate: boolean; }
export interface FitnessData { category: 'mobility' | 'posture' | 'flow' | 'circuit' | 'integrated'; minutes: number; reps?: string; }
export interface LifestyleData { category: string; frequency: 'daily' | 'rotate'; }
export interface SexualData { category: 'pelvic-floor' | 'timer' | 'user'; minutes: number; steps: string[]; }
export interface GenericData { minutes?: number; }

export interface LibraryEntry {
  id: number;
  trackId: number;
  name: string;
  description: string;
  minPhase: number;
  maxPhase: number | null;
  requiredItemIds: number[];
  data: any;
  userAuthored: boolean;
  active: boolean;
}

export interface DayPlan {
  trackId: number;
  date: string;
  entryIds: number[];
  meta: any; // generator metadata (e.g. kcal targets) — balancer details are NOT stored here
  message: string | null; // neutral message if plan couldn't be built
  checked: number[]; // entry ids ticked
}

export interface CompletionLog {
  id: number;
  trackId: number;
  date: string;
  completed: boolean;
  durationMin: number | null;
  rating: number | null; // legacy, no longer prompted
  notes: string;
  notComfortable: boolean;
  category: string | null;
}

export interface FoodEntry { id: number; date: string; name: string; kcal: number; protein: number; carbs: number; fat: number; source: 'plan' | 'extra'; entryId: number | null; }

export interface NutritionSettings {
  calorieTarget: number;
  calorieFloor: number;
  tolerance: number; // ±kcal counts as on-target
  sustainedDays: number; // consecutive on-target days before a reduction
  reductionStep: number;
  overWindow: number; // look-back window for "consistently over"
  overDays: number; // over-days in window that pause reduction
  balancerEnabled: boolean;
  /** Balancer may raise but never lower the day's target (set by an eating-disorder 'yes' in setup). */
  balancerNoCut?: boolean;
  balancerMaxAdjust: number; // max kcal shift per day
}
