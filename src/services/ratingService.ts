import type { ServiceResult, SkillSwapStateData } from '../types';

export interface RatingConfirmation {
  bookingId: string;
  offerId: string;
  rating: number;
  newAverageRating: number;
  ratingCount: number;
}

export function rateBooking(
  state: SkillSwapStateData,
  params: { bookingId: string; learnerId: string; rating: number },
): ServiceResult<RatingConfirmation> {
  const { bookingId, learnerId, rating } = params;

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Rating must be an integer between 1 and 5.' };
  }

  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner who attended can rate this session.' };
  }

  if (booking.status !== 'COMPLETED') {
    return { ok: false, error: 'Only completed sessions can be rated.' };
  }

  if (booking.rating !== null) {
    return { ok: false, error: 'You have already submitted a rating for this session.' };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return { ok: false, error: 'Associated skill offer not found.' };
  }

  const nextRatingTotal = offer.ratingTotal + rating;
  const nextRatingCount = offer.ratingCount + 1;
  const newAverageRating = Number((nextRatingTotal / nextRatingCount).toFixed(2));

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, rating } : b,
  );

  const nextOffers = state.offers.map((o) =>
    o.id === offer.id
      ? { ...o, ratingTotal: nextRatingTotal, ratingCount: nextRatingCount }
      : o,
  );

  const nextState: SkillSwapStateData = {
    ...state,
    bookings: nextBookings,
    offers: nextOffers,
  };

  return {
    ok: true,
    data: {
      bookingId,
      offerId: offer.id,
      rating,
      newAverageRating,
      ratingCount: nextRatingCount,
    },
    nextState,
  };
}
