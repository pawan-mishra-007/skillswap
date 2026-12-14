import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Coins,
  Compass,
  GraduationCap,
  PlusCircle,
  Sparkles,
  Star,
  Wallet,
} from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { getOfferAvailableSlots, getOfferAverageRating } from '../services/offerService';
import { getWalletSummary } from '../services/walletService';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import { getCategoryBadgeVariant } from '../utils/categoryTheme';
import { formatDateTime, formatRelativeTime } from '../utils/dateUtils';

export function DashboardPage() {
  const data = useSkillSwapStore((s) => s.data);
  const setCurrentPage = useSkillSwapStore((s) => s.setCurrentPage);

  const member =
    data.members.find((m) => m.id === data.activeMemberId) ?? data.members[0];
  const wallet = getWalletSummary(data.transactions, member.id);

  // Dynamic metrics
  const upcomingLearnerSessions = data.bookings
    .filter((b) => b.learnerId === member.id && b.status === 'BOOKED')
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const upcomingMentorSessions = data.bookings
    .filter((b) => b.mentorId === member.id && b.status === 'BOOKED')
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const allUpcomingCount = upcomingLearnerSessions.length + upcomingMentorSessions.length;

  const completedSessions = data.bookings
    .filter(
      (b) =>
        (b.learnerId === member.id || b.mentorId === member.id) &&
        b.status === 'COMPLETED',
    )
    .sort(
      (a, b) =>
        new Date(b.completedAt ?? b.startTime).getTime() -
        new Date(a.completedAt ?? a.startTime).getTime(),
    );

  const myOffers = data.offers.filter((o) => o.mentorId === member.id);
  const totalRatingPoints = myOffers.reduce((sum, o) => sum + o.ratingTotal, 0);
  const totalRatingCount = myOffers.reduce((sum, o) => sum + o.ratingCount, 0);
  const avgMentorRating =
    totalRatingCount > 0 ? (totalRatingPoints / totalRatingCount).toFixed(1) : null;

  // Recommended skills based on previously booked categories
  const bookedOfferIds = new Set(
    data.bookings.filter((b) => b.learnerId === member.id).map((b) => b.offerId),
  );
  const preferredCategories = new Set(
    data.offers.filter((o) => bookedOfferIds.has(o.id)).map((o) => o.category),
  );

  const recommendedOffers = data.offers
    .filter(
      (o) =>
        o.mentorId !== member.id &&
        getOfferAvailableSlots(o.id, data.slots, data.bookings).length > 0,
    )
    .sort((a, b) => {
      const aMatch = preferredCategories.has(a.category) ? 1 : 0;
      const bMatch = preferredCategories.has(b.category) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return getOfferAverageRating(b) - getOfferAverageRating(a);
    })
    .slice(0, 3);

  const recentOffers = [...data.offers]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const getMemberName = (id: string) =>
    data.members.find((m) => m.id === id)?.name ?? 'Member';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="overflow-hidden border-[#7047EB]/25">
        <div className="h-1.5 w-full bg-[#7047EB]" />
        <CardContent className="p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <Avatar
                initials={member.avatar}
                colorClass={member.avatarColor}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-xl font-extrabold text-[#24213D] sm:text-2xl">
                    Welcome back, {member.name}!
                  </h2>
                  <Badge variant="indigo">{member.roleTitle}</Badge>
                </div>
                <p className="mt-1.5 max-w-2xl text-sm text-[#524E6E]">{member.bio}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-[16px] border border-[#F5C542] bg-[#FFD45C] px-4 py-3 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#24213D]">
                <Coins className="h-5 w-5 text-[#7047EB]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#24213D]/80">
                  Available Credits
                </p>
                <p className="font-heading text-2xl font-extrabold text-[#24213D]">
                  {wallet.currentBalance}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#F1EDFF] pt-5">
            <Button onClick={() => setCurrentPage('marketplace')}>
              <Compass className="h-4 w-4" />
              Explore Skills
            </Button>
            <Button variant="secondary" onClick={() => setCurrentPage('mentor-desk')}>
              <PlusCircle className="h-4 w-4" />
              Create an Offer
            </Button>
            <Button variant="outline" onClick={() => setCurrentPage('sessions')}>
              <CalendarClock className="h-4 w-4 text-[#FF647C]" />
              View My Sessions
            </Button>
            <Button variant="outline" onClick={() => setCurrentPage('wallet')}>
              <Wallet className="h-4 w-4 text-[#35B8F4]" />
              Open Wallet
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#524E6E]">Available Credits</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFD45C] text-[#24213D]">
                <Coins className="h-4 w-4" />
              </div>
            </div>
            <p className="font-heading mt-2 text-2xl font-extrabold text-[#7047EB]">
              {wallet.currentBalance}
            </p>
            <p className="mt-1 text-xs text-[#524E6E]">
              Earned {wallet.totalEarned} • Spent {wallet.netSpent}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#524E6E]">Upcoming Sessions</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF647C] text-white">
                <CalendarClock className="h-4 w-4" />
              </div>
            </div>
            <p className="font-heading mt-2 text-2xl font-extrabold text-[#24213D]">
              {allUpcomingCount}
            </p>
            <p className="mt-1 text-xs text-[#524E6E]">
              {upcomingLearnerSessions.length} learning • {upcomingMentorSessions.length}{' '}
              teaching
            </p>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#524E6E]">Completed Sessions</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#35B8F4] text-[#24213D]">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <p className="font-heading mt-2 text-2xl font-extrabold text-[#0B6794]">
              {completedSessions.length}
            </p>
            <p className="mt-1 text-xs text-[#524E6E]">Verified peer exchanges</p>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#524E6E]">Skills Offered</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#7047EB] text-white">
                <GraduationCap className="h-4 w-4" />
              </div>
            </div>
            <p className="font-heading mt-2 text-2xl font-extrabold text-[#24213D]">
              {myOffers.length}
            </p>
            <p className="mt-1 text-xs text-[#524E6E]">Active mentor listings</p>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#524E6E]">Avg. Mentor Rating</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFD45C] text-[#24213D]">
                <Star className="h-4 w-4 fill-[#24213D]" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <p className="font-heading text-2xl font-extrabold text-[#24213D]">
                {avgMentorRating ?? '—'}
              </p>
              {avgMentorRating && (
                <Star className="h-5 w-5 fill-[#FFD45C] text-[#E5A800]" />
              )}
            </div>
            <p className="mt-1 text-xs text-[#524E6E]">
              {totalRatingCount > 0
                ? `From ${totalRatingCount} student review${totalRatingCount === 1 ? '' : 's'}`
                : 'No ratings received yet'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming & Recently Completed */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1EDFF]">
            <div>
              <h3 className="font-heading text-base font-bold text-[#24213D]">
                Upcoming Sessions
              </h3>
              <p className="text-xs text-[#524E6E]">
                Your scheduled learning and teaching commitments
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentPage('sessions')}
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            {allUpcomingCount === 0 ? (
              <div className="rounded-[14px] border border-dashed border-[#DDD6FA] bg-[#F7F5FF] p-6 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F1EDFF] text-[#7047EB]">
                  <CalendarClock className="h-6 w-6" />
                </div>
                <p className="font-heading mt-2.5 text-sm font-bold text-[#24213D]">
                  No upcoming sessions yet
                </p>
                <p className="mt-1 text-xs text-[#524E6E]">
                  Browse the Skill Marketplace to book your next peer session.
                </p>
                <Button
                  size="sm"
                  className="mt-3.5"
                  onClick={() => setCurrentPage('marketplace')}
                >
                  Browse Marketplace
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {[...upcomingLearnerSessions, ...upcomingMentorSessions]
                  .sort(
                    (a, b) =>
                      new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
                  )
                  .slice(0, 4)
                  .map((b) => {
                    const isMentor = b.mentorId === member.id;
                    return (
                      <div
                        key={b.id}
                        className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] p-3.5 transition-colors hover:border-[#7047EB]/40"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Badge variant={isMentor ? 'indigo' : 'yellow'}>
                              {isMentor ? 'Teaching' : 'Learning'}
                            </Badge>
                            <span className="truncate text-sm font-bold text-[#24213D]">
                              {b.skillTitle}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#524E6E]">
                            {isMentor
                              ? `Learner: ${getMemberName(b.learnerId)}`
                              : `Mentor: ${getMemberName(b.mentorId)}`}{' '}
                            • {formatDateTime(b.startTime)} ({b.duration}m)
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="rounded-lg bg-[#FFD45C] px-2 py-0.5 text-xs font-bold text-[#24213D]">
                            {b.creditCost} cr
                          </span>
                          <p className="mt-1 text-[11px] font-medium text-[#7047EB]">
                            {formatRelativeTime(b.startTime)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1EDFF]">
            <div>
              <h3 className="font-heading text-base font-bold text-[#24213D]">
                Recently Completed Sessions
              </h3>
              <p className="text-xs text-[#524E6E]">
                Past sessions you attended or mentored
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentPage('sessions')}
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            {completedSessions.length === 0 ? (
              <div className="rounded-[14px] border border-dashed border-[#DDD6FA] bg-[#F7F5FF] p-6 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E6F7FF] text-[#0B6794]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="font-heading mt-2.5 text-sm font-bold text-[#24213D]">
                  No completed sessions yet
                </p>
                <p className="mt-1 text-xs text-[#524E6E]">
                  Completed sessions appear here once a mentor marks them done.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedSessions.slice(0, 4).map((b) => {
                  const isMentor = b.mentorId === member.id;
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E5DFFB] bg-[#FAF9FF] p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="blue">Completed</Badge>
                          <span className="truncate text-sm font-bold text-[#24213D]">
                            {b.skillTitle}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#524E6E]">
                          {isMentor
                            ? `Taught ${getMemberName(b.learnerId)}`
                            : `Learned from ${getMemberName(b.mentorId)}`}{' '}
                          • {formatDateTime(b.startTime)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className={
                            isMentor
                              ? 'text-xs font-bold text-[#0B6794]'
                              : 'text-xs font-bold text-[#24213D]'
                          }
                        >
                          {isMentor ? `+${b.creditCost} cr` : `${b.creditCost} cr`}
                        </span>
                        {b.rating !== null && (
                          <p className="mt-0.5 flex items-center justify-end gap-0.5 text-xs font-semibold text-[#7A5400]">
                            <Star className="h-3.5 w-3.5 fill-[#FFD45C] text-[#E5A800]" />
                            {b.rating}/5
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommended Skills & Recently Added Offers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1EDFF]">
            <div>
              <h3 className="font-heading flex items-center gap-2 text-base font-bold text-[#24213D]">
                <Sparkles className="h-4 w-4 text-[#7047EB]" />
                Recommended Skills
              </h3>
              <p className="text-xs text-[#524E6E]">
                Tailored to your learning interests and open availability
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentPage('marketplace')}
            >
              Marketplace
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {recommendedOffers.map((offer) => {
              const mentor = data.members.find((m) => m.id === offer.mentorId);
              const openSlots = getOfferAvailableSlots(
                offer.id,
                data.slots,
                data.bookings,
              ).length;
              const avg = getOfferAverageRating(offer);
              return (
                <div
                  key={offer.id}
                  className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E5DFFB] bg-white p-3.5 transition-all hover:border-[#7047EB]/45 hover:bg-[#FAF9FF]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-[#24213D]">
                        {offer.title}
                      </span>
                      <Badge variant={getCategoryBadgeVariant(offer.category)}>
                        {offer.category}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#524E6E]">
                      {mentor?.name} • {offer.level} • {offer.duration}m • {openSlots}{' '}
                      slots left
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="inline-block rounded-lg bg-[#FFD45C] px-2 py-0.5 text-xs font-extrabold text-[#24213D]">
                      {offer.creditCost} cr
                    </span>
                    <span className="mt-1 block text-[11px] font-semibold text-[#524E6E]">
                      {offer.ratingCount > 0 ? `★ ${avg}` : 'New'}
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1EDFF]">
            <div>
              <h3 className="font-heading flex items-center gap-2 text-base font-bold text-[#24213D]">
                <GraduationCap className="h-4 w-4 text-[#35B8F4]" />
                Recently Added Offers
              </h3>
              <p className="text-xs text-[#524E6E]">
                Newest skills published by campus mentors
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentPage('mentor-desk')}
            >
              Offer a skill
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {recentOffers.map((offer) => {
              const mentor = data.members.find((m) => m.id === offer.mentorId);
              const openSlots = getOfferAvailableSlots(
                offer.id,
                data.slots,
                data.bookings,
              ).length;
              return (
                <div
                  key={offer.id}
                  className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E5DFFB] bg-white p-3.5 transition-all hover:border-[#35B8F4]/50 hover:bg-[#FAF9FF]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-[#24213D]">
                        {offer.title}
                      </span>
                      {openSlots === 0 && <Badge variant="coral">FULLY BOOKED</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-[#524E6E]">
                      {mentor?.name} • {offer.category} • {offer.duration} min
                    </p>
                  </div>
                  <Badge variant="yellow">{offer.creditCost} cr</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
