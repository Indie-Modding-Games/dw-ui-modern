const STAGES = ["fresh", "in_training", "rookie", "champion", "ultimate", "mega"] as const;

/** The stage of a level, from 1. */
export const stageOf = (level: number): string | undefined => STAGES[level - 1];
