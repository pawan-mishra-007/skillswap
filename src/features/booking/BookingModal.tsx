import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Star,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import type { BookingConfirmation } from '../../services/bookingService';
import {
  getOfferAvailableSlots,
  getOfferAverageRating,
} from '../../services/offerService';
import { calculateMemberBalance } from '../../services/walletService';
import { useSkillSwapStore } from '../../store/useSkillSwapStore';
import type { Offer } from '../../types';
import { cn } from '../../utils/cn';
import { formatDateTime, formatRelativeTime } from '../../utils/dateUtils';

interface BookingModalProps {
  offer: Offer;
  onClose: () => void;
}

export function BookingModal({ offer, onClose }: BookingModalProps) {
  const data = useSkillSwapStore((s) => s.data);
  const bookSessionAction = useSkillSwapStore((s) => s.bookSessionAction);
  const setCurrentPage = useSkillSwapStore((s) => s.setCurrentPage);

  const availableSlots = getOfferAvailableSlots(offer.id, data.slots, data.bookings);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    () => availableSlots[0]?.id ?? '',
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mentor = data.members.find((m) => m.id === offer.mentorId);
  const activeBalance = calculateMemberBalance(data.transactions, data.activeMemberId);
  const isOwnOffer = offer.mentorId === data.activeMemberId;
  const avgRating = getOfferAverageRating(offer);

  const handleConfirmBooking = () => {
    if (isSubmitting) return;
    if (!selectedSlotId) {
      setErrorMsg('Please select an available time slot first.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const result = bookSessionAction({
      learnerId: data.activeMemberId,
      offerId: offer.id,
      slotId: selectedSlotId,
    });

    if (!result.ok || !result.data) {
      setErrorMsg(result.error ?? 'Unable to complete booking.');
      setIsSubmitting(false);
      return;
    }

    setConfirmation(result.data);
    setIsSubmitting(false);
  };

  return (
    <Dialog
      open={Boolean(offer)}
      onClose={onClose}
      title={confirmation ? 'Booking Confirmed' : offer.title}
      description={
        confirmation
          ? 'Your session has been scheduled and credits have been deducted.'
          : `${offer.category} • ${offer.level} • ${offer.duration} minutes`
      }
      maxWidthClass="max-w-xl"
    >
      {confirmation ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-[14px] border border-[#B4E6FD] bg-[#E6F7FF] p-4">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#0B6794]" />
            <div>
              <p className="font-heading text-sm font-bold text-[#24213D]">
                Session successfully booked!
              </p>
              <p className="mt-0.5 text-xs text-[#0B6794]">
                Your slot is reserved. You can manage or cancel this booking anytime from My
                Sessions.
              </p>
            </div>
          </div>

          <dl className="divide-y divide-[#F1EDFF] rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] px-4 text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#524E6E]">Booking ID</dt>
              <dd className="font-mono text-xs font-bold text-[#24213D]">
                {confirmation.bookingId}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#524E6E]">Skill</dt>
              <dd className="font-bold text-[#24213D]">{confirmation.skillTitle}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#524E6E]">Mentor</dt>
              <dd className="font-semibold text-[#24213D]">{confirmation.mentorName}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#524E6E]">Scheduled Date &amp; Time</dt>
              <dd className="font-semibold text-[#24213D]">
                {formatDateTime(confirmation.startTime)} ({confirmation.duration}m)
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#524E6E]">Credits Deducted</dt>
              <dd className="font-bold text-[#B82843]">
                -{confirmation.creditsDeducted} credits
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#524E6E]">Remaining Wallet Balance</dt>
              <dd className="rounded-lg bg-[#FFD45C] px-2.5 py-0.5 font-extrabold text-[#24213D]">
                {confirmation.remainingBalance} credits
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap justify-end gap-2.5">
            <Button
              variant="outline"
              onClick={() => {
                onClose();
                setCurrentPage('sessions');
              }}
            >
              Go to My Sessions
            </Button>
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Mentor info & description */}
          <div className="rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar
                  initials={mentor?.avatar ?? 'M'}
                  colorClass={mentor?.avatarColor}
                  size="md"
                />
                <div>
                  <p className="font-heading text-sm font-bold text-[#24213D]">
                    {mentor?.name ?? 'Mentor'}
                  </p>
                  <p className="text-xs font-medium text-[#524E6E]">{mentor?.roleTitle}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-1 rounded-[10px] border border-[#F5C542] bg-[#FFD45C] px-2.5 py-1 text-sm font-extrabold text-[#24213D]">
                  <Coins className="h-4 w-4" />
                  {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                </div>
                <div className="mt-1 flex items-center justify-end gap-1 text-xs font-semibold text-[#524E6E]">
                  <Star className="h-3.5 w-3.5 fill-[#FFD45C] text-[#E5A800]" />
                  {offer.ratingCount > 0
                    ? `${avgRating} (${offer.ratingCount})`
                    : 'New offer'}
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#524E6E]">
              {offer.description}
            </p>
          </div>

          {/* Slot selection */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="font-heading text-sm font-bold text-[#24213D]">
                Select an Available Time Slot
              </h3>
              <span className="text-xs text-[#524E6E]">
                Your balance:{' '}
                <strong className="text-[#7047EB]">{activeBalance} cr</strong>
              </span>
            </div>

            {availableSlots.length === 0 ? (
              <div className="rounded-[14px] border border-[#FFCCD6] bg-[#FFEFF2] p-4 text-center text-sm font-medium text-[#B82843]">
                All time slots for this offer are currently booked.
              </div>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {availableSlots.map((slot) => {
                  const isSelected = slot.id === selectedSlotId;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        setSelectedSlotId(slot.id);
                        setErrorMsg(null);
                      }}
                      className={cn(
                        'flex flex-col items-start rounded-[14px] border p-3 text-left transition-all',
                        isSelected
                          ? 'border-[#7047EB] bg-[#F1EDFF] ring-2 ring-[#7047EB]/20'
                          : 'border-[#E5DFFB] bg-white hover:border-[#7047EB]/45',
                      )}
                    >
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#24213D]">
                        <Calendar className="h-3.5 w-3.5 text-[#7047EB]" />
                        {formatDateTime(slot.startTime)}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#524E6E]">
                        <Clock className="h-3 w-3 text-[#35B8F4]" />
                        {slot.duration} min • {formatRelativeTime(slot.startTime)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isOwnOffer && (
            <div className="flex items-start gap-2.5 rounded-[14px] border border-[#FFE18A] bg-[#FFF6D6] p-3.5 text-xs font-medium text-[#7A5400]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                You cannot book your own skill offer. Switch members in the header to test
                booking this session as another student.
              </span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[14px] border border-[#FFCCD6] bg-[#FFEFF2] p-3.5 text-xs font-semibold text-[#B82843]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF647C]" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1EDFF] pt-4">
            <Badge variant="blue">Refundable 100% if cancelled &ge;2h prior</Badge>
            <div className="flex gap-2.5">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                disabled={isOwnOffer || availableSlots.length === 0 || isSubmitting}
                onClick={handleConfirmBooking}
              >
                {isSubmitting ? 'Booking...' : `Confirm (${offer.creditCost} Credits)`}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}
