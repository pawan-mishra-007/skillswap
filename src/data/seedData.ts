import { APP_CONFIG } from '../config/submission';
import type {
  Booking,
  Member,
  Offer,
  SkillSwapStateData,
  TimeSlot,
  Transaction,
} from '../types';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

function isoOffset(baseMs: number, offsetMs: number): string {
  return new Date(baseMs + offsetMs).toISOString();
}

export function createSeedData(nowMs: number = Date.now()): SkillSwapStateData {
  const createdBase = nowMs - 14 * DAY_MS;

  const members: Member[] = [
    {
      id: 'mem-aarav',
      name: 'Aarav Sharma',
      roleTitle: 'Web Developer',
      avatar: 'AS',
      avatarColor: 'bg-[#7047EB] text-white',
      bio: 'Final-year CS undergrad building full-stack React, TypeScript, and Node.js apps. Happy to review code or pair-program.',
      createdAt: isoOffset(createdBase, 0),
    },
    {
      id: 'mem-priya',
      name: 'Priya Patel',
      roleTitle: 'UI/UX Designer',
      avatar: 'PP',
      avatarColor: 'bg-[#FF647C] text-white',
      bio: 'Product design lead for the campus tech club. Focused on Figma design systems, user flows, and crisp visual hierarchy.',
      createdAt: isoOffset(createdBase, HOUR_MS),
    },
    {
      id: 'mem-rohan',
      name: 'Rohan Mehta',
      roleTitle: 'Python & Data Science Mentor',
      avatar: 'RM',
      avatarColor: 'bg-[#35B8F4] text-[#24213D]',
      bio: 'Data science researcher working with Pandas, scikit-learn, and SQL pipelines. Loves turning messy datasets into clear stories.',
      createdAt: isoOffset(createdBase, 2 * HOUR_MS),
    },
    {
      id: 'mem-ananya',
      name: 'Ananya Desai',
      roleTitle: 'Communication & Language Mentor',
      avatar: 'AD',
      avatarColor: 'bg-[#FFD45C] text-[#24213D]',
      bio: 'Debate society captain and bilingual tutor helping students ace technical demos, academic essays, and spoken Spanish.',
      createdAt: isoOffset(createdBase, 3 * HOUR_MS),
    },
  ];

  const offersRaw: Array<Omit<Offer, 'slotIds' | 'ratingTotal' | 'ratingCount'> & {
    slotOffsetsMs: number[];
  }> = [
    // Aarav Sharma (4 offers)
    {
      id: 'ofr-react-hooks',
      mentorId: 'mem-aarav',
      title: 'React Hooks & State Patterns',
      description:
        'Master custom hooks, reducer patterns, and avoiding stale closures in real-world React applications.',
      category: 'Web Development',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      createdAt: isoOffset(nowMs, -10 * DAY_MS),
      slotOffsetsMs: [50 * MINUTE_MS, 5 * HOUR_MS, 1 * DAY_MS + 3 * HOUR_MS, 3 * DAY_MS + 2 * HOUR_MS],
    },
    {
      id: 'ofr-ts-apis',
      mentorId: 'mem-aarav',
      title: 'TypeScript Type-Safe APIs',
      description:
        'Design discriminated unions, generics, and end-to-end strict TypeScript interfaces without boilerplate.',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      createdAt: isoOffset(nowMs, -9 * DAY_MS),
      slotOffsetsMs: [7 * HOUR_MS, 2 * DAY_MS + 1 * HOUR_MS, 4 * DAY_MS + 4 * HOUR_MS],
    },
    {
      id: 'ofr-tailwind-grid',
      mentorId: 'mem-aarav',
      title: 'Responsive CSS Grid & Tailwind Mastery',
      description:
        'Build clean, mobile-first SaaS dashboards and fluid card layouts quickly using Tailwind utility patterns.',
      category: 'Web Development',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: isoOffset(nowMs, -8 * DAY_MS),
      slotOffsetsMs: [45 * MINUTE_MS, 6 * HOUR_MS, 1 * DAY_MS + 5 * HOUR_MS, 5 * DAY_MS],
    },
    {
      id: 'ofr-git-workflows',
      mentorId: 'mem-aarav',
      title: 'Git Workflows & Clean Pull Requests',
      description:
        'Learn interactive rebasing, resolving merge conflicts calmly, and writing clear code review PRs.',
      category: 'Productivity',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      createdAt: isoOffset(nowMs, -7 * DAY_MS),
      slotOffsetsMs: [4 * HOUR_MS, 2 * DAY_MS + 6 * HOUR_MS],
    },

    // Priya Patel (4 offers)
    {
      id: 'ofr-figma-systems',
      mentorId: 'mem-priya',
      title: 'Figma Auto-Layout & Design Systems',
      description:
        'Structure reusable component libraries, responsive Auto-Layout frames, and consistent spacing tokens in Figma.',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      createdAt: isoOffset(nowMs, -10 * DAY_MS + HOUR_MS),
      slotOffsetsMs: [55 * MINUTE_MS, 5.5 * HOUR_MS, 1 * DAY_MS + 2 * HOUR_MS, 4 * DAY_MS + 1 * HOUR_MS],
    },
    {
      id: 'ofr-wireframing',
      mentorId: 'mem-priya',
      title: 'Mobile App Wireframing from Scratch',
      description:
        'Turn rough product ideas into clear low-fidelity mobile flows before touching pixels or code.',
      category: 'Design',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      createdAt: isoOffset(nowMs, -8 * DAY_MS + HOUR_MS),
      slotOffsetsMs: [3.5 * HOUR_MS, 2 * DAY_MS + 4 * HOUR_MS, 5 * DAY_MS + 3 * HOUR_MS],
    },
    {
      id: 'ofr-ux-audits',
      mentorId: 'mem-priya',
      title: 'UX Usability Testing & Heuristic Audits',
      description:
        'Evaluate student projects against Nielsen heuristics and run structured 20-minute user interviews.',
      category: 'Design',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      createdAt: isoOffset(nowMs, -6 * DAY_MS),
      slotOffsetsMs: [8 * HOUR_MS, 3 * DAY_MS + 3 * HOUR_MS, 6 * DAY_MS + 2 * HOUR_MS],
    },
    {
      id: 'ofr-portrait-photo',
      mentorId: 'mem-priya',
      title: 'Composition & Natural Light Portraits',
      description:
        'Capture sharp, balanced campus portraits using window light, framing rules, and simple phone or DSLR settings.',
      category: 'Photography',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: isoOffset(nowMs, -5 * DAY_MS),
      slotOffsetsMs: [6.5 * HOUR_MS, 2 * DAY_MS + 7 * HOUR_MS, 4 * DAY_MS + 6 * HOUR_MS],
    },

    // Rohan Mehta (4 offers)
    {
      id: 'ofr-pandas-cleaning',
      mentorId: 'mem-rohan',
      title: 'Python Data Cleaning with Pandas',
      description:
        'Handle missing values, group-by aggregations, and vectorized feature engineering in Jupyter notebooks.',
      category: 'Data Science',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      createdAt: isoOffset(nowMs, -9 * DAY_MS + 2 * HOUR_MS),
      slotOffsetsMs: [40 * MINUTE_MS, 6 * HOUR_MS, 1 * DAY_MS + 6 * HOUR_MS, 3 * DAY_MS + 5 * HOUR_MS],
    },
    {
      id: 'ofr-linear-algebra',
      mentorId: 'mem-rohan',
      title: 'Linear Algebra Intuition for ML',
      description:
        'Understand eigenvalues, matrix projections, and SVD geometrically so machine learning math clicks.',
      category: 'Mathematics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      createdAt: isoOffset(nowMs, -7 * DAY_MS + 3 * HOUR_MS),
      slotOffsetsMs: [9 * HOUR_MS, 2 * DAY_MS + 3 * HOUR_MS, 5 * DAY_MS + 2 * HOUR_MS],
    },
    {
      id: 'ofr-sql-joins',
      mentorId: 'mem-rohan',
      title: 'Intro to SQL Queries & Joins',
      description:
        'Write confident SELECT, INNER/LEFT JOIN, and GROUP BY queries for technical interviews and analytics.',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: isoOffset(nowMs, -6 * DAY_MS + 2 * HOUR_MS),
      slotOffsetsMs: [3 * HOUR_MS, 1 * DAY_MS + 8 * HOUR_MS, 4 * DAY_MS + 2 * HOUR_MS],
    },
    {
      id: 'ofr-neural-numpy',
      mentorId: 'mem-rohan',
      title: 'Neural Networks from Scratch in NumPy',
      description:
        'Implement forward pass, backpropagation, and gradient descent step-by-step without high-level frameworks.',
      category: 'Data Science',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      createdAt: isoOffset(nowMs, -4 * DAY_MS),
      slotOffsetsMs: [10 * HOUR_MS, 3 * DAY_MS + 7 * HOUR_MS, 6 * DAY_MS + 1 * HOUR_MS],
    },

    // Ananya Desai (4 offers)
    {
      id: 'ofr-tech-presentations',
      mentorId: 'mem-ananya',
      title: 'Confident Technical Presentations',
      description:
        'Structure crisp hackathon demos, pace your delivery, and answer tough Q&A questions with poise.',
      category: 'Communication',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      createdAt: isoOffset(nowMs, -5 * DAY_MS + 3 * HOUR_MS),
      slotOffsetsMs: [70 * MINUTE_MS, 5 * HOUR_MS, 1 * DAY_MS + 4 * HOUR_MS, 3 * DAY_MS + 4 * HOUR_MS],
    },
    {
      id: 'ofr-spanish-conv',
      mentorId: 'mem-ananya',
      title: 'Conversational Spanish for Beginners',
      description:
        'Practice everyday introductions, travel phrases, and natural pronunciation in a friendly 1-on-1 setting.',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: isoOffset(nowMs, -4 * DAY_MS + 2 * HOUR_MS),
      slotOffsetsMs: [4.5 * HOUR_MS, 2 * DAY_MS + 2 * HOUR_MS, 5 * DAY_MS + 4 * HOUR_MS],
    },
    {
      id: 'ofr-academic-writing',
      mentorId: 'mem-ananya',
      title: 'Academic Writing & Essay Structure',
      description:
        'Sharpen thesis statements, tighten paragraph transitions, and edit project reports for clarity.',
      category: 'Communication',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      createdAt: isoOffset(nowMs, -3 * DAY_MS),
      slotOffsetsMs: [5.2 * HOUR_MS, 1 * DAY_MS + 7 * HOUR_MS, 4 * DAY_MS + 5 * HOUR_MS],
    },
    {
      id: 'ofr-guitar-chords',
      mentorId: 'mem-ananya',
      title: 'Acoustic Guitar Chord Progressions',
      description:
        'Learn smooth strumming patterns, clean chord transitions, and play two popular songs in 30 minutes.',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: isoOffset(nowMs, -2 * DAY_MS),
      slotOffsetsMs: [6 * HOUR_MS, 2 * DAY_MS + 8 * HOUR_MS],
    },
  ];

  const slots: TimeSlot[] = [];
  const offers: Offer[] = offersRaw.map((raw) => {
    const offerSlots: TimeSlot[] = raw.slotOffsetsMs.map((offsetMs, idx) => ({
      id: `slt-${raw.id}-${idx + 1}`,
      offerId: raw.id,
      startTime: isoOffset(nowMs, offsetMs),
      duration: raw.duration,
      status: 'AVAILABLE',
    }));
    slots.push(...offerSlots);

    return {
      id: raw.id,
      mentorId: raw.mentorId,
      title: raw.title,
      description: raw.description,
      category: raw.category,
      level: raw.level,
      duration: raw.duration,
      creditCost: raw.creditCost,
      slotIds: offerSlots.map((s) => s.id),
      ratingTotal: 0,
      ratingCount: 0,
      createdAt: raw.createdAt,
    };
  });

  // Balanced ring of 4 historical completed & rated sessions (each 2 credits)
  // so every member has 10 starting credits, 0 active bookings, real ledger history, and initial ratings.
  const seedCompletedPairs: Array<{
    bookingId: string;
    slotId: string;
    offerId: string;
    learnerId: string;
    mentorId: string;
    skillTitle: string;
    duration: 30 | 60;
    creditCost: number;
    hoursAgo: number;
    rating: number;
  }> = [
    {
      bookingId: 'BK-SEED-001',
      slotId: 'slt-seed-1',
      offerId: 'ofr-wireframing',
      learnerId: 'mem-aarav',
      mentorId: 'mem-priya',
      skillTitle: 'Mobile App Wireframing from Scratch',
      duration: 60,
      creditCost: 2,
      hoursAgo: 48,
      rating: 5,
    },
    {
      bookingId: 'BK-SEED-002',
      slotId: 'slt-seed-2',
      offerId: 'ofr-sql-joins',
      learnerId: 'mem-priya',
      mentorId: 'mem-rohan',
      skillTitle: 'Intro to SQL Queries & Joins',
      duration: 30,
      creditCost: 2,
      hoursAgo: 38,
      rating: 5,
    },
    {
      bookingId: 'BK-SEED-003',
      slotId: 'slt-seed-3',
      offerId: 'ofr-spanish-conv',
      learnerId: 'mem-rohan',
      mentorId: 'mem-ananya',
      skillTitle: 'Conversational Spanish for Beginners',
      duration: 30,
      creditCost: 2,
      hoursAgo: 30,
      rating: 4,
    },
    {
      bookingId: 'BK-SEED-004',
      slotId: 'slt-seed-4',
      offerId: 'ofr-tailwind-grid',
      learnerId: 'mem-ananya',
      mentorId: 'mem-aarav',
      skillTitle: 'Responsive CSS Grid & Tailwind Mastery',
      duration: 30,
      creditCost: 2,
      hoursAgo: 20,
      rating: 5,
    },
  ];

  const bookings: Booking[] = [];
  const transactions: Transaction[] = [];

  for (const item of seedCompletedPairs) {
    const startIso = isoOffset(nowMs, -item.hoursAgo * HOUR_MS);
    const bookedIso = isoOffset(nowMs, -(item.hoursAgo + 12) * HOUR_MS);
    const completedIso = isoOffset(nowMs, -(item.hoursAgo - 1) * HOUR_MS);

    const historicalSlot: TimeSlot = {
      id: item.slotId,
      offerId: item.offerId,
      startTime: startIso,
      duration: item.duration,
      status: 'BOOKED',
    };
    slots.push(historicalSlot);

    const offer = offers.find((o) => o.id === item.offerId);
    if (offer) {
      offer.slotIds.push(historicalSlot.id);
      offer.ratingTotal += item.rating;
      offer.ratingCount += 1;
    }

    bookings.push({
      id: item.bookingId,
      offerId: item.offerId,
      slotId: item.slotId,
      learnerId: item.learnerId,
      mentorId: item.mentorId,
      skillTitle: item.skillTitle,
      startTime: startIso,
      duration: item.duration,
      creditCost: item.creditCost,
      status: 'COMPLETED',
      createdAt: bookedIso,
      completedAt: completedIso,
      cancelledAt: null,
      rating: item.rating,
    });

    const mentor = members.find((m) => m.id === item.mentorId)!;
    const learner = members.find((m) => m.id === item.learnerId)!;

    transactions.push(
      {
        id: `TXN-SEED-BK-${item.bookingId.slice(-3)}`,
        memberId: item.learnerId,
        type: 'BOOKING',
        amount: -item.creditCost,
        bookingId: item.bookingId,
        description: `Booked "${item.skillTitle}" with ${mentor.name}`,
        createdAt: bookedIso,
      },
      {
        id: `TXN-SEED-ERN-${item.bookingId.slice(-3)}`,
        memberId: item.mentorId,
        type: 'EARNING',
        amount: item.creditCost,
        bookingId: item.bookingId,
        description: `Earned teaching "${item.skillTitle}" to ${learner.name}`,
        createdAt: completedIso,
      },
    );
  }

  return {
    version: APP_CONFIG.storageVersion,
    activeMemberId: members[0].id,
    members,
    offers,
    slots,
    bookings,
    transactions,
  };
}
