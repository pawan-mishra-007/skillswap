export const STUDENT_ROLL_NUMBER = '2601040035';

export const APP_CONFIG = {
  name: 'SkillSwap',
  tagline: 'Teach One Hour. Learn One Hour.',
  startingCredits: 10,
  minCreditCost: 1,
  maxCreditCost: 5,
  maxActiveBookings: 3,
  cancellationFullRefundHours: 2,
  storageKey: 'skillswap_app_state_v1',
  storageVersion: 1,
} as const;
