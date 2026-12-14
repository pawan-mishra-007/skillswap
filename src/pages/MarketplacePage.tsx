import { useMemo, useState } from 'react';
import {
  Clock,
  Coins,
  FilterX,
  Search,
  Star,
  Users,
} from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { BookingModal } from '../features/booking/BookingModal';
import {
  getOfferAvailableSlots,
  getOfferAverageRating,
} from '../services/offerService';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  type Offer,
} from '../types';
import { getCategoryBadgeVariant } from '../utils/categoryTheme';

type SortOption =
  | 'default'
  | 'cost-asc'
  | 'cost-desc'
  | 'rating-desc'
  | 'rating-asc';

export function MarketplacePage() {
  const data = useSkillSwapStore((s) => s.data);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [activeOffer, setActiveOffer] = useState<Offer | null>(null);

  const memberById = useMemo(() => {
    const map = new Map(data.members.map((m) => [m.id, m]));
    return map;
  }, [data.members]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = data.offers.filter((offer) => {
      const mentor = memberById.get(offer.mentorId);
      const matchesSearch =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        (mentor?.name.toLowerCase().includes(q) ?? false);

      const matchesCategory =
        selectedCategory === 'ALL' || offer.category === selectedCategory;

      const matchesLevel =
        selectedLevel === 'ALL' || offer.level === selectedLevel;

      return matchesSearch && matchesCategory && matchesLevel;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
      if (sortBy === 'rating-desc') {
        const diff = getOfferAverageRating(b) - getOfferAverageRating(a);
        return diff !== 0 ? diff : b.ratingCount - a.ratingCount;
      }
      if (sortBy === 'rating-asc') {
        return getOfferAverageRating(a) - getOfferAverageRating(b);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [data.offers, memberById, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'ALL' ||
    selectedLevel !== 'ALL' ||
    sortBy !== 'default';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedLevel('ALL');
    setSortBy('default');
  };

  return (
    <div className="space-y-6">
      {/* Search, Filter & Sort Toolbar */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7047EB]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by skill title or mentor name..."
                aria-label="Search by skill title or mentor name"
                className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] pr-3 pl-10 text-sm text-[#24213D] placeholder:text-[#524E6E]/70 focus:border-[#7047EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
                className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-3 text-sm font-medium text-[#24213D] focus:border-[#7047EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20"
              >
                <option value="ALL">All Categories</option>
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                aria-label="Filter by skill level"
                className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-3 text-sm font-medium text-[#24213D] focus:border-[#7047EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20"
              >
                <option value="ALL">All Levels</option>
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort offers"
                className="h-10 w-full rounded-[12px] border border-[#DDD6FA] bg-[#FAF9FF] px-3 text-sm font-medium text-[#24213D] focus:border-[#7047EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20"
              >
                <option value="default">Sort: Newest</option>
                <option value="cost-asc">Cost: Low to High</option>
                <option value="cost-desc">Cost: High to Low</option>
                <option value="rating-desc">Rating: High to Low</option>
                <option value="rating-asc">Rating: Low to High</option>
              </select>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#524E6E]">
            <span>
              Showing <strong className="text-[#24213D]">{filteredOffers.length}</strong> of{' '}
              {data.offers.length} skill offers
            </span>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <FilterX className="h-3.5 w-3.5 text-[#FF647C]" />
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <Card>
          <CardContent className="py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1EDFF] text-[#7047EB]">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-heading mt-3 text-base font-bold text-[#24213D]">
              No matching skill offers found
            </h3>
            <p className="mt-1 text-sm text-[#524E6E]">
              Try adjusting your search keywords, category, or level filters.
            </p>
            <Button variant="secondary" className="mt-4" onClick={clearFilters}>
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer) => {
            const mentor = memberById.get(offer.mentorId);
            const openSlots = getOfferAvailableSlots(
              offer.id,
              data.slots,
              data.bookings,
            );
            const isFullyBooked = openSlots.length === 0;
            const isOwnOffer = offer.mentorId === data.activeMemberId;
            const avgRating = getOfferAverageRating(offer);

            return (
              <Card
                key={offer.id}
                className="flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-lg"
              >
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant={getCategoryBadgeVariant(offer.category)}>
                        {offer.category}
                      </Badge>
                      <Badge variant="neutral">{offer.level}</Badge>
                      {isFullyBooked && <Badge variant="coral">FULLY BOOKED</Badge>}
                      {isOwnOffer && <Badge variant="yellow">Your Offer</Badge>}
                    </div>
                    <div className="inline-flex shrink-0 items-center gap-1 rounded-[10px] border border-[#F5C542] bg-[#FFD45C] px-2.5 py-1 text-xs font-extrabold text-[#24213D]">
                      <Coins className="h-3.5 w-3.5" />
                      {offer.creditCost} cr
                    </div>
                  </div>

                  <h3 className="font-heading mt-3.5 text-base font-bold text-[#24213D]">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#524E6E]">
                    {offer.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2.5 border-t border-[#F1EDFF] pt-3.5">
                    <Avatar
                      initials={mentor?.avatar ?? 'M'}
                      colorClass={mentor?.avatarColor}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#24213D]">
                        {mentor?.name ?? 'Mentor'}
                      </p>
                      <p className="truncate text-[11px] font-medium text-[#524E6E]">
                        {mentor?.roleTitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-[#24213D]">
                      <Star className="h-3.5 w-3.5 fill-[#FFD45C] text-[#E5A800]" />
                      {offer.ratingCount > 0 ? (
                        <span>
                          {avgRating}{' '}
                          <span className="font-medium text-[#524E6E]">
                            ({offer.ratingCount})
                          </span>
                        </span>
                      ) : (
                        <span className="font-semibold text-[#7047EB]">New</span>
                      )}
                    </div>
                  </div>
                </CardContent>

                <div className="flex items-center justify-between rounded-b-[16px] border-t border-[#F1EDFF] bg-[#FAF9FF] px-5 py-3.5">
                  <div className="flex items-center gap-3 text-xs text-[#524E6E]">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5 text-[#7047EB]" />
                      {offer.duration} min
                    </span>
                    <span
                      className={
                        isFullyBooked
                          ? 'font-bold text-[#B82843]'
                          : 'font-bold text-[#0B6794]'
                      }
                    >
                      {isFullyBooked
                        ? '0 slots left'
                        : `${openSlots.length} slot${openSlots.length === 1 ? '' : 's'} open`}
                    </span>
                  </div>

                  <Button
                    size="sm"
                    disabled={isFullyBooked}
                    variant={isOwnOffer ? 'outline' : 'primary'}
                    onClick={() => setActiveOffer(offer)}
                  >
                    {isFullyBooked
                      ? 'Fully Booked'
                      : isOwnOffer
                        ? 'View Offer'
                        : 'Select Slot'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {activeOffer && (
        <BookingModal
          key={activeOffer.id}
          offer={activeOffer}
          onClose={() => setActiveOffer(null)}
        />
      )}
    </div>
  );
}
