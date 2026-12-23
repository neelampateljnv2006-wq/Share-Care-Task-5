import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';

const HERO_SLIDES = [
  {
    src: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=85',
    alt: 'Smiling children and community members sharing warm food during a humanitarian drive',
    label: 'Community Food Sharing',
    tag: 'Food for All • Illustration',
  },
  {
    src: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85',
    alt: 'Volunteers sorting donation boxes and meal supplies for local distribution',
    label: 'Volunteer-Led Drives',
    tag: 'Project SEWA • Illustration',
  },
  {
    src: 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=1200&q=85',
    alt: 'Compassionate hands reaching out in support of community welfare',
    label: 'Share Hope Together',
    tag: 'Dignity First • Illustration',
  },
  {
    src: 'https://images.unsplash.com/photo-1518398046578-8cca57782e17?auto=format&fit=crop&w=1200&q=85',
    alt: 'Warm clothing and seasonal support drive preparing essentials for families',
    label: 'Warmth for Every Season',
    tag: 'Warmth for All • Illustration',
  },
];

function SlideImage({ slide }) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-[#EADBCB] text-[#54232F] p-8 text-center"
        role="img"
        aria-label={slide.alt}
      >
        <Heart className="w-10 h-10 mb-3 text-[#D9784A]" />
        <p className="font-serif text-lg font-medium">{slide.label}</p>
        <p className="text-xs opacity-75 mt-1">InAmigos Foundation • Project SEWA</p>
      </div>
    );
  }

  return (
    <img
      src={slide.src}
      alt={slide.alt}
      onError={() => setError(true)}
      className="w-full h-full object-cover"
      draggable={false}
    />
  );
}

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  const count = HERO_SLIDES.length;

  const goNext = () => setCurrent((prev) => (prev + 1) % count);
  const goPrev = () => setCurrent((prev) => (prev - 1 + count) % count);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, count]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - (e.changedTouches[0]?.clientX ?? touchStartX.current);
    if (Math.abs(diff) > 45) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <div
      className="relative w-full max-w-md sm:max-w-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A] rounded-t-[180px] rounded-b-[28px]"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Share and Care humanitarian scenes"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Decorative offset arch outline */}
      <div
        aria-hidden="true"
        className="absolute -inset-3 sm:-inset-4 rounded-t-[180px] rounded-b-[28px] border border-[#D9784A]/40 -rotate-2 pointer-events-none"
      />

      {/* Arched Frame */}
      <div className="relative rounded-t-[180px] rounded-b-[28px] overflow-hidden shadow-2xl border-4 border-[#FFF8F0] bg-[#EADBCB] h-[380px] sm:h-[460px] lg:h-[520px]">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.label}
            aria-hidden={idx !== current}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <SlideImage slide={slide} />
          </div>
        ))}

        {/* Soft bottom gradient for readability */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#54232F]/80 via-[#54232F]/25 to-transparent z-20 pointer-events-none" />

        {/* Subtle illustration tag */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-[#FFF8F0]/90 backdrop-blur-sm border border-[#EADBCB] text-[10px] font-bold uppercase tracking-wider text-[#54232F] whitespace-nowrap shadow-sm">
          {HERO_SLIDES[current].tag}
        </div>

        {/* Prev / Next Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-[#FFF8F0]/90 hover:bg-[#54232F] text-[#54232F] hover:text-[#FFF8F0] shadow-md flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-[#FFF8F0]/90 hover:bg-[#54232F] text-[#54232F] hover:text-[#FFF8F0] shadow-md flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Dot Indicators */}
        <div className="absolute bottom-4 right-5 z-30 flex items-center gap-2">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.label}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Show slide ${idx + 1}: ${slide.label}`}
              aria-current={idx === current ? 'true' : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === current ? 'w-6 bg-[#D9784A]' : 'w-2 bg-[#FFF8F0]/70 hover:bg-[#FFF8F0]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Floating Badge */}
      <div className="absolute -bottom-5 -left-2 sm:left-4 z-30 bg-[#FFF8F0] border border-[#EADBCB] rounded-2xl px-5 py-3.5 shadow-xl flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-full bg-[#D9784A]/15 flex items-center justify-center shrink-0">
          <Heart className="w-5 h-5 text-[#D9784A] fill-[#D9784A]" />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#D9784A]">
            InAmigos Foundation
          </p>
          <p className="font-serif font-semibold text-sm text-[#54232F]">
            {HERO_SLIDES[current].label}
          </p>
        </div>
      </div>
    </div>
  );
}
