import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { getOfferAvailableSlots, getOfferAverageRating } from '../services/offerService';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  SESSION_DURATIONS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  type SessionDuration,
  type SkillCategory,
  type SkillLevel,
} from '../types';
import { getCategoryBadgeVariant } from '../utils/categoryTheme';
import { cn } from '../utils/cn';
import {
  formatDateTime,
  formatRelativeTime,
  toLocalDateTimeInputValue,
} from '../utils/dateUtils';

export function MentorDeskPage() {
  const data = useSkillSwapStore((s) => s.data);
  const createOfferAction = useSkillSwapStore((s) => s.createOfferAction);
  const completeBookingAction = useSkillSwapStore((s) => s.completeBookingAction);
  const addSlotsToOfferAction = useSkillSwapStore((s) => s.addSlotsToOfferAction);
  const setCurrentPage = useSkillSwapStore((s) => s.setCurrentPage);

  // Live clock tick every 15s so sessions crossing startTime update automatically
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  // Create Offer Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Web Development');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotInput, setSlotInput] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 3 * 60 * 60 * 1000)),
  );
  const [slotStartTimes, setSlotStartTimes] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [completionError, setCompletionError] = useState<string | null>(null);

  // Quick Add Slot for existing offer
  const [addingSlotForOfferId, setAddingSlotForOfferId] = useState<string | null>(null);
  const [extraSlotInput, setExtraSlotInput] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
  );

  const member =
    data.members.find((m) => m.id === data.activeMemberId) ?? data.members[0];

  const memberNameById = useMemo(
    () => new Map(data.members.map((m) => [m.id, m.name])),
    [data.members],
  );

  const incomingBookings = useMemo(() => {
    return data.bookings
      .filter((b) => b.mentorId === member.id)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [data.bookings, member.id]);

  const myOffers = useMemo(() => {
    return data.offers
      .filter((o) => o.mentorId === member.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.offers, member.id]);

  const handleAddSlotToDraft = (customDate?: Date) => {
    setFormError(null);
    const targetDate = customDate ?? new Date(slotInput);
    if (Number.isNaN(targetDate.getTime())) {
      setFormError('Please select a valid date and time for the slot.');
      return;
    }
    if (targetDate.getTime() <= Date.now()) {
      setFormError('Time slots must be scheduled in the future.');
      return;
    }
    const iso = targetDate.toISOString();
    if (slotStartTimes.includes(iso)) {
      setFormError('This time slot is already in your list.');
      return;
    }
    setSlotStartTimes((prev) =>
      [...prev, iso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime()),
    );
  };

  const handleRemoveDraftSlot = (iso: string) => {
    setSlotStartTimes((prev) => prev.filter((item) => item !== iso));
  };

  const handleCreateOffer = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const result = createOfferAction({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotStartTimes,
    });

    if (!result.ok || !result.data) {
      setFormError(result.error ?? 'Unable to create skill offer.');
      return;
    }

    setFormSuccess(
      `Published "${result.data.offer.title}" with ${result.data.slots.length} open slot(s)!`,
    );
    setTitle('');
    setDescription('');
    setSlotStartTimes([]);
  };

  const handleCompleteBooking = (bookingId: string) => {
    setCompletionError(null);
    const res = completeBookingAction(bookingId);
    if (!res.ok) {
      setCompletionError(res.error ?? 'Unable to complete session.');
    }
  };

  const handleAddExtraSlot = (offerId: string) => {
    const parsed = new Date(extraSlotInput);
    if (Number.isNaN(parsed.getTime())) return;
    const res = addSlotsToOfferAction(offerId, [parsed.toISOString()]);
    if (res.ok) {
      setAddingSlotForOfferId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-12">
        {/* A. Create Skill Offer Form */}
        <Card className="xl:col-span-5">
          <CardHeader className="border-b border-[#F1EDFF]">
            <h2 className="font-heading text-base font-bold text-[#24213D]">
              Create New Skill Offer
            </h2>
            <p className="text-xs text-[#524E6E]">
              Publishing as <strong className="text-[#7047EB]">{member.name}</strong> — goes
              live immediately in the Marketplace.
            </p>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleCreateOffer} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="offer-title"
                  className="mb-1 block text-xs font-bold text-[#24213D]"
                >
                  Skill Title *
                </label>
                <input
                  id="offer-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., FastAPI REST Endpoints & Pydantic"
                  className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-3 text-sm text-[#24213D] placeholder:text-[#524E6E]/70 focus:border-[#7047EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="offer-desc"
                  className="mb-1 block text-xs font-bold text-[#24213D]"
                >
                  Description *
                </label>
                <textarea
                  id="offer-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what learners will build or practice during this 1-on-1 session..."
                  className="w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-3 py-2 text-sm text-[#24213D] placeholder:text-[#524E6E]/70 focus:border-[#7047EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-category"
                    className="mb-1 block text-xs font-bold text-[#24213D]"
                  >
                    Category *
                  </label>
                  <select
                    id="offer-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SkillCategory)}
                    className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-2.5 text-sm font-medium text-[#24213D] focus:border-[#7047EB] focus:bg-white focus:outline-none"
                  >
                    {SKILL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-level"
                    className="mb-1 block text-xs font-bold text-[#24213D]"
                  >
                    Skill Level *
                  </label>
                  <select
                    id="offer-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as SkillLevel)}
                    className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-2.5 text-sm font-medium text-[#24213D] focus:border-[#7047EB] focus:bg-white focus:outline-none"
                  >
                    {SKILL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-duration"
                    className="mb-1 block text-xs font-bold text-[#24213D]"
                  >
                    Duration *
                  </label>
                  <select
                    id="offer-duration"
                    value={duration}
                    onChange={(e) =>
                      setDuration(Number(e.target.value) as SessionDuration)
                    }
                    className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-2.5 text-sm font-medium text-[#24213D] focus:border-[#7047EB] focus:bg-white focus:outline-none"
                  >
                    {SESSION_DURATIONS.map((dur) => (
                      <option key={dur} value={dur}>
                        {dur} minutes
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-cost"
                    className="mb-1 block text-xs font-bold text-[#24213D]"
                  >
                    Credit Cost (1–5) *
                  </label>
                  <input
                    id="offer-cost"
                    type="number"
                    min={1}
                    max={5}
                    step={1}
                    value={creditCost}
                    onChange={(e) => setCreditCost(Number(e.target.value))}
                    className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-3 text-sm font-semibold text-[#24213D] focus:border-[#7047EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Future Time Slots */}
              <div className="space-y-3 rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] p-3.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="slot-datetime"
                    className="text-xs font-bold text-[#24213D]"
                  >
                    Available Future Time Slots *
                  </label>
                  <span className="rounded-full bg-[#F1EDFF] px-2 py-0.5 text-[11px] font-bold text-[#7047EB]">
                    {slotStartTimes.length} added
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    id="slot-datetime"
                    type="datetime-local"
                    value={slotInput}
                    onChange={(e) => setSlotInput(e.target.value)}
                    className="h-9 min-w-0 flex-1 rounded-[10px] border border-[#DDD6FA] bg-white px-2.5 text-xs text-[#24213D] focus:border-[#7047EB] focus:outline-none"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => handleAddSlotToDraft()}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </Button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleAddSlotToDraft(new Date(Date.now() + 2 * 60_000))
                    }
                    className="rounded-lg border border-[#DDD6FA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#524E6E] hover:border-[#7047EB] hover:text-[#7047EB]"
                  >
                    +2 min
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleAddSlotToDraft(new Date(Date.now() + 3 * 3_600_000))
                    }
                    className="rounded-lg border border-[#DDD6FA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#524E6E] hover:border-[#7047EB] hover:text-[#7047EB]"
                  >
                    +3 hours
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleAddSlotToDraft(new Date(Date.now() + 24 * 3_600_000))
                    }
                    className="rounded-lg border border-[#DDD6FA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#524E6E] hover:border-[#7047EB] hover:text-[#7047EB]"
                  >
                    +1 day
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleAddSlotToDraft(new Date(Date.now() + 48 * 3_600_000))
                    }
                    className="rounded-lg border border-[#DDD6FA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#524E6E] hover:border-[#7047EB] hover:text-[#7047EB]"
                  >
                    +2 days
                  </button>
                </div>

                {slotStartTimes.length > 0 && (
                  <ul className="space-y-1.5">
                    {slotStartTimes.map((iso) => (
                      <li
                        key={iso}
                        className="flex items-center justify-between rounded-[10px] border border-[#E5DFFB] bg-white px-3 py-1.5 text-xs"
                      >
                        <span className="font-semibold text-[#24213D]">
                          {formatDateTime(iso)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDraftSlot(iso)}
                          aria-label="Remove slot"
                          className="text-[#524E6E] hover:text-[#FF647C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[12px] border border-[#FFCCD6] bg-[#FFEFF2] p-3 text-xs font-semibold text-[#B82843]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF647C]" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[#B4E6FD] bg-[#E6F7FF] p-3 text-xs font-semibold text-[#0B6794]">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {formSuccess}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage('marketplace')}
                    className="font-bold underline"
                  >
                    View
                  </button>
                </div>
              )}

              <Button type="submit" className="w-full">
                Publish Skill Offer
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* B & C. Manage Incoming Bookings & Complete Sessions */}
        <div className="space-y-6 xl:col-span-7">
          <Card>
            <CardHeader className="border-b border-[#F1EDFF]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-heading text-base font-bold text-[#24213D]">
                    Incoming Bookings ({incomingBookings.length})
                  </h2>
                  <p className="text-xs text-[#524E6E]">
                    Sorted by scheduled start time. Complete a session after it begins to
                    earn credits.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {completionError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-[12px] border border-[#FFCCD6] bg-[#FFEFF2] p-3 text-xs font-semibold text-[#B82843]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF647C]" />
                  <span>{completionError}</span>
                </div>
              )}

              {incomingBookings.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-[#DDD6FA] bg-[#FAF9FF] py-10 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F1EDFF] text-[#7047EB]">
                    <Clock className="h-6 w-6" />
                  </div>
                  <p className="font-heading mt-2.5 text-sm font-bold text-[#24213D]">
                    No incoming bookings yet
                  </p>
                  <p className="mt-1 text-xs text-[#524E6E]">
                    When learners book your skill offers, their sessions will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {incomingBookings.map((booking) => {
                    const learnerName =
                      memberNameById.get(booking.learnerId) ?? 'Learner';
                    const startMs = new Date(booking.startTime).getTime();
                    const canCompleteNow =
                      booking.status === 'BOOKED' && nowMs >= startMs;

                    return (
                      <div
                        key={booking.id}
                        className="flex flex-col gap-3 rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-[#524E6E]">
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
                              {booking.status}
                            </Badge>
                          </div>
                          <h3 className="font-heading text-sm font-bold text-[#24213D]">
                            {booking.skillTitle}
                          </h3>
                          <p className="text-xs text-[#524E6E]">
                            <strong className="text-[#24213D]">Learner:</strong>{' '}
                            {learnerName} • {formatDateTime(booking.startTime)} (
                            {booking.duration}m)
                          </p>
                          {booking.status === 'BOOKED' && (
                            <p
                              className={cn(
                                'text-[11px] font-semibold',
                                canCompleteNow ? 'text-[#0B6794]' : 'text-[#7047EB]',
                              )}
                            >
                              {canCompleteNow
                                ? 'Session start time reached — ready to complete'
                                : formatRelativeTime(booking.startTime, nowMs)}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 rounded-[10px] border border-[#F5C542] bg-[#FFD45C] px-2.5 py-1 text-xs font-extrabold text-[#24213D]">
                            <Coins className="h-3.5 w-3.5" />
                            +{booking.creditCost} cr
                          </span>

                          {booking.status === 'BOOKED' && (
                            <Button
                              size="sm"
                              variant={canCompleteNow ? 'success' : 'outline'}
                              onClick={() => handleCompleteBooking(booking.id)}
                            >
                              Complete Session
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Published Offers */}
          <Card>
            <CardHeader className="border-b border-[#F1EDFF]">
              <h2 className="font-heading text-base font-bold text-[#24213D]">
                My Published Skill Offers ({myOffers.length})
              </h2>
              <p className="text-xs text-[#524E6E]">
                Manage availability and review ratings on your active listings
              </p>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              {myOffers.map((offer) => {
                const openSlots = getOfferAvailableSlots(
                  offer.id,
                  data.slots,
                  data.bookings,
                  nowMs,
                );
                const avg = getOfferAverageRating(offer);
                const isAdding = addingSlotForOfferId === offer.id;

                return (
                  <div
                    key={offer.id}
                    className="space-y-3 rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="font-heading text-sm font-bold text-[#24213D]">
                            {offer.title}
                          </h3>
                          <Badge variant={getCategoryBadgeVariant(offer.category)}>
                            {offer.category}
                          </Badge>
                          <Badge variant="neutral">{offer.level}</Badge>
                          {openSlots.length === 0 && (
                            <Badge variant="coral">FULLY BOOKED</Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#524E6E]">
                          {offer.duration} min • {offer.creditCost} credits •{' '}
                          <strong className="text-[#0B6794]">
                            {openSlots.length} open slot{openSlots.length === 1 ? '' : 's'}
                          </strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-xs font-bold text-[#24213D]">
                          <Star className="h-3.5 w-3.5 fill-[#FFD45C] text-[#E5A800]" />
                          {offer.ratingCount > 0
                            ? `${avg} (${offer.ratingCount})`
                            : 'No ratings'}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setAddingSlotForOfferId(isAdding ? null : offer.id)
                          }
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-[#7047EB]" />
                          Add Slot
                        </Button>
                      </div>
                    </div>

                    {isAdding && (
                      <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[#DDD6FA] bg-white p-2.5">
                        <input
                          type="datetime-local"
                          value={extraSlotInput}
                          onChange={(e) => setExtraSlotInput(e.target.value)}
                          className="h-8 flex-1 rounded-lg border border-[#DDD6FA] bg-[#FAF9FF] px-2 text-xs text-[#24213D]"
                        />
                        <Button size="sm" onClick={() => handleAddExtraSlot(offer.id)}>
                          Save Slot
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
