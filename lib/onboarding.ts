/** localStorage key recording that the workbench tour was finished or skipped. */
export const TOUR_STORAGE_KEY = 'cadence.tour.v1';

/** The workbench tour, in order (texts live in the locale bundle: bundle.tour.steps). */
export const TOUR_STEP_IDS = [
  'welcome',
  'stream',
  'composer',
  'read',
  'move',
  'signals',
  'context',
  'mode',
  'import',
  'group',
  'done',
] as const;
