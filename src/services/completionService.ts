import type { ServiceResult, SkillSwapStateData, Transaction } from '../types';
import { generateId } from '../utils/idUtils';
import { calculateMemberBalance, hasTransactionForBooking } from './walletService';

export interface CompletionConfirmation {
  bookingId: string;
  skillTitle: string;
  creditsEarned: number;
  mentorBalance: number;
}

export function completeBooking(
  state: SkillSwapStateData,
  params: { bookingId: string; mentorId: string },
  nowMs: number = Date.now(),
): ServiceResult<CompletionConfirmation> {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }

  if (booking.mentorId !== params.mentorId) {
    return { ok: false, error: 'Only the mentor of this skill offer can complete the session.' };
  }

  if (booking.status === 'CANCELLED') {
    return { ok: false, error: 'Cancelled sessions cannot be completed.' };
  }

  if (booking.status === 'COMPLETED') {
    return { ok: false, error: 'This session has already been completed.' };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (Number.isNaN(startMs) || nowMs < startMs) {
    return {
      ok: false,
      error: 'Sessions can only be completed at or after their scheduled start time.',
    };
  }

  if (hasTransactionForBooking(state.transactions, booking.id, 'EARNING')) {
    return { ok: false, error: 'Mentor earnings have already been recorded for this session.' };
  }

  const nowIso = new Date(nowMs).toISOString();
  const learner = state.members.find((m) => m.id === booking.learnerId);

  const earningTransaction: Transaction = {
    id: generateId('TXN'),
    memberId: booking.mentorId,
    type: 'EARNING',
    amount: booking.creditCost,
    bookingId: booking.id,
    description: `Earned teaching "${booking.skillTitle}" to ${learner?.name ?? 'Learner'}`,
    createdAt: nowIso,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? { ...b, status: 'COMPLETED' as const, completedAt: nowIso }
      : b,
  );

  const nextTransactions = [earningTransaction, ...state.transactions];

  const nextState: SkillSwapStateData = {
    ...state,
    bookings: nextBookings,
    transactions: nextTransactions,
  };

  const mentorBalance = calculateMemberBalance(nextTransactions, booking.mentorId);

  return {
    ok: true,
    data: {
      bookingId: booking.id,
      skillTitle: booking.skillTitle,
      creditsEarned: booking.creditCost,
      mentorBalance,
    },
    nextState,
  };
}
