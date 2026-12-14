import { create } from 'zustand';
import {
  bookSession,
  type BookSessionParams,
  type BookingConfirmation,
} from '../services/bookingService';
import {
  cancelBooking,
  type CancellationConfirmation,
} from '../services/cancellationService';
import {
  completeBooking,
  type CompletionConfirmation,
} from '../services/completionService';
import {
  addSlotsToOffer,
  createOffer,
  type CreateOfferInput,
} from '../services/offerService';
import { rateBooking, type RatingConfirmation } from '../services/ratingService';
import {
  loadPersistedState,
  resetPersistedState,
  savePersistedState,
} from '../services/storageService';
import type {
  AppPage,
  Offer,
  ServiceResult,
  SkillSwapStateData,
  TimeSlot,
} from '../types';

export interface ToastItem {
  id: string;
  variant: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface SkillSwapStore {
  data: SkillSwapStateData;
  currentPage: AppPage;
  toasts: ToastItem[];
  setCurrentPage: (page: AppPage) => void;
  setActiveMember: (memberId: string) => void;
  bookSessionAction: (params: BookSessionParams) => ServiceResult<BookingConfirmation>;
  cancelBookingAction: (bookingId: string) => ServiceResult<CancellationConfirmation>;
  completeBookingAction: (bookingId: string) => ServiceResult<CompletionConfirmation>;
  rateBookingAction: (
    bookingId: string,
    rating: number,
  ) => ServiceResult<RatingConfirmation>;
  createOfferAction: (
    input: Omit<CreateOfferInput, 'mentorId'>,
  ) => ServiceResult<{ offer: Offer; slots: TimeSlot[] }>;
  addSlotsToOfferAction: (
    offerId: string,
    slotStartTimes: string[],
  ) => ServiceResult<TimeSlot[]>;
  resetDemoDataAction: () => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

function getInitialPage(): AppPage {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.replace('#', '');
    if (
      hash === 'landing' ||
      hash === 'dashboard' ||
      hash === 'marketplace' ||
      hash === 'wallet' ||
      hash === 'sessions' ||
      hash === 'mentor-desk'
    ) {
      return hash;
    }
  }
  return 'landing';
}

export const useSkillSwapStore = create<SkillSwapStore>((set, get) => ({
  data: loadPersistedState(),
  currentPage: getInitialPage(),
  toasts: [],

  setCurrentPage: (page) => {
    if (typeof window !== 'undefined') {
      window.location.hash = page === 'landing' ? '' : page;
    }
    set({ currentPage: page });
  },

  setActiveMember: (memberId) => {
    const { data } = get();
    if (!data.members.some((m) => m.id === memberId)) return;
    const nextState: SkillSwapStateData = {
      ...data,
      activeMemberId: memberId,
    };
    savePersistedState(nextState);
    const member = data.members.find((m) => m.id === memberId);
    set({ data: nextState });
    if (member) {
      get().addToast({
        variant: 'info',
        title: `Switched to ${member.name}`,
        description: member.roleTitle,
      });
    }
  },

  bookSessionAction: (params) => {
    const { data } = get();
    const result = bookSession(data, params);
    if (!result.ok || !result.nextState) {
      get().addToast({
        variant: 'error',
        title: 'Booking Failed',
        description: result.error,
      });
      return result;
    }
    savePersistedState(result.nextState);
    set({ data: result.nextState });
    return result;
  },

  cancelBookingAction: (bookingId) => {
    const { data } = get();
    const result = cancelBooking(data, {
      bookingId,
      actorMemberId: data.activeMemberId,
    });
    if (!result.ok || !result.nextState || !result.data) {
      get().addToast({
        variant: 'error',
        title: 'Cancellation Failed',
        description: result.error,
      });
      return result;
    }
    savePersistedState(result.nextState);
    set({ data: result.nextState });
    get().addToast({
      variant: 'success',
      title: 'Session Cancelled',
      description: `Refunded ${result.data.refundAmount} credit${result.data.refundAmount === 1 ? '' : 's'} (${result.data.isFullRefund ? '100% refund' : '50% late-cancellation refund'}).`,
    });
    return result;
  },

  completeBookingAction: (bookingId) => {
    const { data } = get();
    const result = completeBooking(data, {
      bookingId,
      mentorId: data.activeMemberId,
    });
    if (!result.ok || !result.nextState || !result.data) {
      get().addToast({
        variant: 'error',
        title: 'Completion Blocked',
        description: result.error,
      });
      return result;
    }
    savePersistedState(result.nextState);
    set({ data: result.nextState });
    get().addToast({
      variant: 'success',
      title: 'Session Completed',
      description: `+${result.data.creditsEarned} credit${result.data.creditsEarned === 1 ? '' : 's'} added to your wallet.`,
    });
    return result;
  },

  rateBookingAction: (bookingId, rating) => {
    const { data } = get();
    const result = rateBooking(data, {
      bookingId,
      learnerId: data.activeMemberId,
      rating,
    });
    if (!result.ok || !result.nextState || !result.data) {
      get().addToast({
        variant: 'error',
        title: 'Rating Failed',
        description: result.error,
      });
      return result;
    }
    savePersistedState(result.nextState);
    set({ data: result.nextState });
    get().addToast({
      variant: 'success',
      title: 'Rating Submitted',
      description: `Rated ${result.data.rating}/5 stars. Offer average is now ${result.data.newAverageRating}.`,
    });
    return result;
  },

  createOfferAction: (input) => {
    const { data } = get();
    const result = createOffer(data, {
      ...input,
      mentorId: data.activeMemberId,
    });
    if (!result.ok || !result.nextState || !result.data) {
      get().addToast({
        variant: 'error',
        title: 'Could Not Create Offer',
        description: result.error,
      });
      return result;
    }
    savePersistedState(result.nextState);
    set({ data: result.nextState });
    get().addToast({
      variant: 'success',
      title: 'Skill Offer Published',
      description: `"${result.data.offer.title}" is now live in the Marketplace.`,
    });
    return result;
  },

  addSlotsToOfferAction: (offerId, slotStartTimes) => {
    const { data } = get();
    const result = addSlotsToOffer(data, {
      offerId,
      mentorId: data.activeMemberId,
      slotStartTimes,
    });
    if (!result.ok || !result.nextState || !result.data) {
      get().addToast({
        variant: 'error',
        title: 'Could Not Add Slots',
        description: result.error,
      });
      return result;
    }
    savePersistedState(result.nextState);
    set({ data: result.nextState });
    get().addToast({
      variant: 'success',
      title: 'Time Slots Added',
      description: `Added ${result.data.length} new available time slot${result.data.length === 1 ? '' : 's'}.`,
    });
    return result;
  },

  resetDemoDataAction: () => {
    const fresh = resetPersistedState();
    set({ data: fresh });
    get().addToast({
      variant: 'info',
      title: 'Demo Data Reset',
      description: 'All members, offers, slots, bookings, and ledgers have been restored.',
    });
  },

  addToast: (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id }],
    }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 4500);
    }
  },

  dismissToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));
