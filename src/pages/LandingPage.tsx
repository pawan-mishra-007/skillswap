import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  Coins,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { APP_CONFIG, STUDENT_ROLL_NUMBER } from '../config/submission';
import { getOfferAvailableSlots } from '../services/offerService';
import { useSkillSwapStore } from '../store/useSkillSwapStore';

export function LandingPage() {
  const data = useSkillSwapStore((s) => s.data);
  const setCurrentPage = useSkillSwapStore((s) => s.setCurrentPage);
  const setActiveMember = useSkillSwapStore((s) => s.setActiveMember);

  const openOffersCount = data.offers.filter(
    (o) => getOfferAvailableSlots(o.id, data.slots, data.bookings).length > 0,
  ).length;

  return (
    <div className="min-h-screen bg-[#F1EDFF] text-[#24213D]">
      {/* Top Bar */}
      <header className="border-b border-[#E5DFFB] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#7047EB] text-white shadow-xs">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading text-base font-extrabold tracking-tight text-[#24213D]">
                {APP_CONFIG.name}
              </span>
              <span className="ml-2 hidden text-xs font-medium text-[#524E6E] sm:inline">
                {APP_CONFIG.tagline}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="rounded-full border border-[#DDD6FA] bg-[#F1EDFF] px-3 py-1.5 text-xs font-bold text-[#5B32D6]">
              Roll Number: {STUDENT_ROLL_NUMBER}
            </div>
            <Button size="sm" onClick={() => setCurrentPage('marketplace')}>
              Enter Marketplace
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Vibrant Purple Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 lg:px-8">
        <div className="relative overflow-hidden rounded-[18px] bg-[#7047EB] p-8 text-white shadow-lg sm:p-12">
          {/* Playful flat geometric accents */}
          <div
            className="pointer-events-none absolute -top-10 -right-10 h-44 w-44 rounded-full bg-[#35B8F4]/25"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-24 -bottom-12 h-32 w-32 rounded-full bg-[#FF647C]/30"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD45C] px-3 py-1 text-xs font-bold text-[#24213D]">
                <Sparkles className="h-3.5 w-3.5" />
                Peer Skill Exchange &amp; Time-Credit Platform
              </span>
              <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-bold text-[#24213D]">
                Roll Number: {STUDENT_ROLL_NUMBER}
              </span>
            </div>

            <h1 className="font-heading mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {APP_CONFIG.name}
            </h1>
            <p className="font-heading mt-2 text-xl font-bold text-[#FFD45C] sm:text-2xl">
              &ldquo;{APP_CONFIG.tagline}&rdquo;
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F1EDFF]">
              Exchange real-world skills with fellow students using time credits instead of
              money. Start with 10 credits, book 1-on-1 mentoring sessions, teach skills you
              love to earn credits back, and track every exchange in a verified ledger.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                variant="accent"
                onClick={() => setCurrentPage('marketplace')}
              >
                Enter Marketplace
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                className="bg-white text-[#7047EB] hover:bg-[#F1EDFF]"
                onClick={() => setCurrentPage('dashboard')}
              >
                Open Member Dashboard
              </Button>
            </div>

            {/* Live Platform Metrics Strip */}
            <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              <div className="rounded-[14px] bg-white p-4 text-[#24213D] shadow-sm">
                <p className="font-heading text-2xl font-extrabold text-[#7047EB]">
                  {data.offers.length}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#524E6E]">
                  Skill Offers Listed
                </p>
              </div>
              <div className="rounded-[14px] bg-white p-4 text-[#24213D] shadow-sm">
                <p className="font-heading text-2xl font-extrabold text-[#0B6794]">
                  {openOffersCount}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#524E6E]">
                  Offers With Open Slots
                </p>
              </div>
              <div className="rounded-[14px] bg-white p-4 text-[#24213D] shadow-sm">
                <p className="font-heading text-2xl font-extrabold text-[#24213D]">
                  {APP_CONFIG.startingCredits}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#524E6E]">
                  Starting Time Credits
                </p>
              </div>
              <div className="rounded-[14px] bg-white p-4 text-[#24213D] shadow-sm">
                <p className="font-heading text-2xl font-extrabold text-[#E03F5B]">
                  {data.members.length}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#524E6E]">
                  Active Demo Members
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How the Time-Credit System Works */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Badge variant="indigo">Simple Peer Economy</Badge>
          <h2 className="font-heading mt-2 text-2xl font-extrabold text-[#24213D]">
            How the Time-Credit Exchange Works
          </h2>
          <p className="mt-1 text-sm text-[#524E6E]">
            Fair, ledger-backed student learning rules with zero monetary transactions.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#FFD45C] text-[#24213D]">
                <Coins className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-sm font-bold text-[#24213D]">
                1. Start With 10 Credits
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#524E6E]">
                Every student begins with 10 time credits. Sessions cost 1 to 5 credits
                depending on duration and depth.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#7047EB] text-white">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-sm font-bold text-[#24213D]">
                2. Book With Safeguards
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#524E6E]">
                Credits are held on booking. Up to 3 active bookings at once, with automatic
                overlap and slot-conflict protection.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#35B8F4] text-[#24213D]">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-sm font-bold text-[#24213D]">
                3. Teach to Earn
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#524E6E]">
                Mentors earn credits only after marking a session completed past its start
                time. Learners can rate 1–5 stars.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#FF647C] text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-heading mt-4 text-sm font-bold text-[#24213D]">
                4. Transparent Refunds
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#524E6E]">
                Cancel 2+ hours before start for a 100% refund, or under 2 hours for a 50%
                refund (rounded down) and instant slot release.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Quick Demo Member Picker */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-5">
          <h2 className="font-heading flex items-center gap-2 text-xl font-extrabold text-[#24213D]">
            <Users className="h-5 w-5 text-[#7047EB]" />
            Choose a Demo Member to Explore
          </h2>
          <p className="mt-0.5 text-sm text-[#524E6E]">
            No login required — switch members anytime from the header dropdown.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.members.map((member) => (
            <Card
              key={member.id}
              className="flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md"
            >
              <CardContent className="pt-5">
                <div className="flex items-center gap-3">
                  <Avatar initials={member.avatar} colorClass={member.avatarColor} />
                  <div className="min-w-0">
                    <h3 className="font-heading truncate text-sm font-bold text-[#24213D]">
                      {member.name}
                    </h3>
                    <p className="truncate text-xs font-semibold text-[#7047EB]">
                      {member.roleTitle}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#524E6E]">
                  {member.bio}
                </p>
              </CardContent>
              <div className="border-t border-[#F1EDFF] px-5 py-3">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setActiveMember(member.id);
                    setCurrentPage('dashboard');
                  }}
                >
                  Continue as {member.name.split(' ')[0]}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
