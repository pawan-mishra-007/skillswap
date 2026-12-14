// @vitest-environment jsdom
import { describe, expect, it, beforeEach } from 'vitest';
import { APP_CONFIG } from '../../config/submission';
import { createSeedData } from '../../data/seedData';
import { bookSession } from '../bookingService';
import { calculateRefundAmount, cancelBooking } from '../cancellationService';
import { completeBooking } from '../completionService';
import { createOffer, getOfferAvailableSlots, getOfferAverageRating } from '../offerService';
import { rateBooking } from '../ratingService';
import { loadPersistedState, resetPersistedState, savePersistedState } from '../storageService';
import { calculateMemberBalance, getWalletSummary } from '../walletService';

const BASE_NOW = new Date('2026-12-14T12:00:00.000Z').getTime();
const MIN = 60_000;
const HOUR = 60 * MIN;

describe('SkillSwap Core Business Logic', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds at least 12 offers and every member starts with exactly 10 credits', () => {
    const state = createSeedData(BASE_NOW);
    expect(state.offers.length).toBeGreaterThanOrEqual(12);
    expect(state.members.length).toBeGreaterThanOrEqual(4);

    for (const member of state.members) {
      const balance = calculateMemberBalance(state.transactions, member.id);
      expect(balance).toBe(10);
      const summary = getWalletSummary(state.transactions, member.id);
      expect(summary.startingCredits).toBe(10);
      expect(summary.currentBalance).toBe(10);
    }
  });

  it('blocks self-booking with exact message', () => {
    const state = createSeedData(BASE_NOW);
    const aaravOffer = state.offers.find((o) => o.mentorId === 'mem-aarav')!;
    const slot = getOfferAvailableSlots(aaravOffer.id, state.slots, state.bookings, BASE_NOW)[0];

    const res = bookSession(
      state,
      { learnerId: 'mem-aarav', offerId: aaravOffer.id, slotId: slot.id },
      BASE_NOW,
    );

    expect(res.ok).toBe(false);
    expect(res.error).toBe('You cannot book your own skill offer.');
  });

  it('deducts credits immediately on booking without crediting mentor yet', () => {
    const state = createSeedData(BASE_NOW);
    const priyaOffer = state.offers.find((o) => o.id === 'ofr-figma-systems')!; // 3 credits
    const slot = getOfferAvailableSlots(priyaOffer.id, state.slots, state.bookings, BASE_NOW)[0];

    const res = bookSession(
      state,
      { learnerId: 'mem-aarav', offerId: priyaOffer.id, slotId: slot.id },
      BASE_NOW,
    );

    expect(res.ok).toBe(true);
    expect(res.data?.creditsDeducted).toBe(3);
    expect(res.data?.remainingBalance).toBe(7);

    const nextState = res.nextState!;
    expect(calculateMemberBalance(nextState.transactions, 'mem-aarav')).toBe(7);
    expect(calculateMemberBalance(nextState.transactions, 'mem-priya')).toBe(10);

    const bookingTx = nextState.transactions.find(
      (tx) => tx.bookingId === res.data!.bookingId && tx.type === 'BOOKING',
    );
    expect(bookingTx?.amount).toBe(-3);

    // Same slot cannot be booked twice
    const duplicateRes = bookSession(
      nextState,
      { learnerId: 'mem-rohan', offerId: priyaOffer.id, slotId: slot.id },
      BASE_NOW,
    );
    expect(duplicateRes.ok).toBe(false);
    expect(duplicateRes.error).toBe('This time slot is no longer available.');
  });

  it('blocks booking a past slot', () => {
    const state = createSeedData(BASE_NOW);
    const priyaOffer = state.offers.find((o) => o.id === 'ofr-figma-systems')!;
    const slot = state.slots.find((s) => s.offerId === priyaOffer.id && s.status === 'AVAILABLE')!;
    const pastNow = new Date(slot.startTime).getTime() + 1000;

    const res = bookSession(
      state,
      { learnerId: 'mem-aarav', offerId: priyaOffer.id, slotId: slot.id },
      pastNow,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toBe('This time slot is no longer available.');
  });

  it('blocks booking when learner has insufficient credits', () => {
    let state = createSeedData(BASE_NOW);
    // Spend 8 credits via 2 bookings (4 + 4) so Aarav has 2 credits left
    const ofr1 = state.offers.find((o) => o.id === 'ofr-ux-audits')!; // Priya, 4 credits
    const ofr2 = state.offers.find((o) => o.id === 'ofr-linear-algebra')!; // Rohan, 4 credits
    const s1 = getOfferAvailableSlots(ofr1.id, state.slots, state.bookings, BASE_NOW)[0];
    const s2 = getOfferAvailableSlots(ofr2.id, state.slots, state.bookings, BASE_NOW)[0];

    state = bookSession(state, { learnerId: 'mem-aarav', offerId: ofr1.id, slotId: s1.id }, BASE_NOW).nextState!;
    state = bookSession(state, { learnerId: 'mem-aarav', offerId: ofr2.id, slotId: s2.id }, BASE_NOW).nextState!;
    expect(calculateMemberBalance(state.transactions, 'mem-aarav')).toBe(2);

    const ofrExpensive = state.offers.find((o) => o.id === 'ofr-neural-numpy')!; // Rohan, 5 credits
    const s3 = getOfferAvailableSlots(ofrExpensive.id, state.slots, state.bookings, BASE_NOW)[0];

    const res = bookSession(
      state,
      { learnerId: 'mem-aarav', offerId: ofrExpensive.id, slotId: s3.id },
      BASE_NOW,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toBe('Insufficient credits. You need 5 credits but have 2.');
  });

  it('blocks the fourth active booking for a learner', () => {
    let state = createSeedData(BASE_NOW);
    const offerIds = ['ofr-academic-writing', 'ofr-sql-joins', 'ofr-wireframing', 'ofr-spanish-conv'];

    // Pick non-overlapping future slots for 3 bookings (costs: 1 + 2 + 2 = 5 credits)
    for (let i = 0; i < 3; i++) {
      const offer = state.offers.find((o) => o.id === offerIds[i])!;
      const available = getOfferAvailableSlots(offer.id, state.slots, state.bookings, BASE_NOW);
      const slot = available[i % available.length];
      const r = bookSession(
        state,
        { learnerId: 'mem-aarav', offerId: offer.id, slotId: slot.id },
        BASE_NOW,
      );
      expect(r.ok).toBe(true);
      state = r.nextState!;
    }

    const fourthOffer = state.offers.find((o) => o.id === offerIds[3])!;
    const fourthSlot = getOfferAvailableSlots(fourthOffer.id, state.slots, state.bookings, BASE_NOW)[2];
    const blocked = bookSession(
      state,
      { learnerId: 'mem-aarav', offerId: fourthOffer.id, slotId: fourthSlot.id },
      BASE_NOW,
    );
    expect(blocked.ok).toBe(false);
    expect(blocked.error).toBe('You have reached the maximum of 3 active bookings.');
  });

  it('blocks overlapping sessions accounting for actual duration', () => {
    let state = createSeedData(BASE_NOW);
    // Create two offers at overlapping times (10:00-11:00 and 10:30-11:00)
    const o1 = createOffer(
      state,
      {
        mentorId: 'mem-priya',
        title: 'Design Critique One',
        description: 'Detailed portfolio review session.',
        category: 'Design',
        level: 'Beginner',
        duration: 60,
        creditCost: 2,
        slotStartTimes: [new Date(BASE_NOW + 4 * HOUR).toISOString()],
      },
      BASE_NOW,
    );
    expect(o1.ok).toBe(true);
    state = o1.nextState!;

    const o2 = createOffer(
      state,
      {
        mentorId: 'mem-rohan',
        title: 'Python Quick Help',
        description: 'Thirty-minute Python debugging clinic.',
        category: 'Programming',
        level: 'Beginner',
        duration: 30,
        creditCost: 1,
        slotStartTimes: [
          new Date(BASE_NOW + 4.5 * HOUR).toISOString(), // overlaps 4.0..5.0
          new Date(BASE_NOW + 5 * HOUR).toISOString(),   // back-to-back, does NOT overlap
        ],
      },
      BASE_NOW,
    );
    expect(o2.ok).toBe(true);
    state = o2.nextState!;

    const firstBook = bookSession(
      state,
      { learnerId: 'mem-aarav', offerId: o1.data!.offer.id, slotId: o1.data!.slots[0].id },
      BASE_NOW,
    );
    expect(firstBook.ok).toBe(true);
    state = firstBook.nextState!;

    const overlapBook = bookSession(
      state,
      { learnerId: 'mem-aarav', offerId: o2.data!.offer.id, slotId: o2.data!.slots[0].id },
      BASE_NOW,
    );
    expect(overlapBook.ok).toBe(false);
    expect(overlapBook.error).toBe('You already have another session scheduled during this time.');

    const backToBackBook = bookSession(
      state,
      { learnerId: 'mem-aarav', offerId: o2.data!.offer.id, slotId: o2.data!.slots[1].id },
      BASE_NOW,
    );
    expect(backToBackBook.ok).toBe(true);
  });

  it('applies exact cancellation refund rules and releases slot', () => {
    expect(calculateRefundAmount(3, new Date(BASE_NOW + 5 * HOUR).toISOString(), BASE_NOW).refundAmount).toBe(3);
    expect(calculateRefundAmount(2, new Date(BASE_NOW + 1 * HOUR).toISOString(), BASE_NOW).refundAmount).toBe(1);
    expect(calculateRefundAmount(3, new Date(BASE_NOW + 1 * HOUR).toISOString(), BASE_NOW).refundAmount).toBe(1);
    expect(calculateRefundAmount(4, new Date(BASE_NOW + 1 * HOUR).toISOString(), BASE_NOW).refundAmount).toBe(2);
    expect(calculateRefundAmount(5, new Date(BASE_NOW + 1 * HOUR).toISOString(), BASE_NOW).refundAmount).toBe(2);

    let state = createSeedData(BASE_NOW);
    const offer = state.offers.find((o) => o.id === 'ofr-figma-systems')!; // 3 credits
    // Slot 0 is +55 min (< 2h), Slot 1 is +5.5h (>= 2h)
    const slots = getOfferAvailableSlots(offer.id, state.slots, state.bookings, BASE_NOW);
    const nearSlot = slots[0];
    const farSlot = slots[1];

    // Cancel >= 2h -> full 3-credit refund
    const bFar = bookSession(state, { learnerId: 'mem-aarav', offerId: offer.id, slotId: farSlot.id }, BASE_NOW);
    state = bFar.nextState!;
    expect(calculateMemberBalance(state.transactions, 'mem-aarav')).toBe(7);

    const cFar = cancelBooking(state, { bookingId: bFar.data!.bookingId, actorMemberId: 'mem-aarav' }, BASE_NOW);
    expect(cFar.ok).toBe(true);
    expect(cFar.data?.refundAmount).toBe(3);
    state = cFar.nextState!;
    expect(calculateMemberBalance(state.transactions, 'mem-aarav')).toBe(10);
    expect(state.slots.find((s) => s.id === farSlot.id)?.status).toBe('AVAILABLE');

    // Cannot cancel twice
    const cTwice = cancelBooking(state, { bookingId: bFar.data!.bookingId, actorMemberId: 'mem-aarav' }, BASE_NOW);
    expect(cTwice.ok).toBe(false);

    // Cancel < 2h -> 50% rounded down (3 -> 1)
    const bNear = bookSession(state, { learnerId: 'mem-aarav', offerId: offer.id, slotId: nearSlot.id }, BASE_NOW);
    state = bNear.nextState!;
    const cNear = cancelBooking(state, { bookingId: bNear.data!.bookingId, actorMemberId: 'mem-aarav' }, BASE_NOW);
    expect(cNear.ok).toBe(true);
    expect(cNear.data?.refundAmount).toBe(1);
    expect(calculateMemberBalance(cNear.nextState!.transactions, 'mem-aarav')).toBe(8);
  });

  it('enforces completion rules and prevents duplicate earnings or completing cancelled bookings', () => {
    let state = createSeedData(BASE_NOW);
    const offer = state.offers.find((o) => o.id === 'ofr-figma-systems')!; // Priya, 3 credits
    const slots = getOfferAvailableSlots(offer.id, state.slots, state.bookings, BASE_NOW);
    const slot = slots[0];

    const booked = bookSession(state, { learnerId: 'mem-aarav', offerId: offer.id, slotId: slot.id }, BASE_NOW);
    state = booked.nextState!;
    const bookingId = booked.data!.bookingId;

    // Before start time -> blocked
    const tooEarly = completeBooking(state, { bookingId, mentorId: 'mem-priya' }, BASE_NOW);
    expect(tooEarly.ok).toBe(false);

    // After start time -> succeeds and credits mentor once
    const afterStart = new Date(slot.startTime).getTime() + 1000;
    const completed = completeBooking(state, { bookingId, mentorId: 'mem-priya' }, afterStart);
    expect(completed.ok).toBe(true);
    expect(completed.data?.creditsEarned).toBe(3);
    state = completed.nextState!;
    expect(calculateMemberBalance(state.transactions, 'mem-priya')).toBe(13);

    // Duplicate completion blocked
    const dupComplete = completeBooking(state, { bookingId, mentorId: 'mem-priya' }, afterStart + 5000);
    expect(dupComplete.ok).toBe(false);

    // Completed session cannot be cancelled
    const cancelCompleted = cancelBooking(state, { bookingId, actorMemberId: 'mem-aarav' }, afterStart + 5000);
    expect(cancelCompleted.ok).toBe(false);

    // Cancelled booking cannot be completed
    const slot2 = slots[1];
    const booked2 = bookSession(state, { learnerId: 'mem-rohan', offerId: offer.id, slotId: slot2.id }, BASE_NOW);
    state = booked2.nextState!;
    state = cancelBooking(state, { bookingId: booked2.data!.bookingId, actorMemberId: 'mem-rohan' }, BASE_NOW).nextState!;
    const completeCancelled = completeBooking(
      state,
      { bookingId: booked2.data!.bookingId, mentorId: 'mem-priya' },
      new Date(slot2.startTime).getTime() + 1000,
    );
    expect(completeCancelled.ok).toBe(false);
  });

  it('validates ratings 1-5, blocks duplicates, and updates offer average rating', () => {
    let state = createSeedData(BASE_NOW);
    const offer = state.offers.find((o) => o.id === 'ofr-figma-systems')!;
    const slot = getOfferAvailableSlots(offer.id, state.slots, state.bookings, BASE_NOW)[0];

    const booked = bookSession(state, { learnerId: 'mem-aarav', offerId: offer.id, slotId: slot.id }, BASE_NOW);
    state = booked.nextState!;
    const bookingId = booked.data!.bookingId;

    const afterStart = new Date(slot.startTime).getTime() + 1000;
    state = completeBooking(state, { bookingId, mentorId: 'mem-priya' }, afterStart).nextState!;

    expect(rateBooking(state, { bookingId, learnerId: 'mem-aarav', rating: 0 }).ok).toBe(false);
    expect(rateBooking(state, { bookingId, learnerId: 'mem-aarav', rating: 6 }).ok).toBe(false);
    expect(rateBooking(state, { bookingId, learnerId: 'mem-aarav', rating: 4.5 }).ok).toBe(false);

    const rated = rateBooking(state, { bookingId, learnerId: 'mem-aarav', rating: 4 });
    expect(rated.ok).toBe(true);
    state = rated.nextState!;

    const updatedOffer = state.offers.find((o) => o.id === offer.id)!;
    expect(updatedOffer.ratingCount).toBe(1);
    expect(getOfferAverageRating(updatedOffer)).toBe(4);

    // Duplicate rating blocked
    const dupRate = rateBooking(state, { bookingId, learnerId: 'mem-aarav', rating: 5 });
    expect(dupRate.ok).toBe(false);
  });

  it('validates offer creation form fields and future slots', () => {
    const state = createSeedData(BASE_NOW);

    expect(
      createOffer(
        state,
        {
          mentorId: 'mem-aarav',
          title: '   ',
          description: 'Valid description text',
          category: 'Web Development',
          level: 'Beginner',
          duration: 30,
          creditCost: 2,
          slotStartTimes: [new Date(BASE_NOW + HOUR).toISOString()],
        },
        BASE_NOW,
      ).ok,
    ).toBe(false);

    expect(
      createOffer(
        state,
        {
          mentorId: 'mem-aarav',
          title: 'Docker Basics',
          description: 'Learn containers in 30 minutes.',
          category: 'Programming',
          level: 'Beginner',
          duration: 30,
          creditCost: 2,
          slotStartTimes: [],
        },
        BASE_NOW,
      ).ok,
    ).toBe(false);

    expect(
      createOffer(
        state,
        {
          mentorId: 'mem-aarav',
          title: 'Docker Basics',
          description: 'Learn containers in 30 minutes.',
          category: 'Programming',
          level: 'Beginner',
          duration: 30,
          creditCost: 6,
          slotStartTimes: [new Date(BASE_NOW + HOUR).toISOString()],
        },
        BASE_NOW,
      ).ok,
    ).toBe(false);

    const validOffer = createOffer(
      state,
      {
        mentorId: 'mem-aarav',
        title: 'Docker Basics',
        description: 'Learn containers and Dockerfiles in 30 minutes.',
        category: 'Programming',
        level: 'Beginner',
        duration: 30,
        creditCost: 2,
        slotStartTimes: [new Date(BASE_NOW + HOUR).toISOString()],
      },
      BASE_NOW,
    );
    expect(validOffer.ok).toBe(true);
    expect(validOffer.nextState!.offers.length).toBe(state.offers.length + 1);
  });

  it('persists state in localStorage, handles corrupted JSON, and resets cleanly', () => {
    const state = createSeedData(BASE_NOW);
    const offer = state.offers.find((o) => o.id === 'ofr-figma-systems')!;
    const slot = getOfferAvailableSlots(offer.id, state.slots, state.bookings, BASE_NOW)[0];
    const booked = bookSession(state, { learnerId: 'mem-aarav', offerId: offer.id, slotId: slot.id }, BASE_NOW);

    savePersistedState(booked.nextState!);
    const loaded = loadPersistedState();
    expect(calculateMemberBalance(loaded.transactions, 'mem-aarav')).toBe(7);

    // Corrupted JSON fallback
    window.localStorage.setItem(APP_CONFIG.storageKey, '{corrupted_json');
    const recovered = loadPersistedState();
    expect(recovered.members.length).toBe(4);
    expect(calculateMemberBalance(recovered.transactions, 'mem-aarav')).toBe(10);

    // Reset restores seed
    savePersistedState(booked.nextState!);
    const resetState = resetPersistedState();
    expect(calculateMemberBalance(resetState.transactions, 'mem-aarav')).toBe(10);
  });
});
