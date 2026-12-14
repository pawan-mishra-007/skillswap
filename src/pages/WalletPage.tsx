import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Coins,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import {
  getMemberTransactions,
  getWalletSummary,
} from '../services/walletService';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import type { TransactionType } from '../types';
import { cn } from '../utils/cn';
import { formatDateTime } from '../utils/dateUtils';

type TxFilter = 'ALL' | TransactionType;

export function WalletPage() {
  const data = useSkillSwapStore((s) => s.data);
  const [filterType, setFilterType] = useState<TxFilter>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const member =
    data.members.find((m) => m.id === data.activeMemberId) ?? data.members[0];

  const summary = getWalletSummary(data.transactions, member.id);
  const allTransactions = useMemo(
    () => getMemberTransactions(data.transactions, member.id),
    [data.transactions, member.id],
  );

  const filteredTransactions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allTransactions.filter((tx) => {
      const matchesType = filterType === 'ALL' || tx.type === filterType;
      const matchesSearch =
        !q ||
        tx.id.toLowerCase().includes(q) ||
        tx.bookingId.toLowerCase().includes(q) ||
        tx.description.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [allTransactions, filterType, searchTerm]);

  const recentTransactions = allTransactions.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Wallet Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-[#F5C542] bg-[#FFD45C]">
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#24213D]">
                Current Credit Balance
              </p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#7047EB]">
                <Coins className="h-4 w-4" />
              </div>
            </div>
            <p className="font-heading mt-2 text-3xl font-extrabold text-[#24213D]">
              {summary.currentBalance}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#24213D]/80">
              Ledger-verified for {member.name}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="pt-5">
            <p className="text-xs font-semibold text-[#524E6E]">Starting Credits</p>
            <p className="font-heading mt-2 text-3xl font-extrabold text-[#7047EB]">
              {summary.startingCredits}
            </p>
            <p className="mt-1 text-xs text-[#524E6E]">Initial member grant</p>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#524E6E]">
                Total Credits Earned
              </p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#35B8F4] text-[#24213D]">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
            <p className="font-heading mt-2 text-3xl font-extrabold text-[#0B6794]">
              +{summary.totalEarned}
            </p>
            <p className="mt-1 text-xs text-[#524E6E]">From completed mentor sessions</p>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#524E6E]">
                Total Credits Spent
              </p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF647C] text-white">
                <ArrowDownRight className="h-4 w-4" />
              </div>
            </div>
            <p className="font-heading mt-2 text-3xl font-extrabold text-[#B82843]">
              -{summary.totalSpent}
            </p>
            <p className="mt-1 text-xs text-[#524E6E]">
              Refunded back: +{summary.totalRefunded} cr
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Accounting Integrity Callout */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#E5DFFB] bg-white px-5 py-3.5 text-xs text-[#524E6E] shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E6F7FF] text-[#0B6794]">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span>
            <strong className="text-[#24213D]">Ledger Equation:</strong> Current Balance (
            {summary.currentBalance}) = Starting Credits ({summary.startingCredits}) +
            Earnings (+{summary.totalEarned}) + Refunds (+{summary.totalRefunded}) −
            Bookings (-{summary.totalSpent})
          </span>
        </div>
        <Badge variant="indigo">Member ID: {member.id}</Badge>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="border-b border-[#F1EDFF]">
          <h2 className="font-heading text-base font-bold text-[#24213D]">
            Recent Transactions
          </h2>
          <p className="text-xs text-[#524E6E]">
            Latest credit movements on {member.name}&apos;s account
          </p>
        </CardHeader>
        <CardContent className="pt-4">
          {recentTransactions.length === 0 ? (
            <p className="py-4 text-sm text-[#524E6E]">No transactions recorded yet.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] p-3.5 transition-colors hover:border-[#7047EB]/35"
                >
                  <div className="flex items-center justify-between">
                    <Badge
                      variant={
                        tx.type === 'EARNING'
                          ? 'blue'
                          : tx.type === 'REFUND'
                            ? 'indigo'
                            : 'coral'
                      }
                    >
                      {tx.type}
                    </Badge>
                    <span
                      className={cn(
                        'font-heading text-sm font-extrabold',
                        tx.amount >= 0 ? 'text-[#0B6794]' : 'text-[#B82843]',
                      )}
                    >
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} cr
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs font-semibold text-[#24213D]">
                    {tx.description}
                  </p>
                  <p className="mt-1 text-[11px] text-[#524E6E]">
                    {formatDateTime(tx.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Complete Transaction Ledger */}
      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#F1EDFF] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading flex items-center gap-2 text-base font-bold text-[#24213D]">
              <ReceiptText className="h-4 w-4 text-[#7047EB]" />
              Complete Transaction Ledger
            </h2>
            <p className="text-xs text-[#524E6E]">
              Immutable credit audit log ({filteredTransactions.length} entries)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by ID or description..."
              aria-label="Filter transactions"
              className="h-9 rounded-[10px] border border-[#DDD6FA] bg-[#FAF9FF] px-3 text-xs text-[#24213D] placeholder:text-[#524E6E]/70 focus:border-[#7047EB] focus:bg-white focus:outline-none"
            />

            <div className="flex rounded-[10px] border border-[#E5DFFB] bg-[#F1EDFF] p-0.5 text-xs">
              {(['ALL', 'BOOKING', 'REFUND', 'EARNING'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFilterType(type)}
                  className={cn(
                    'rounded-[8px] px-2.5 py-1 font-semibold transition-colors',
                    filterType === type
                      ? 'bg-[#7047EB] text-white shadow-xs'
                      : 'text-[#524E6E] hover:text-[#24213D]',
                  )}
                >
                  {type === 'ALL' ? 'All' : type}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-0 pt-0">
          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F1EDFF] text-[#7047EB]">
                <RotateCcw className="h-5 w-5" />
              </div>
              <p className="font-heading mt-2.5 text-sm font-bold text-[#24213D]">
                No matching ledger entries
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#F1EDFF] bg-[#FAF9FF] text-xs font-bold text-[#524E6E]">
                  <tr>
                    <th className="px-5 py-3">Transaction ID</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Booking ID</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EDFF]">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#FAF9FF]">
                      <td className="px-5 py-3.5 font-mono text-xs text-[#524E6E]">
                        {tx.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            tx.type === 'EARNING'
                              ? 'blue'
                              : tx.type === 'REFUND'
                                ? 'indigo'
                                : 'coral'
                          }
                        >
                          {tx.type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-[#24213D]">
                        {tx.description}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#524E6E]">
                        {tx.bookingId}
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap text-[#524E6E]">
                        {formatDateTime(tx.createdAt)}
                      </td>
                      <td
                        className={cn(
                          'px-5 py-3.5 text-right font-extrabold whitespace-nowrap',
                          tx.amount > 0
                            ? 'text-[#0B6794]'
                            : tx.amount < 0
                              ? 'text-[#B82843]'
                              : 'text-[#524E6E]',
                        )}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
