export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type SkillCategory =
  | 'Programming'
  | 'Web Development'
  | 'Design'
  | 'Data Science'
  | 'Languages'
  | 'Mathematics'
  | 'Music'
  | 'Communication'
  | 'Productivity'
  | 'Photography';

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  'Programming',
  'Web Development',
  'Design',
  'Data Science',
  'Languages',
  'Mathematics',
  'Music',
  'Communication',
  'Productivity',
  'Photography',
] as const;

export const SKILL_LEVELS: readonly SkillLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
] as const;

export const SESSION_DURATIONS: readonly SessionDuration[] = [30, 60] as const;

export type TimeSlotStatus = 'AVAILABLE' | 'BOOKED';

export type BookingStatus = 'BOOKED' | 'COMPLETED' | 'CANCELLED';

export type TransactionType = 'BOOKING' | 'REFUND' | 'EARNING';

export type AppPage =
  | 'landing'
  | 'dashboard'
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor-desk';

export interface Member {
  id: string;
  name: string;
  roleTitle: string;
  avatar: string;
  avatarColor: string;
  bio: string;
  createdAt: string;
}

export interface Offer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  slotIds: string[];
  ratingTotal: number;
  ratingCount: number;
  createdAt: string;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: string; // ISO 8601 timestamp
  duration: SessionDuration;
  status: TimeSlotStatus;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  startTime: string; // ISO 8601 timestamp
  duration: SessionDuration;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  rating: number | null;
}

export interface Transaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number; // Negative for BOOKING, positive for REFUND / EARNING
  bookingId: string;
  description: string;
  createdAt: string;
}

export interface SkillSwapStateData {
  version: number;
  activeMemberId: string;
  members: Member[];
  offers: Offer[];
  slots: TimeSlot[];
  bookings: Booking[];
  transactions: Transaction[];
}

export interface ServiceResult<T> {
  ok: boolean;
  error?: string;
  data?: T;
  nextState?: SkillSwapStateData;
}

export interface WalletSummary {
  memberId: string;
  startingCredits: number;
  currentBalance: number;
  totalEarned: number;
  totalSpent: number;
  totalRefunded: number;
  netSpent: number;
}
