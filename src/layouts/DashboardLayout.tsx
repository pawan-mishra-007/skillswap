import { useState, type ReactNode } from 'react';
import {
  ArrowLeftRight,
  CalendarClock,
  Coins,
  Compass,
  GraduationCap,
  Home,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react';
import { APP_CONFIG, STUDENT_ROLL_NUMBER } from '../config/submission';
import { calculateMemberBalance } from '../services/walletService';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import type { AppPage } from '../types';
import { cn } from '../utils/cn';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';

interface DashboardLayoutProps {
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: Exclude<AppPage, 'landing'>;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Skill Marketplace', icon: Compass },
  { id: 'wallet', label: 'My Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarClock },
  { id: 'mentor-desk', label: 'Mentor Desk', icon: GraduationCap },
];

const PAGE_TITLES: Record<Exclude<AppPage, 'landing'>, string> = {
  dashboard: 'Dashboard',
  marketplace: 'Skill Marketplace',
  wallet: 'My Wallet',
  sessions: 'My Sessions',
  'mentor-desk': 'Mentor Desk',
};

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const data = useSkillSwapStore((s) => s.data);
  const currentPage = useSkillSwapStore((s) => s.currentPage);
  const setCurrentPage = useSkillSwapStore((s) => s.setCurrentPage);
  const setActiveMember = useSkillSwapStore((s) => s.setActiveMember);
  const resetDemoDataAction = useSkillSwapStore((s) => s.resetDemoDataAction);

  const activeMember =
    data.members.find((m) => m.id === data.activeMemberId) ?? data.members[0];
  const currentBalance = calculateMemberBalance(data.transactions, activeMember.id);
  const activeLearnerBookingsCount = data.bookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'BOOKED',
  ).length;
  const incomingMentorBookingsCount = data.bookings.filter(
    (b) => b.mentorId === activeMember.id && b.status === 'BOOKED',
  ).length;

  const pageTitle =
    currentPage === 'landing' ? 'Overview' : PAGE_TITLES[currentPage];

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F1EDFF] text-[#24213D]">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#24213D]/45 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#E5DFFB] bg-white transition-transform duration-200 lg:translate-x-0',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#F1EDFF] px-5">
          <button
            type="button"
            onClick={() => handleNavigate('landing')}
            className="group flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#7047EB] text-white shadow-sm transition-transform duration-150 group-hover:scale-105">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading block text-base font-extrabold tracking-tight text-[#24213D]">
                {APP_CONFIG.name}
              </span>
              <span className="block text-[11px] font-semibold text-[#7047EB]">
                Peer Time-Credit Hub
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-xl p-1.5 text-[#524E6E] hover:bg-[#F1EDFF] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const badgeCount =
              item.id === 'sessions'
                ? activeLearnerBookingsCount
                : item.id === 'mentor-desk'
                  ? incomingMentorBookingsCount
                  : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={cn(
                  'flex w-full items-center justify-between rounded-[12px] px-3.5 py-2.5 text-sm font-semibold transition-all duration-150',
                  isActive
                    ? 'bg-[#7047EB] text-white shadow-sm'
                    : 'text-[#524E6E] hover:bg-[#F1EDFF] hover:text-[#24213D]',
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-4 w-4',
                      isActive ? 'text-[#FFD45C]' : 'text-[#7047EB]',
                    )}
                  />
                  {item.label}
                </span>
                {badgeCount > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[11px] font-bold',
                      isActive
                        ? 'bg-[#FFD45C] text-[#24213D]'
                        : 'bg-[#F1EDFF] text-[#7047EB]',
                    )}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4">
            <button
              type="button"
              onClick={() => handleNavigate('landing')}
              className="flex w-full items-center gap-3 rounded-[12px] px-3.5 py-2 text-xs font-semibold text-[#524E6E] transition-colors hover:bg-[#F1EDFF] hover:text-[#24213D]"
            >
              <Home className="h-4 w-4 text-[#35B8F4]" />
              Welcome &amp; How It Works
            </button>
          </div>
        </nav>

        <div className="border-t border-[#F1EDFF] p-4 space-y-3">
          <div className="rounded-[14px] border border-[#E5DFFB] bg-[#F7F5FF] p-3">
            <div className="flex items-center gap-2.5">
              <Avatar
                initials={activeMember.avatar}
                colorClass={activeMember.avatarColor}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#24213D]">
                  {activeMember.name}
                </p>
                <p className="truncate text-[11px] font-medium text-[#524E6E]">
                  {activeMember.roleTitle}
                </p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-[#E5DFFB] pt-2 text-xs">
              <span className="text-[#524E6E]">Active bookings</span>
              <span className="font-bold text-[#7047EB]">
                {activeLearnerBookingsCount} / {APP_CONFIG.maxActiveBookings}
              </span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full justify-center"
            onClick={() => setResetDialogOpen(true)}
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#FF647C]" />
            Reset Demo Data
          </Button>

          <p className="text-center text-[11px] font-medium text-[#524E6E]/80">
            Roll No: {STUDENT_ROLL_NUMBER}
          </p>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-[#E5DFFB] bg-white">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-[#DDD6FA] p-2 text-[#24213D] hover:bg-[#F1EDFF] lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-heading text-lg font-extrabold tracking-tight text-[#24213D] sm:text-xl">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Sunny Yellow Credit Balance Pill */}
              <button
                type="button"
                onClick={() => handleNavigate('wallet')}
                title="Open My Wallet"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542] bg-[#FFD45C] px-3.5 py-1.5 text-xs font-bold text-[#24213D] shadow-xs transition-transform duration-150 hover:-translate-y-0.5 sm:text-sm"
              >
                <Coins className="h-4 w-4 text-[#24213D]" />
                <span>{currentBalance}</span>
                <span className="hidden sm:inline">Credits</span>
              </button>

              {/* Member Switcher Dropdown */}
              <div className="flex items-center gap-2">
                <label htmlFor="member-switcher" className="sr-only">
                  Switch active demo member
                </label>
                <select
                  id="member-switcher"
                  value={activeMember.id}
                  onChange={(e) => setActiveMember(e.target.value)}
                  className="h-9 max-w-[160px] rounded-[10px] border border-[#DDD6FA] bg-[#F7F5FF] px-2.5 text-xs font-semibold text-[#24213D] focus:border-[#7047EB] focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20 sm:max-w-[230px] sm:text-sm"
                >
                  {data.members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.roleTitle.split(' ')[0]})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <ConfirmDialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={resetDemoDataAction}
        title="Reset Demo Data?"
        message="This will restore all four demo members to 10 credits, reset the 16 skill offers, restore initial time slots, and clear any new bookings, ratings, or transactions you created."
        confirmLabel="Reset Demo Data"
        variant="danger"
      />
    </div>
  );
}
