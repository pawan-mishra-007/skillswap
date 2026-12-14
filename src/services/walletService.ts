import { APP_CONFIG } from '../config/submission';
import type { Transaction, TransactionType, WalletSummary } from '../types';

export function calculateMemberBalance(
  transactions: readonly Transaction[],
  memberId: string,
): number {
  const ledgerSum = transactions
    .filter((tx) => tx.memberId === memberId)
    .reduce((sum, tx) => sum + tx.amount, 0);

  return APP_CONFIG.startingCredits + ledgerSum;
}

export function getWalletSummary(
  transactions: readonly Transaction[],
  memberId: string,
): WalletSummary {
  const memberTxs = transactions.filter((tx) => tx.memberId === memberId);

  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;
  let ledgerSum = 0;

  for (const tx of memberTxs) {
    ledgerSum += tx.amount;
    if (tx.type === 'EARNING') {
      totalEarned += tx.amount;
    } else if (tx.type === 'BOOKING') {
      totalSpent += Math.abs(tx.amount);
    } else if (tx.type === 'REFUND') {
      totalRefunded += tx.amount;
    }
  }

  return {
    memberId,
    startingCredits: APP_CONFIG.startingCredits,
    currentBalance: APP_CONFIG.startingCredits + ledgerSum,
    totalEarned,
    totalSpent,
    totalRefunded,
    netSpent: totalSpent - totalRefunded,
  };
}

export function getMemberTransactions(
  transactions: readonly Transaction[],
  memberId: string,
): Transaction[] {
  return transactions
    .filter((tx) => tx.memberId === memberId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function hasTransactionForBooking(
  transactions: readonly Transaction[],
  bookingId: string,
  type: TransactionType,
): boolean {
  return transactions.some((tx) => tx.bookingId === bookingId && tx.type === type);
}
