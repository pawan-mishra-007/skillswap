import { APP_CONFIG } from '../config/submission';
import { createSeedData } from '../data/seedData';
import type { SkillSwapStateData } from '../types';

function isValidStateShape(candidate: unknown): candidate is SkillSwapStateData {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    obj.version === APP_CONFIG.storageVersion &&
    typeof obj.activeMemberId === 'string' &&
    Array.isArray(obj.members) &&
    obj.members.length > 0 &&
    Array.isArray(obj.offers) &&
    Array.isArray(obj.slots) &&
    Array.isArray(obj.bookings) &&
    Array.isArray(obj.transactions)
  );
}

export function loadPersistedState(): SkillSwapStateData {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createSeedData();
    }
    const raw = window.localStorage.getItem(APP_CONFIG.storageKey);
    if (!raw) {
      const initial = createSeedData();
      savePersistedState(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidStateShape(parsed)) {
      const fallback = createSeedData();
      savePersistedState(fallback);
      return fallback;
    }
    return parsed;
  } catch {
    const fallback = createSeedData();
    savePersistedState(fallback);
    return fallback;
  }
}

export function savePersistedState(state: SkillSwapStateData): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage quota / restricted environment errors gracefully
  }
}

export function resetPersistedState(): SkillSwapStateData {
  const fresh = createSeedData();
  savePersistedState(fresh);
  return fresh;
}
