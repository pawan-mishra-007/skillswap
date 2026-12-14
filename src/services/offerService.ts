import { APP_CONFIG } from '../config/submission';
import {
  SESSION_DURATIONS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  type Booking,
  type Offer,
  type ServiceResult,
  type SessionDuration,
  type SkillCategory,
  type SkillLevel,
  type SkillSwapStateData,
  type TimeSlot,
} from '../types';
import { isFutureTimestamp, sessionsOverlap } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  slotStartTimes: string[]; // ISO strings
}

export function getOfferAvailableSlots(
  offerId: string,
  slots: readonly TimeSlot[],
  bookings: readonly Booking[],
  nowMs: number = Date.now(),
): TimeSlot[] {
  const activeBookedSlotIds = new Set(
    bookings.filter((b) => b.status === 'BOOKED').map((b) => b.slotId),
  );

  return slots
    .filter(
      (s) =>
        s.offerId === offerId &&
        s.status === 'AVAILABLE' &&
        !activeBookedSlotIds.has(s.id) &&
        isFutureTimestamp(s.startTime, nowMs),
    )
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getOfferAverageRating(offer: Pick<Offer, 'ratingTotal' | 'ratingCount'>): number {
  if (offer.ratingCount <= 0) return 0;
  return Number((offer.ratingTotal / offer.ratingCount).toFixed(1));
}

export function createOffer(
  state: SkillSwapStateData,
  input: CreateOfferInput,
  nowMs: number = Date.now(),
): ServiceResult<{ offer: Offer; slots: TimeSlot[] }> {
  const mentor = state.members.find((m) => m.id === input.mentorId);
  if (!mentor) {
    return { ok: false, error: 'Mentor account not found.' };
  }

  const trimmedTitle = input.title.trim();
  if (!trimmedTitle) {
    return { ok: false, error: 'Skill title cannot be empty.' };
  }
  if (trimmedTitle.length < 3) {
    return { ok: false, error: 'Skill title must be at least 3 characters long.' };
  }

  const trimmedDescription = input.description.trim();
  if (!trimmedDescription) {
    return { ok: false, error: 'Skill description cannot be empty.' };
  }
  if (trimmedDescription.length < 10) {
    return { ok: false, error: 'Please provide a brief description (at least 10 characters).' };
  }

  if (!SKILL_CATEGORIES.includes(input.category)) {
    return { ok: false, error: 'Please select a valid skill category.' };
  }

  if (!SKILL_LEVELS.includes(input.level)) {
    return { ok: false, error: 'Please select a valid skill level.' };
  }

  if (!SESSION_DURATIONS.includes(input.duration)) {
    return { ok: false, error: 'Session duration must be 30 or 60 minutes.' };
  }

  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < APP_CONFIG.minCreditCost ||
    input.creditCost > APP_CONFIG.maxCreditCost
  ) {
    return {
      ok: false,
      error: `Credit cost must be a whole number between ${APP_CONFIG.minCreditCost} and ${APP_CONFIG.maxCreditCost}.`,
    };
  }

  if (!Array.isArray(input.slotStartTimes) || input.slotStartTimes.length === 0) {
    return { ok: false, error: 'At least one future time slot is required.' };
  }

  const normalizedSlots: string[] = [];
  for (const rawTime of input.slotStartTimes) {
    const parsed = new Date(rawTime);
    if (Number.isNaN(parsed.getTime()) || !isFutureTimestamp(parsed.toISOString(), nowMs)) {
      return { ok: false, error: 'All time slots must be valid dates in the future.' };
    }
    const iso = parsed.toISOString();
    const overlapsExisting = normalizedSlots.some((existingIso) =>
      sessionsOverlap(existingIso, input.duration, iso, input.duration),
    );
    if (overlapsExisting) {
      return {
        ok: false,
        error: 'Time slots within the same offer cannot overlap each other.',
      };
    }
    normalizedSlots.push(iso);
  }

  normalizedSlots.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  const offerId = generateId('OFR');
  const nowIso = new Date(nowMs).toISOString();

  const newSlots: TimeSlot[] = normalizedSlots.map((startTime) => ({
    id: generateId('SLT'),
    offerId,
    startTime,
    duration: input.duration,
    status: 'AVAILABLE',
  }));

  const newOffer: Offer = {
    id: offerId,
    mentorId: input.mentorId,
    title: trimmedTitle,
    description: trimmedDescription,
    category: input.category,
    level: input.level,
    duration: input.duration,
    creditCost: input.creditCost,
    slotIds: newSlots.map((s) => s.id),
    ratingTotal: 0,
    ratingCount: 0,
    createdAt: nowIso,
  };

  const nextState: SkillSwapStateData = {
    ...state,
    offers: [newOffer, ...state.offers],
    slots: [...state.slots, ...newSlots],
  };

  return {
    ok: true,
    data: { offer: newOffer, slots: newSlots },
    nextState,
  };
}

export function addSlotsToOffer(
  state: SkillSwapStateData,
  params: { offerId: string; mentorId: string; slotStartTimes: string[] },
  nowMs: number = Date.now(),
): ServiceResult<TimeSlot[]> {
  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }
  if (offer.mentorId !== params.mentorId) {
    return { ok: false, error: 'You can only add slots to your own skill offers.' };
  }
  if (!params.slotStartTimes.length) {
    return { ok: false, error: 'Please select at least one future time slot.' };
  }

  const existingOfferSlots = state.slots.filter((s) => s.offerId === offer.id);
  const newSlots: TimeSlot[] = [];

  for (const rawTime of params.slotStartTimes) {
    const parsed = new Date(rawTime);
    if (Number.isNaN(parsed.getTime()) || !isFutureTimestamp(parsed.toISOString(), nowMs)) {
      return { ok: false, error: 'All added time slots must be scheduled in the future.' };
    }
    const iso = parsed.toISOString();
    const overlaps = [...existingOfferSlots, ...newSlots].some((slot) =>
      sessionsOverlap(slot.startTime, slot.duration, iso, offer.duration),
    );
    if (overlaps) {
      return { ok: false, error: 'New time slot overlaps with an existing slot for this offer.' };
    }
    newSlots.push({
      id: generateId('SLT'),
      offerId: offer.id,
      startTime: iso,
      duration: offer.duration,
      status: 'AVAILABLE',
    });
  }

  const nextOffers = state.offers.map((o) =>
    o.id === offer.id
      ? { ...o, slotIds: [...o.slotIds, ...newSlots.map((s) => s.id)] }
      : o,
  );

  const nextState: SkillSwapStateData = {
    ...state,
    offers: nextOffers,
    slots: [...state.slots, ...newSlots],
  };

  return {
    ok: true,
    data: newSlots,
    nextState,
  };
}
