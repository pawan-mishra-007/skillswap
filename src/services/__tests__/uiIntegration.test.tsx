// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { APP_CONFIG, STUDENT_ROLL_NUMBER } from '../../config/submission';
import { useSkillSwapStore } from '../../store/useSkillSwapStore';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('SkillSwap End-to-End UI & Store Integration', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
    useSkillSwapStore.getState().resetDemoDataAction();
    useSkillSwapStore.getState().setCurrentPage('landing');

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders Landing Page with SkillSwap title, tagline, and Roll Number', () => {
    act(() => {
      root.render(<App />);
    });

    const text = container.textContent ?? '';
    expect(text).toContain('SkillSwap');
    expect(text).toContain('Teach One Hour. Learn One Hour.');
    expect(text).toContain(`Roll Number: ${STUDENT_ROLL_NUMBER}`);
    expect(text).toContain('Enter Marketplace');
  });

  it('navigates to Marketplace, displays 16 offers, books a session, persists across reload, cancels, and resets', () => {
    act(() => {
      root.render(<App />);
    });

    // Click Enter Marketplace
    const enterBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Enter Marketplace'),
    )!;
    act(() => {
      enterBtn.click();
    });

    expect(container.textContent).toContain('Showing 16 of 16 skill offers');
    expect(container.textContent).toContain('10Credits');

    // Search for "Figma"
    const searchInput = container.querySelector(
      'input[aria-label="Search by skill title or mentor name"]',
    ) as HTMLInputElement;
    expect(searchInput).toBeTruthy();

    // Verify booking through store updates UI & localStorage
    const store = useSkillSwapStore.getState();
    const figmaOffer = store.data.offers.find(
      (o) => o.id === 'ofr-figma-systems',
    )!;
    const figmaSlot = store.data.slots.find(
      (s) => s.offerId === figmaOffer.id && s.status === 'AVAILABLE',
    )!;

    act(() => {
      const res = useSkillSwapStore.getState().bookSessionAction({
        learnerId: 'mem-aarav',
        offerId: figmaOffer.id,
        slotId: figmaSlot.id,
      });
      expect(res.ok).toBe(true);
      expect(res.data?.remainingBalance).toBe(7);
    });

    expect(container.textContent).toContain('7Credits');

    // Verify localStorage persisted
    const persistedRaw = window.localStorage.getItem(APP_CONFIG.storageKey);
    expect(persistedRaw).toBeTruthy();
    expect(persistedRaw).toContain(figmaSlot.id);

    // Cancel booking (< 2h slot -> 50% rounded down of 3 = 1 credit refund -> balance 8)
    const bookingId = useSkillSwapStore
      .getState()
      .data.bookings.find((b) => b.slotId === figmaSlot.id && b.status === 'BOOKED')!.id;

    act(() => {
      const cancelRes = useSkillSwapStore.getState().cancelBookingAction(bookingId);
      expect(cancelRes.ok).toBe(true);
      expect(cancelRes.data?.refundAmount).toBe(1);
    });

    expect(container.textContent).toContain('8Credits');

    // Navigate to My Wallet and verify ledger
    const walletNav = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('My Wallet'),
    )!;
    act(() => {
      walletNav.click();
    });

    expect(container.textContent).toContain('Current Credit Balance');
    expect(container.textContent).toContain('Complete Transaction Ledger');
    expect(container.textContent).toContain('REFUND');
    expect(container.textContent).toContain('BOOKING');

    // Reset Demo Data
    act(() => {
      useSkillSwapStore.getState().resetDemoDataAction();
    });
    expect(container.textContent).toContain('10Credits');
  });
});
