import { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  Star,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { calculateRefundAmount } from '../services/cancellationService';
import { getOfferAverageRating } from '../services/offerService';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import type { Booking, BookingStatus } from '../types';
import { cn } from '../utils/cn';
import { formatDateTime, formatRelativeTime } from '../utils/dateUtils';

type StatusTab = 'ALL' | BookingStatus;

export function SessionsPage() {
  const data = useSkillSwapStore((s) => s.data);
  const cancelBookingAction = useSkillSwapStore((s) => s.cancelBookingAction);
  const rateBookingAction = useSkillSwapStore((s) => s.rateBookingAction);
  const setCurrentPage = useSkillSwapStore((s) => s.setCurrentPage);

  const [activeTab, setActiveTab] = useState<StatusTab>('ALL');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'LEARNER' | 'MENTOR'>('ALL');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});

  const memberId = data.activeMemberId;

  const memberNameById = useMemo(
    () => new Map(data.members.map((m) => [m.id, m.name])),
    [data.members],
  );
  const offerById = useMemo(
    () => new Map(data.offers.map((o) => [o.id, o])),
    [data.offers],
  );

  const myBookings = useMemo(() => {
    return data.bookings
      .filter((b) => {
        if (roleFilter === 'LEARNER') return b.learnerId === memberId;
        if (roleFilter === 'MENTOR') return b.mentorId === memberId;
        return b.learnerId === memberId || b.mentorId === memberId;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.bookings, memberId, roleFilter]);

  const counts = useMemo(() => {
    return {
      ALL: myBookings.length,
      BOOKED: myBookings.filter((b) => b.status === 'BOOKED').length,
      COMPLETED: myBookings.filter((b) => b.status === 'COMPLETED').length,
      CANCELLED: myBookings.filter((b) => b.status === 'CANCELLED').length,
    };
  }, [myBookings]);

  const visibleBookings = useMemo(() => {
    if (activeTab === 'ALL') return myBookings;
    return myBookings.filter((b) => b.status === activeTab);
  }, [myBookings, activeTab]);

  const refundPreview = cancelTarget
    ? calculateRefundAmount(cancelTarget.creditCost, cancelTarget.startTime)
    : null;

  return (
    <div className="space-y-6">
      {/* Filters Header */}
      <Card>
        <CardContent className="flex flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5 rounded-[12px] bg-[#F1EDFF] p-1">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'BOOKED', label: 'Upcoming' },
                { id: 'COMPLETED', label: 'Completed' },
                { id: 'CANCELLED', label: 'Cancelled' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-bold transition-colors',
                  activeTab === tab.id
                    ? 'bg-[#7047EB] text-white shadow-xs'
                    : 'text-[#524E6E] hover:text-[#24213D]',
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px]',
                    activeTab === tab.id
                      ? 'bg-[#FFD45C] text-[#24213D]'
                      : 'bg-white text-[#524E6E]',
                  )}
                >
                  {counts[tab.id]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="role-filter" className="text-xs font-semibold text-[#524E6E]">
              View:
            </label>
            <select
              id="role-filter"
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as 'ALL' | 'LEARNER' | 'MENTOR')
              }
              className="h-9 rounded-[10px] border border-[#DDD6FA] bg-[#FAF9FF] px-3 text-xs font-semibold text-[#24213D] focus:border-[#7047EB] focus:outline-none"
            >
              <option value="ALL">All Sessions</option>
              <option value="LEARNER">As Learner</option>
              <option value="MENTOR">As Mentor</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Sessions List */}
      {visibleBookings.length === 0 ? (
        <Card>
          <CardContent className="py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1EDFF] text-[#7047EB]">
              <CalendarClock className="h-6 w-6" />
            </div>
            <h3 className="font-heading mt-3 text-base font-bold text-[#24213D]">
              No sessions in this view
            </h3>
            <p className="mt-1 text-sm text-[#524E6E]">
              Book a skill session in the Marketplace or switch tabs to see other sessions.
            </p>
            <Button className="mt-4" onClick={() => setCurrentPage('marketplace')}>
              Explore Marketplace
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((booking) => {
            const isLearner = booking.learnerId === memberId;
            const mentorName = memberNameById.get(booking.mentorId) ?? 'Mentor';
            const learnerName = memberNameById.get(booking.learnerId) ?? 'Learner';
            const offer = offerById.get(booking.offerId);
            const offerAvg = offer ? getOfferAverageRating(offer) : 0;
            const selectedStars = draftRatings[booking.id] ?? 5;

            return (
              <Card key={booking.id} className="overflow-hidden hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#524E6E]">
                          {booking.id}
                        </span>
                        <Badge
                          variant={
                            booking.status === 'BOOKED'
                              ? 'yellow'
                              : booking.status === 'COMPLETED'
                                ? 'blue'
                                : 'coral'
                          }
                        >
                          {booking.status === 'BOOKED' && <Clock className="h-3 w-3" />}
                          {booking.status === 'COMPLETED' && (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {booking.status === 'CANCELLED' && (
                            <XCircle className="h-3 w-3" />
                          )}
                          {booking.status}
                        </Badge>
                        <Badge variant={isLearner ? 'indigo' : 'neutral'}>
                          {isLearner ? 'Learning' : 'Teaching'}
                        </Badge>
                      </div>

                      <h3 className="font-heading text-base font-bold text-[#24213D]">
                        {booking.skillTitle}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#524E6E]">
                        <span>
                          <strong className="text-[#24213D]">Mentor:</strong> {mentorName}
                        </span>
                        <span>
                          <strong className="text-[#24213D]">Learner:</strong> {learnerName}
                        </span>
                        <span>
                          <strong className="text-[#24213D]">Scheduled:</strong>{' '}
                          {formatDateTime(booking.startTime)}
                        </span>
                        <span>
                          <strong className="text-[#24213D]">Duration:</strong>{' '}
                          {booking.duration} min
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFD45C] px-2 py-0.5 font-bold text-[#24213D]">
                          <Coins className="h-3.5 w-3.5" />
                          {booking.creditCost} credits
                        </span>
                      </div>

                      {booking.status === 'BOOKED' && (
                        <p className="text-xs font-semibold text-[#7047EB]">
                          {formatRelativeTime(booking.startTime)}
                        </p>
                      )}
                    </div>

                    {/* Actions Column */}
                    <div className="flex flex-col items-start gap-2.5 lg:items-end">
                      {booking.status === 'BOOKED' && isLearner && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setCancelTarget(booking)}
                        >
                          Cancel Session
                        </Button>
                      )}

                      {booking.status === 'BOOKED' && !isLearner && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage('mentor-desk')}
                        >
                          Manage in Mentor Desk
                        </Button>
                      )}

                      {booking.status === 'COMPLETED' && isLearner && (
                        <div className="rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] p-3">
                          {booking.rating !== null ? (
                            <div className="space-y-1 text-xs">
                              <div className="flex items-center gap-1.5 font-bold text-[#24213D]">
                                <span>Your Rating:</span>
                                <span className="inline-flex items-center gap-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={cn(
                                        'h-3.5 w-3.5',
                                        i < booking.rating!
                                          ? 'fill-[#FFD45C] text-[#E5A800]'
                                          : 'text-[#DDD6FA]',
                                      )}
                                    />
                                  ))}
                                </span>
                                <span>({booking.rating}/5)</span>
                              </div>
                              {offer && (
                                <p className="text-[11px] text-[#524E6E]">
                                  Offer average: ★ {offerAvg} ({offer.ratingCount} review
                                  {offer.ratingCount === 1 ? '' : 's'})
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-xs font-bold text-[#24213D]">
                                Rate Mentor:
                              </span>
                              <div
                                className="flex items-center gap-1"
                                role="group"
                                aria-label="Select star rating"
                              >
                                {[1, 2, 3, 4, 5].map((starValue) => (
                                  <button
                                    key={starValue}
                                    type="button"
                                    onClick={() =>
                                      setDraftRatings((prev) => ({
                                        ...prev,
                                        [booking.id]: starValue,
                                      }))
                                    }
                                    aria-label={`Rate ${starValue} out of 5 stars`}
                                    className="p-0.5 transition-transform hover:scale-110"
                                  >
                                    <Star
                                      className={cn(
                                        'h-5 w-5',
                                        starValue <= selectedStars
                                          ? 'fill-[#FFD45C] text-[#E5A800]'
                                          : 'text-[#DDD6FA]',
                                      )}
                                    />
                                  </button>
                                ))}
                              </div>
                              <Button
                                size="sm"
                                onClick={() =>
                                  rateBookingAction(booking.id, selectedStars)
                                }
                              >
                                Submit Rating
                              </Button>
                            </div>
                          )}
                        </div>
                      )}

                      {booking.status === 'COMPLETED' && !isLearner && (
                        <div className="text-xs text-[#524E6E]">
                          {booking.rating !== null ? (
                            <span className="inline-flex items-center gap-1 font-bold text-[#7A5400]">
                              <Star className="h-3.5 w-3.5 fill-[#FFD45C] text-[#E5A800]" />
                              Learner rated {booking.rating}/5
                            </span>
                          ) : (
                            <span>Awaiting learner rating</span>
                          )}
                        </div>
                      )}

                      {booking.status === 'CANCELLED' && (
                        <span className="text-xs text-[#524E6E]">
                          Cancelled{' '}
                          {booking.cancelledAt
                            ? formatDateTime(booking.cancelledAt)
                            : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            cancelBookingAction(cancelTarget.id);
          }
        }}
        title="Cancel Booked Session?"
        message={
          cancelTarget && refundPreview
            ? `Cancelling "${cancelTarget.skillTitle}" now (${
                refundPreview.isFullRefund
                  ? 'at least 2 hours before start'
                  : 'less than 2 hours before start'
              }) will refund ${refundPreview.refundAmount} of ${
                cancelTarget.creditCost
              } credits (${
                refundPreview.isFullRefund ? '100% full refund' : '50% rounded down'
              }) and release the time slot back to the marketplace.`
            : ''
        }
        confirmLabel={
          refundPreview
            ? `Cancel & Refund ${refundPreview.refundAmount} Cr`
            : 'Confirm Cancellation'
        }
        variant="danger"
      />
    </div>
  );
}
