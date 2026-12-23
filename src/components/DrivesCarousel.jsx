import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Camera, Utensils, Shirt, Users, Sparkles } from 'lucide-react';

const HIGHLIGHTS = [
  {
    title: 'Weekend Community Meal Plan',
    category: 'Food for All',
    icon: Utensils,
    image:
      'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80',
    desc: 'Freshly cooked vegetarian meals planned for daily-wage families and shelter homes.',
    tag: 'Campaign Illustration • Official Photo Pending',
  },
  {
    title: 'Winter Blanket & Sweater Drive',
    category: 'Warmth for All',
    icon: Shirt,
    image:
      'https://images.unsplash.com/photo-1518398046578-8cca57782e17?auto=format&fit=crop&w=900&q=80',
    desc: 'Clean, sorted warm garments and blankets gathered to protect vulnerable households.',
    tag: 'Campaign Illustration • Official Photo Pending',
  },
  {
    title: 'Volunteer Sorting & Packing Hub',
    category: 'Project SEWA',
    icon: Users,
    image:
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=80',
    desc: 'Youth and neighborhood volunteers working together to organize ration and clothing kits.',
    tag: 'Campaign Illustration • Official Photo Pending',
  },
  {
    title: 'Zero-Waste Food Rescue Awareness',
    category: 'Surplus Rescue',
    icon: Sparkles,
    image:
      'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=900&q=80',
    desc: 'Encouraging events, hostels, and homes to redirect safe surplus food with dignity.',
    tag: 'Campaign Illustration • Official Photo Pending',
  },
];

function HighlightCard({ item }) {
  const [error, setError] = useState(false);
  const Icon = item.icon;

  return (
    <article className="h-full rounded-[28px] bg-[#EADBCB]/35 border border-[#EADBCB] overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col">
      <div className="relative h-52 bg-[#EADBCB] overflow-hidden">
        {error ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#54232F] p-6 text-center">
            <Camera className="w-8 h-8 text-[#D9784A] mb-2" />
            <p className="font-serif font-semibold text-sm">{item.title}</p>
          </div>
        ) : (
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            onError={() => setError(true)}
            className="w-full h-full object-cover"
          />
        )}
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FFF8F0]/95 text-[#54232F] text-[10px] font-bold uppercase tracking-wider shadow-sm">
          {item.tag}
        </span>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#D9784A]">
            <Icon className="w-3.5 h-3.5" />
            {item.category}
          </div>
          <h4 className="font-serif text-xl font-bold text-[#54232F]">{item.title}</h4>
          <p className="text-sm text-[#292525]/80 leading-relaxed">{item.desc}</p>
        </div>
      </div>
    </article>
  );
}

export default function DrivesCarousel() {
  const scrollerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToSlide = (idx) => {
    const clamped = (idx + HIGHLIGHTS.length) % HIGHLIGHTS.length;
    setActiveIndex(clamped);
    const container = scrollerRef.current;
    if (!container) return;
    const card = container.children[clamped];
    if (card) {
      container.scrollTo({
        left: card.offsetLeft - container.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="pt-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9784A]">
            On-Ground Highlights
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#54232F]">
            Drives &amp; Community Moments
          </h3>
          <p className="text-xs sm:text-sm text-[#292525]/70">
            Preview cards use clearly labeled campaign illustrations until official field photos are
            uploaded.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex - 1)}
            aria-label="Previous drive highlight"
            className="w-10 h-10 rounded-full bg-[#EADBCB]/60 hover:bg-[#54232F] text-[#54232F] hover:text-[#FFF8F0] transition-colors flex items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex + 1)}
            aria-label="Next drive highlight"
            className="w-10 h-10 rounded-full bg-[#54232F] hover:bg-[#D9784A] text-[#FFF8F0] transition-colors flex items-center justify-center"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Horizontal smooth snap carousel */}
      <div
        ref={scrollerRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 scroll-smooth"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#D9784A #EADBCB' }}
        onScroll={(e) => {
          const el = e.currentTarget;
          const cardWidth = el.firstChild?.offsetWidth || 320;
          const idx = Math.round(el.scrollLeft / (cardWidth + 20));
          if (idx >= 0 && idx < HIGHLIGHTS.length && idx !== activeIndex) {
            setActiveIndex(idx);
          }
        }}
      >
        {HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className="snap-start shrink-0 w-[85%] sm:w-[48%] lg:w-[32%]"
          >
            <HighlightCard item={item} />
          </div>
        ))}
      </div>

      {/* Indicator Dots */}
      <div className="flex items-center justify-center gap-2">
        {HIGHLIGHTS.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            onClick={() => scrollToSlide(idx)}
            aria-label={`Go to highlight ${idx + 1}: ${item.title}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === activeIndex ? 'w-7 bg-[#54232F]' : 'w-2 bg-[#D9784A]/40 hover:bg-[#D9784A]'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
