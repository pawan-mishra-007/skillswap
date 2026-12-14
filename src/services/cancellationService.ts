import { APP_CONFIG } from '../config/submission';
import type { ServiceResult, SkillSwapStateData, Transaction } from '../types';
import { generateId } from '../utils/idUtils';
import { calculateMemberBalance, hasTransactionForBooking } from './walletService';

export interface RefundPreview {
  refundAmount: number;
  isFullRefund: boolean;
  hoursUntilStart: number;
}

export interface CancellationConfirmation {
  bookingId: string;
  skillTitle: string;
  refundAmount: number;
  isFullRefund: boolean;
  remainingBalance: number;
}

export function calculateRefundAmount(
  creditCost: number,
  startTimeIso: string,
  nowMs: number = Date.now(),
): RefundPreview {
  const startMs = new Date(startTimeIso).getTime();
  const diffMs = startMs - nowMs;
  const fullRefundThresholdMs = APP_CONFIG.cancellationFullRefundHours * 60 * 60 * 1000;
  const hoursUntilStart = diffMs / 3_600_000;

  if (diffMs >= fullRefundThresholdMs) {
    return {
      refundAmount: creditCost,
      isFullRefund: true,
      hoursUntilStart,
    };
  }

  return {
    refundAmount: Math.floor(creditCost * 0.5),
    isFullRefund: false,
    hoursUntilStart,
  };
}

export function cancelBooking(
  state: SkillSwapStateData,
  params: { bookingId: string; actorMemberId: string },
  nowMs: number = Date.now(),
): ServiceResult<CancellationConfirmation> {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }

  if (booking.learnerId !== params.actorMemberId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.' };
  }

  if (booking.status === 'COMPLETED') {
    return { ok: false, error: 'Completed sessions cannot be cancelled.' };
  }

  if (booking.status === 'CANCELLED') {
    return { ok: false, error: 'This booking has already been cancelled.' };
  }

  if (hasTransactionForBooking(state.transactions, booking.id, 'REFUND')) {
    return { ok: false, error: 'A refund has already been processed for this booking.' };
  }

  const { refundAmount, isFullRefund } = calculateRefundAmount(
    booking.creditCost,
    booking.startTime,
    nowMs,
  );
  const nowIso = new Date(nowMs).toISOString();

  const refundTransaction: Transaction = {
    id: generateId('TXN'),
    memberId: booking.learnerId,
    type: 'REFUND',
    amount: refundAmount,
    bookingId: booking.id,
    description: `${isFullRefund ? 'Full (100%)' : 'Late (50%)'} refund for "${booking.skillTitle}"`,
    createdAt: nowIso,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? { ...b, status: 'CANCELLED' as const, cancelledAt: nowIso }
      : b,
  );

  const nextSlots = state.slots.map((s) =>
    s.id === booking.slotId ? { ...s, status: 'AVAILABLE' as const } : s,
  );

  const nextTransactions = [refundTransaction, ...state.transactions];

  const nextState: SkillSwapStateData = {
    ...state,
    bookings: nextBookings,
    slots: nextSlots,
    transactions: nextTransactions,
  };

  const remainingBalance = calculateMemberBalance(nextTransactions, booking.learnerId);

  return {
    ok: true,
    data: {
      bookingId: booking.id,
      skillTitle: booking.skillTitle,
      refundAmount,
      isFullRefund,
      remainingBalance,
    },
    nextState,
  };
}
