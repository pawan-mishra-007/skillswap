import { APP_CONFIG } from '../config/submission';
import type {
  Booking,
  ServiceResult,
  SkillSwapStateData,
  Transaction,
} from '../types';
import { isFutureTimestamp, sessionsOverlap } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';
import { calculateMemberBalance, hasTransactionForBooking } from './walletService';

export interface BookSessionParams {
  learnerId: string;
  offerId: string;
  slotId: string;
}

export interface BookingConfirmation {
  bookingId: string;
  skillTitle: string;
  mentorName: string;
  startTime: string;
  duration: number;
  creditsDeducted: number;
  remainingBalance: number;
}

export function validateBooking(
  state: SkillSwapStateData,
  params: BookSessionParams,
  nowMs: number = Date.now(),
): { ok: true } | { ok: false; error: string } {
  const { learnerId, offerId, slotId } = params;

  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected learner account was not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer was not found.' };
  }

  const slot = state.slots.find((s) => s.id === slotId && s.offerId === offerId);
  if (!slot) {
    return { ok: false, error: 'This time slot is no longer available.' };
  }

  // CHECK 5: SELF-BOOKING
  if (offer.mentorId === learnerId) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  // CHECK 2: SLOT AVAILABILITY
  const slotAlreadyBooked = state.bookings.some(
    (b) => b.slotId === slot.id && b.status === 'BOOKED',
  );
  if (slot.status !== 'AVAILABLE' || slotAlreadyBooked || !isFutureTimestamp(slot.startTime, nowMs)) {
    return { ok: false, error: 'This time slot is no longer available.' };
  }

  // CHECK 1: SUFFICIENT CREDITS
  const currentBalance = calculateMemberBalance(state.transactions, learnerId);
  if (currentBalance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. You need ${offer.creditCost} credits but have ${currentBalance}.`,
    };
  }

  // CHECK 3: MAXIMUM ACTIVE BOOKINGS
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'BOOKED',
  );
  if (activeLearnerBookings.length >= APP_CONFIG.maxActiveBookings) {
    return {
      ok: false,
      error: `You have reached the maximum of ${APP_CONFIG.maxActiveBookings} active bookings.`,
    };
  }

  // CHECK 4: OVERLAPPING SESSIONS
  const hasOverlap = activeLearnerBookings.some((existing) =>
    sessionsOverlap(existing.startTime, existing.duration, slot.startTime, offer.duration),
  );
  if (hasOverlap) {
    return {
      ok: false,
      error: 'You already have another session scheduled during this time.',
    };
  }

  return { ok: true };
}

export function bookSession(
  state: SkillSwapStateData,
  params: BookSessionParams,
  nowMs: number = Date.now(),
): ServiceResult<BookingConfirmation> {
  const validation = validateBooking(state, params, nowMs);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const offer = state.offers.find((o) => o.id === params.offerId)!;
  const slot = state.slots.find((s) => s.id === params.slotId)!;
  const mentor = state.members.find((m) => m.id === offer.mentorId);
  const nowIso = new Date(nowMs).toISOString();

  const bookingId = generateId('BK');
  if (hasTransactionForBooking(state.transactions, bookingId, 'BOOKING')) {
    return { ok: false, error: 'Duplicate booking transaction detected. Please retry.' };
  }

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: params.learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'BOOKED',
    createdAt: nowIso,
    completedAt: null,
    cancelledAt: null,
    rating: null,
  };

  const newTransaction: Transaction = {
    id: generateId('TXN'),
    memberId: params.learnerId,
    type: 'BOOKING',
    amount: -offer.creditCost,
    bookingId,
    description: `Booked "${offer.title}" with ${mentor?.name ?? 'Mentor'}`,
    createdAt: nowIso,
  };

  const nextSlots = state.slots.map((s) =>
    s.id === slot.id ? { ...s, status: 'BOOKED' as const } : s,
  );
  const nextBookings = [newBooking, ...state.bookings];
  const nextTransactions = [newTransaction, ...state.transactions];

  const nextState: SkillSwapStateData = {
    ...state,
    slots: nextSlots,
    bookings: nextBookings,
    transactions: nextTransactions,
  };

  const remainingBalance = calculateMemberBalance(nextTransactions, params.learnerId);

  return {
    ok: true,
    data: {
      bookingId,
      skillTitle: offer.title,
      mentorName: mentor?.name ?? 'Mentor',
      startTime: slot.startTime,
      duration: offer.duration,
      creditsDeducted: offer.creditCost,
      remainingBalance,
    },
    nextState,
  };
}
