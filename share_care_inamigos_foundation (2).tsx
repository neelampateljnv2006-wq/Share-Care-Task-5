import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  HandHeart,
  Utensils,
  Shirt,
  Users,
  Menu,
  X,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Linkedin,
  Twitter,
  MessageSquareHeart,
  Calendar,
  Target,
  ShieldCheck,
  Info,
  Send,
  Quote
} from 'lucide-react';

// ============================================================================
// DESIGN TOKENS & CONSTANTS
// ============================================================================
const COLORS = {
  cream: '#FFF8F0',
  maroon: '#54232F',
  terracotta: '#D9784A',
  beige: '#EADBCB',
  charcoal: '#292525',
};

const IMAGES = {
  heroFood:
    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=85',
  storyCommunity:
    'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85',
  foodInitiative:
    'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=1200&q=85',
  warmthInitiative:
    'https://images.unsplash.com/photo-1518398046578-8cca57782e17?auto=format&fit=crop&w=1200&q=85',
};

const INITIAL_KINDNESS_NOTES = [
  {
    id: 'seed-1',
    name: 'Ananya Sharma',
    message:
      'A single warm meal shared with love can turn someone’s hardest day into a moment of hope. Grateful for initiatives like Project SEWA.',
    date: 'Sample Note • Inspiration',
    isSample: true,
    accent: 'bg-[#FFF8F0]',
  },
  {
    id: 'seed-2',
    name: 'Rohan Verma',
    message:
      'Clearing out winter clothes we no longer wear and giving them to someone in need is the simplest form of humanity. Let’s waste less and care more.',
    date: 'Sample Note • Inspiration',
    isSample: true,
    accent: 'bg-[#EADBCB]/50',
  },
  {
    id: 'seed-3',
    name: 'Meera Nair',
    message:
      'Kindness doesn’t require grand gestures—just an open heart and a willing pair of hands. Proud to stand behind Share & Care.',
    date: 'Sample Note • Inspiration',
    isSample: true,
    accent: 'bg-[#FFF8F0]',
  },
];

// ============================================================================
// CUSTOM HOOKS: Scroll Reveal & Animated Counter
// ============================================================================
function useInView(options = { threshold: 0.15 }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(node);
      }
    }, options);
    observer.observe(node);
    return () => observer.disconnect();
  }, [options.threshold]);

  return [ref, isVisible];
}

function AnimatedCounter({ target, suffix = '', duration = 1800, trigger }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let startTime = null;
    let frameId;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration, trigger]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

// Reusable Image with Graceful Fallback
function EditorialImage({ src, alt, className = '', fallbackLabel = 'Share & Care Community' }) {
  const [error, setError] = useState(false);
  if (error) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EADBCB] text-[#54232F] p-8 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Heart className="w-10 h-10 mb-3 text-[#D9784A]" />
        <p className="font-serif text-lg font-medium">{fallbackLabel}</p>
        <p className="text-xs opacity-75 mt-1">InAmigos Foundation • Project SEWA</p>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setError(true)}
      className={`object-cover ${className}`}
    />
  );
}

// Reusable Scroll Reveal Wrapper
function Reveal({ children, className = '', delay = 0 }) {
  const [ref, isVisible] = useInView({ threshold: 0.1 });
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
}

// ============================================================================
// 1. NAVBAR COMPONENT
// ============================================================================
function Navbar({ onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', id: 'home' },
    { label: 'Our Story', id: 'story' },
    { label: 'Initiatives', id: 'initiatives' },
    { label: 'Impact', id: 'impact' },
    { label: 'Get Involved', id: 'get-involved' },
    { label: 'Kindness Wall', id: 'kindness-wall' },
    { label: 'Contact', id: 'contact' },
  ];

  const handleLinkClick = (id) => {
    setIsOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FFF8F0]/95 backdrop-blur-md shadow-sm border-b border-[#EADBCB]'
          : 'bg-[#FFF8F0] border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <button
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A] rounded-lg"
            aria-label="Go to Share & Care home"
          >
            <div className="w-11 h-11 rounded-full bg-[#54232F] flex items-center justify-center shadow-md group-hover:bg-[#D9784A] transition-colors">
              <HandHeart className="w-5 h-5 text-[#FFF8F0]" />
            </div>
            <div>
              <div className="font-serif font-bold text-lg sm:text-xl leading-none text-[#54232F] tracking-tight">
                SHARE &amp; CARE
              </div>
              <div className="text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-[#D9784A] mt-1">
                InAmigos Foundation • Project SEWA
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-6" aria-label="Primary Navigation">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className="text-sm font-medium text-[#292525] hover:text-[#D9784A] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#D9784A] hover:after:w-full after:transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A] rounded"
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => handleLinkClick('get-involved')}
              className="ml-2 px-5 py-2.5 rounded-full bg-[#54232F] text-[#FFF8F0] text-sm font-semibold hover:bg-[#D9784A] transition-all shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
            >
              Support Now
            </button>
          </nav>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="xl:hidden p-2 rounded-lg text-[#54232F] hover:bg-[#EADBCB]/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`xl:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-[500px] border-t border-[#EADBCB]' : 'max-h-0'
        } bg-[#FFF8F0]`}
      >
        <nav className="px-4 py-4 space-y-1" aria-label="Mobile Navigation">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className="w-full text-left px-4 py-3 rounded-xl text-base font-medium text-[#292525] hover:bg-[#EADBCB]/50 hover:text-[#54232F] transition-colors"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 px-2">
            <button
              onClick={() => handleLinkClick('get-involved')}
              className="w-full py-3 rounded-full bg-[#54232F] text-[#FFF8F0] text-base font-semibold hover:bg-[#D9784A] transition-colors shadow-sm"
            >
              Support Now
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

// ============================================================================
// 2. HERO SECTION
// ============================================================================
function Hero({ onSupportClick, onVolunteerClick }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#FFF8F0] pt-10 pb-20 lg:pt-16 lg:pb-28"
    >
      {/* Subtle decorative warm blob */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#EADBCB]/60 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 -left-24 w-80 h-80 rounded-full bg-[#D9784A]/10 blur-3xl pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6 space-y-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EADBCB]/70 border border-[#D9784A]/30 text-[#54232F] text-xs font-semibold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#D9784A]" />
              Don&apos;t Waste. Share Hope.
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#54232F] leading-[1.12] tracking-tight">
              A Little Kindness Can{' '}
              <span className="text-[#D9784A] italic font-medium">Change a Life.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#292525]/85 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Through <strong>Project SEWA</strong> by <strong>InAmigos Foundation</strong>, we
              bridge the gap between surplus and scarcity—rescuing wholesome food and gathering
              warm clothing to bring dignity and comfort to underprivileged communities across India.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onSupportClick}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#54232F] text-[#FFF8F0] font-semibold text-sm sm:text-base shadow-lg hover:bg-[#D9784A] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
              >
                Support Our Mission
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onVolunteerClick}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-transparent border-2 border-[#54232F] text-[#54232F] font-semibold text-sm sm:text-base hover:bg-[#54232F] hover:text-[#FFF8F0] transition-all flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
              >
                Become a Volunteer
              </button>
            </div>

            {/* Subtle Trust Strip */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-[#292525]/70 font-medium">
              <span className="flex items-center gap-1.5">
                <Utensils className="w-4 h-4 text-[#D9784A]" /> Meal Sharing Drives
              </span>
              <span className="flex items-center gap-1.5">
                <Shirt className="w-4 h-4 text-[#D9784A]" /> Clothing &amp; Blankets
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#D9784A]" /> Community Volunteers
              </span>
            </div>
          </div>

          {/* Right Arched / Curved Emotional Photography */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md sm:max-w-lg">
              {/* Decorative offset arch outline */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 sm:-inset-4 rounded-t-[180px] rounded-b-[28px] border border-[#D9784A]/40 -rotate-2 pointer-events-none"
              />
              <div className="relative rounded-t-[180px] rounded-b-[28px] overflow-hidden shadow-2xl border-4 border-[#FFF8F0] bg-[#EADBCB]">
                <EditorialImage
                  src={IMAGES.heroFood}
                  alt="Smiling children and community members sharing warm food during a humanitarian drive"
                  fallbackLabel="Community Food Sharing"
                  className="w-full h-[380px] sm:h-[460px] lg:h-[520px]"
                />
                {/* Soft bottom gradient for readability */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#54232F]/70 to-transparent" />
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-5 -left-2 sm:left-4 bg-[#FFF8F0] border border-[#EADBCB] rounded-2xl px-5 py-3.5 shadow-xl flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#D9784A]/15 flex items-center justify-center shrink-0">
                  <Heart className="w-5 h-5 text-[#D9784A] fill-[#D9784A]" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#D9784A]">
                    InAmigos Foundation
                  </p>
                  <p className="font-serif font-semibold text-sm text-[#54232F]">
                    Project SEWA Initiative
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 3. OUR STORY SECTION
// ============================================================================
function Story() {
  return (
    <section id="story" className="py-20 lg:py-28 bg-[#EADBCB]/35 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Image Column */}
          <Reveal className="lg:col-span-5 order-2 lg:order-1">
            <div className="relative">
              <div className="rounded-[32px] rounded-tr-[140px] overflow-hidden shadow-xl border-4 border-[#FFF8F0]">
                <EditorialImage
                  src={IMAGES.storyCommunity}
                  alt="Volunteers preparing food and donation kits for community distribution"
                  fallbackLabel="Project SEWA Volunteers"
                  className="w-full h-[380px] sm:h-[460px]"
                />
              </div>
              <div className="mt-6 p-6 rounded-2xl bg-[#54232F] text-[#FFF8F0] shadow-lg relative">
                <Quote className="w-8 h-8 text-[#D9784A] opacity-80 mb-2" />
                <p className="font-serif text-xl sm:text-2xl italic leading-snug">
                  &ldquo;Don&apos;t Waste. Share Hope.&rdquo;
                </p>
                <p className="text-xs uppercase tracking-widest text-[#EADBCB] mt-3">
                  — Core Philosophy of Share &amp; Care
                </p>
              </div>
            </div>
          </Reveal>

          {/* Copy Column */}
          <Reveal delay={150} className="lg:col-span-7 order-1 lg:order-2 space-y-6">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#D9784A]">
              Our Story &amp; Purpose
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#54232F] leading-tight">
              Why Food Security &amp; Warmth Matter Today
            </h2>
            <p className="text-[#292525]/85 text-base sm:text-lg leading-relaxed">
              Every day, countless households struggle to afford a single nutritious meal or
              adequate clothing to face changing seasons—while surplus food and wearable garments go
              unused elsewhere. This gap isn&apos;t just a resource challenge; it is an invitation
              to act with compassion.
            </p>

            {/* Project SEWA Spotlight Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] shadow-sm space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D9784A]" />
                <h3 className="font-serif text-xl font-bold text-[#54232F]">
                  Introducing Project SEWA by InAmigos Foundation
                </h3>
              </div>
              <p className="text-[#292525]/80 leading-relaxed text-sm sm:text-base">
                <strong>Project SEWA</strong> is the community-service heartbeat of{' '}
                <strong>InAmigos Foundation</strong>. Rooted in empathy and everyday action, the{' '}
                <em>Share &amp; Care</em> campaign mobilizes citizens, families, and volunteers to
                collect, sort, and respectfully distribute meals, clothing, and winter essentials to
                communities in need.
              </p>
            </div>

            {/* Key Value Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {[
                {
                  title: 'Dignity First',
                  desc: 'Every meal and garment is shared with respect and genuine warmth.',
                },
                {
                  title: 'Zero Waste Mindset',
                  desc: 'Redirecting surplus resources to where they create real comfort.',
                },
                {
                  title: 'People Powered',
                  desc: 'Driven by volunteers who believe small actions build stronger communities.',
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="p-5 rounded-2xl bg-[#FFF8F0]/80 border border-[#EADBCB]/80 hover:border-[#D9784A]/50 transition-colors"
                >
                  <h4 className="font-serif font-bold text-[#54232F] text-base mb-1.5">
                    {pillar.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#292525]/75 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 4. FOOD & CLOTHING INITIATIVES
// ============================================================================
function Initiatives({ onSelectContribution }) {
  return (
    <section id="initiatives" className="py-20 lg:py-28 bg-[#FFF8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        {/* Section Intro */}
        <Reveal className="text-center max-w-2xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9784A]">
            Our Core Initiatives
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#54232F]">
            Nourishing Bodies, Offering Warmth
          </h2>
          <p className="text-[#292525]/80 text-base sm:text-lg">
            Two focused pathways under Share &amp; Care designed to meet immediate human needs with
            compassion and accountability.
          </p>
        </Reveal>

        {/* Initiative 1: Food for All */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <div className="relative rounded-[32px] rounded-bl-[120px] overflow-hidden shadow-xl border border-[#EADBCB]">
              <EditorialImage
                src={IMAGES.foodInitiative}
                alt="Warm meal distribution and community food support"
                fallbackLabel="Food for All Drive"
                className="w-full h-[340px] sm:h-[420px]"
              />
              <div className="absolute top-5 left-5 px-4 py-1.5 rounded-full bg-[#FFF8F0]/95 text-[#54232F] text-xs font-bold flex items-center gap-1.5 shadow">
                <Utensils className="w-3.5 h-3.5 text-[#D9784A]" /> Pillar 01
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[#54232F]">
              Food for All
            </h3>
            <p className="text-[#292525]/85 text-base sm:text-lg leading-relaxed">
              No one should go to sleep hungry. Our Food for All drives focus on collecting fresh,
              wholesome meals and dry ration essentials, rescuing safe surplus food, and distributing
              nourishing plates directly to daily-wage families, shelters, and underserved areas.
            </p>
            <ul className="space-y-3 text-sm sm:text-base text-[#292525]/85">
              {[
                'Freshly cooked community meal distribution plans',
                'Dry ration kits for families facing food insecurity',
                'Surplus food rescue awareness & zero-waste advocacy',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#D9784A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <button
                onClick={() => onSelectContribution('Donate Food')}
                className="px-7 py-3.5 rounded-full bg-[#D9784A] text-[#FFF8F0] font-semibold text-sm hover:bg-[#54232F] transition-colors shadow-md inline-flex items-center gap-2"
              >
                Pledge Food Support
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Reveal>

        {/* Initiative 2: Warmth for All (Visually Distinct Maroon Accent Block) */}
        <Reveal className="rounded-[36px] bg-[#54232F] text-[#FFF8F0] overflow-hidden shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 space-y-6 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF8F0]/10 border border-[#FFF8F0]/20 text-[#EADBCB] text-xs font-bold uppercase tracking-wider">
                <Shirt className="w-3.5 h-3.5 text-[#D9784A]" /> Pillar 02
              </div>
              <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFF8F0]">
                Warmth for All
              </h3>
              <p className="text-[#EADBCB] text-base sm:text-lg leading-relaxed">
                Clean, wearable clothing protects dignity as much as it protects from the weather.
                Warmth for All organizes seasonal clothing collections, children&apos;s apparel
                sorting, and winter blanket distribution drives for vulnerable communities.
              </p>
              <ul className="space-y-3 text-sm sm:text-base text-[#FFF8F0]/90">
                {[
                  'Winter wear, sweaters, shawls & blanket donation drives',
                  'Carefully sorted everyday clothing for adults and children',
                  'Neighborhood collection points coordinated by volunteers',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#D9784A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <button
                  onClick={() => onSelectContribution('Donate Clothes')}
                  className="px-7 py-3.5 rounded-full bg-[#FFF8F0] text-[#54232F] font-semibold text-sm hover:bg-[#D9784A] hover:text-[#FFF8F0] transition-colors shadow-md inline-flex items-center gap-2"
                >
                  Donate Warmth &amp; Clothes
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 h-full order-1 lg:order-2">
              <EditorialImage
                src={IMAGES.warmthInitiative}
                alt="Clothing and blanket donation drive bringing warmth to families"
                fallbackLabel="Warmth for All Drive"
                className="w-full h-[320px] sm:h-[400px] lg:h-full min-h-[380px]"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ============================================================================
// 5. OUR IMPACT DASHBOARD (Strict Transparency: Historical vs. Targets)
// ============================================================================
function ImpactDashboard() {
  const [activeTab, setActiveTab] = useState('targets');
  const [ref, isVisible] = useInView({ threshold: 0.15 });

  const targets = [
    {
      label: 'Proposed Meal Target',
      value: 10000,
      suffix: '+',
      sub: 'Target nutritious meals to share',
      icon: Utensils,
      progress: 0,
    },
    {
      label: 'Clothing Kit Target',
      value: 3500,
      suffix: '+',
      sub: 'Target garments & winter blankets',
      icon: Shirt,
      progress: 0,
    },
    {
      label: 'Volunteer Target',
      value: 200,
      suffix: '+',
      sub: 'Target active community hands',
      icon: Users,
      progress: 0,
    },
    {
      label: 'Distribution Drives',
      value: 15,
      suffix: '+',
      sub: 'Planned city & outreach drives',
      icon: Calendar,
      progress: 0,
    },
  ];

  const monthlyPlan = [
    { month: 'Phase 1', meals: 1500, clothes: 500 },
    { month: 'Phase 2', meals: 2500, clothes: 900 },
    { month: 'Phase 3', meals: 3000, clothes: 1100 },
    { month: 'Phase 4', meals: 3000, clothes: 1000 },
  ];

  return (
    <section id="impact" ref={ref} className="py-20 lg:py-28 bg-[#EADBCB]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9784A]">
              Transparency Dashboard
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#54232F]">
              Our Impact &amp; Campaign Targets
            </h2>
            <p className="text-[#292525]/80 text-sm sm:text-base">
              Integrity is central to humanitarian work. We clearly separate{' '}
              <strong>verified historical data</strong> from{' '}
              <strong>proposed future targets</strong> so our supporters always know what is planned
              versus what is officially audited.
            </p>
          </div>

          {/* Toggle */}
          <div className="inline-flex p-1.5 rounded-full bg-[#FFF8F0] border border-[#EADBCB] shadow-sm self-start">
            <button
              onClick={() => setActiveTab('targets')}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'targets'
                  ? 'bg-[#54232F] text-[#FFF8F0] shadow'
                  : 'text-[#54232F] hover:bg-[#EADBCB]/50'
              }`}
            >
              <Target className="w-4 h-4" /> Proposed Targets
            </button>
            <button
              onClick={() => setActiveTab('verified')}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'verified'
                  ? 'bg-[#54232F] text-[#FFF8F0] shadow'
                  : 'text-[#54232F] hover:bg-[#EADBCB]/50'
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Verified Impact
            </button>
          </div>
        </div>

        {/* View 1: Proposed Targets */}
        {activeTab === 'targets' ? (
          <div className="space-y-8">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF8F0] border border-[#D9784A]/30 text-sm text-[#54232F]">
              <Info className="w-5 h-5 text-[#D9784A] shrink-0 mt-0.5" />
              <p>
                <strong>Transparency Note:</strong> The figures below represent{' '}
                <em>proposed campaign target benchmarks</em> for Share &amp; Care, not completed
                historical achievements.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {targets.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="p-6 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#EADBCB]/60 flex items-center justify-center mb-5 text-[#54232F]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#D9784A] mb-1">
                      Proposed Goal
                    </div>
                    <div className="font-serif text-3xl sm:text-4xl font-bold text-[#54232F]">
                      <AnimatedCounter target={stat.value} suffix={stat.suffix} trigger={isVisible} />
                    </div>
                    <p className="font-semibold text-sm text-[#292525] mt-1">{stat.label}</p>
                    <p className="text-xs text-[#292525]/65 mt-1">{stat.sub}</p>
                    {/* Progress Bar Placeholder */}
                    <div className="mt-4 pt-3 border-t border-[#EADBCB]/60">
                      <div className="flex justify-between text-[11px] font-medium text-[#292525]/70 mb-1.5">
                        <span>Campaign Progress</span>
                        <span>Awaiting Live Data</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#EADBCB] overflow-hidden">
                        <div className="h-full w-2 bg-[#D9784A]/50 rounded-full" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Visual Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Bar Chart: Phased Distribution Plan */}
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#54232F]">
                      Phased Target Distribution Plan
                    </h3>
                    <p className="text-xs text-[#292525]/65 mt-0.5">
                      Illustrative rollout goals across 4 campaign phases
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-medium text-[#292525]/80">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-[#54232F]" /> Meals
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-[#D9784A]" /> Clothing Kits
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4 sm:gap-8 items-end h-52 pt-4">
                  {monthlyPlan.map((item) => {
                    const mealHeight = Math.round((item.meals / 3200) * 100);
                    const clothHeight = Math.round((item.clothes / 3200) * 100);
                    return (
                      <div key={item.month} className="flex flex-col items-center h-full justify-end">
                        <div className="flex items-end gap-1.5 sm:gap-2.5 h-40 w-full justify-center">
                          <div
                            className="w-5 sm:w-8 rounded-t-lg bg-[#54232F] transition-all duration-700"
                            style={{ height: isVisible ? `${mealHeight}%` : '4%' }}
                            title={`Target: ${item.meals} Meals`}
                          />
                          <div
                            className="w-5 sm:w-8 rounded-t-lg bg-[#D9784A] transition-all duration-700"
                            style={{ height: isVisible ? `${clothHeight}%` : '4%' }}
                            title={`Target: ${item.clothes} Clothing Kits`}
                          />
                        </div>
                        <span className="text-xs font-semibold text-[#54232F] mt-3">
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Donut Chart: Target Resource Allocation */}
              <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#54232F]">
                    Proposed Resource Focus
                  </h3>
                  <p className="text-xs text-[#292525]/65 mt-0.5">
                    Target allocation across campaign pillars
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-6 my-6">
                  <div className="relative w-40 h-40 shrink-0">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#EADBCB"
                        strokeWidth="4"
                      />
                      {/* Food 55% */}
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#54232F"
                        strokeWidth="4"
                        strokeDasharray="55 45"
                        strokeDashoffset="0"
                      />
                      {/* Clothing 30% */}
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#D9784A"
                        strokeWidth="4"
                        strokeDasharray="30 70"
                        strokeDashoffset="-55"
                      />
                      {/* Logistics/Outreach 15% */}
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#9C6B6E"
                        strokeWidth="4"
                        strokeDasharray="15 85"
                        strokeDashoffset="-85"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-serif font-bold text-lg text-[#54232F]">100%</span>
                      <span className="text-[10px] uppercase tracking-wider text-[#292525]/60">
                        Planned
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm w-full">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#292525]/85">
                        <span className="w-3 h-3 rounded-full bg-[#54232F]" /> Food for All
                      </span>
                      <span className="font-bold text-[#54232F]">55%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#292525]/85">
                        <span className="w-3 h-3 rounded-full bg-[#D9784A]" /> Warmth for All
                      </span>
                      <span className="font-bold text-[#54232F]">30%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#292525]/85">
                        <span className="w-3 h-3 rounded-full bg-[#9C6B6E]" /> Outreach &amp; Drives
                      </span>
                      <span className="font-bold text-[#54232F]">15%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* View 2: Verified Historical Impact (Honest Placeholder) */
          <div className="p-8 sm:p-12 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] shadow-sm text-center max-w-3xl mx-auto space-y-5">
            <div className="w-16 h-16 rounded-full bg-[#EADBCB]/70 flex items-center justify-center mx-auto text-[#54232F]">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#54232F]">
              Awaiting Official Verified Data
            </h3>
            <p className="text-[#292525]/80 text-sm sm:text-base leading-relaxed">
              InAmigos Foundation &amp; Project SEWA are committed to honest reporting. No
              unverified or invented statistics are displayed here. Once official campaign audits
              and field distribution counts are provided, this section will reflect verified
              historical milestones.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EADBCB]/50 text-[#54232F] text-xs font-semibold">
              Status: Official Verified Impact Metrics — Placeholder
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================================
// 6. GET INVOLVED SECTION
// ============================================================================
function GetInvolved({ selectedType, setSelectedType }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    contributionType: selectedType || 'Donate Food',
    city: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedPreview, setSubmittedPreview] = useState(null);

  useEffect(() => {
    if (selectedType) {
      setFormData((prev) => ({ ...prev, contributionType: selectedType }));
    }
  }, [selectedType]);

  const cards = [
    {
      title: 'Donate Food',
      desc: 'Share dry rations, sponsor warm meal kits, or coordinate safe surplus food pickups.',
      icon: Utensils,
      badge: 'Food for All',
    },
    {
      title: 'Donate Clothes',
      desc: 'Contribute clean everyday apparel, winter jackets, shawls, and warm blankets.',
      icon: Shirt,
      badge: 'Warmth for All',
    },
    {
      title: 'Become a Volunteer',
      desc: 'Join our on-ground drives to pack, sort, and deliver hope directly to families.',
      icon: Users,
      badge: 'Project SEWA',
    },
  ];

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required.';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required.';
    } else if (formData.phone.replace(/\D/g, '').length < 10) {
      newErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!formData.city.trim()) newErrors.city = 'City or location is required.';
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmittedPreview(null);
      return;
    }
    setErrors({});
    setSubmittedPreview({ ...formData });
  };

  return (
    <section id="get-involved" className="py-20 lg:py-28 bg-[#FFF8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto space-y-4 mb-14">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9784A]">
            Join the Movement
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#54232F]">
            How You Can Share Hope
          </h2>
          <p className="text-[#292525]/80 text-base sm:text-lg">
            Choose a pathway below to pledge your support. Every thoughtful contribution helps bring
            warmth and nourishment closer to those who need it most.
          </p>
        </Reveal>

        {/* 3 Interactive Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {cards.map((card) => {
            const Icon = card.icon;
            const isActive = formData.contributionType === card.title;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => {
                  setSelectedType(card.title);
                  setFormData((prev) => ({ ...prev, contributionType: card.title }));
                  setSubmittedPreview(null);
                }}
                className={`text-left p-7 rounded-3xl border-2 transition-all duration-300 flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A] ${
                  isActive
                    ? 'bg-[#54232F] border-[#54232F] text-[#FFF8F0] shadow-xl -translate-y-1'
                    : 'bg-[#EADBCB]/35 border-[#EADBCB] text-[#292525] hover:border-[#D9784A]/60 hover:bg-[#FFF8F0] shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isActive ? 'bg-[#D9784A] text-[#FFF8F0]' : 'bg-[#FFF8F0] text-[#54232F]'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                        isActive
                          ? 'bg-[#FFF8F0]/15 text-[#EADBCB]'
                          : 'bg-[#EADBCB]/80 text-[#54232F]'
                      }`}
                    >
                      {card.badge}
                    </span>
                  </div>
                  <h3
                    className={`font-serif text-2xl font-bold mb-2 ${
                      isActive ? 'text-[#FFF8F0]' : 'text-[#54232F]'
                    }`}
                  >
                    {card.title}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      isActive ? 'text-[#EADBCB]' : 'text-[#292525]/80'
                    }`}
                  >
                    {card.desc}
                  </p>
                </div>
                <div
                  className={`mt-6 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                    isActive ? 'text-[#D9784A]' : 'text-[#54232F]'
                  }`}
                >
                  {isActive ? 'Selected Below' : 'Select Option'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Form Container */}
        <div className="max-w-4xl mx-auto rounded-[32px] bg-[#EADBCB]/35 border border-[#EADBCB] p-6 sm:p-10 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#EADBCB]">
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#54232F]">
                Contribution &amp; Volunteer Form
              </h3>
              <p className="text-sm text-[#292525]/75 mt-1">
                Currently selected:{' '}
                <strong className="text-[#D9784A]">{formData.contributionType}</strong>
              </p>
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-[#FFF8F0] border border-[#D9784A]/30 text-[11px] font-semibold text-[#54232F]">
              Official Donation Link / UPI: [Pending]
            </div>
          </div>

          {submittedPreview ? (
            <div className="p-6 sm:p-8 rounded-2xl bg-[#FFF8F0] border-2 border-[#D9784A] space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-[#D9784A] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-serif text-xl font-bold text-[#54232F]">
                    Demo Preview Only — No Live Submission Sent
                  </h4>
                  <p className="text-sm text-[#292525]/85 mt-1.5 leading-relaxed">
                    Your details were validated locally and were{' '}
                    <strong>NOT transmitted or saved</strong> because no backend server is connected
                    yet. Once official InAmigos Foundation endpoints are linked, submissions will be
                    processed directly.
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#EADBCB]/40 text-xs sm:text-sm text-[#54232F] space-y-1">
                <p>
                  <strong>Contribution Type:</strong> {submittedPreview.contributionType}
                </p>
                <p>
                  <strong>Name:</strong> {submittedPreview.name} | <strong>City:</strong>{' '}
                  {submittedPreview.city}
                </p>
                <p>
                  <strong>Email:</strong> {submittedPreview.email} | <strong>Phone:</strong>{' '}
                  {submittedPreview.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedPreview(null)}
                className="px-6 py-2.5 rounded-full bg-[#54232F] text-[#FFF8F0] text-sm font-semibold hover:bg-[#D9784A] transition-colors"
              >
                Edit Details
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="gi-name"
                    className="block text-sm font-semibold text-[#54232F] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="gi-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aarav Patel"
                    className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] ${
                      errors.name ? 'border-red-500' : 'border-[#EADBCB]'
                    }`}
                  />
                  {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label
                    htmlFor="gi-email"
                    className="block text-sm font-semibold text-[#54232F] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="gi-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] ${
                      errors.email ? 'border-red-500' : 'border-[#EADBCB]'
                    }`}
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label
                    htmlFor="gi-phone"
                    className="block text-sm font-semibold text-[#54232F] mb-1.5"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="gi-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] ${
                      errors.phone ? 'border-red-500' : 'border-[#EADBCB]'
                    }`}
                  />
                  {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label
                    htmlFor="gi-type"
                    className="block text-sm font-semibold text-[#54232F] mb-1.5"
                  >
                    Contribution Type
                  </label>
                  <select
                    id="gi-type"
                    value={formData.contributionType}
                    onChange={(e) => {
                      setFormData({ ...formData, contributionType: e.target.value });
                      setSelectedType(e.target.value);
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                  >
                    <option value="Donate Food">Donate Food</option>
                    <option value="Donate Clothes">Donate Clothes</option>
                    <option value="Become a Volunteer">Become a Volunteer</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="gi-city"
                  className="block text-sm font-semibold text-[#54232F] mb-1.5"
                >
                  City / Location *
                </label>
                <input
                  id="gi-city"
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="e.g. Indore, Madhya Pradesh"
                  className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] ${
                    errors.city ? 'border-red-500' : 'border-[#EADBCB]'
                  }`}
                />
                {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
              </div>

              <div>
                <label
                  htmlFor="gi-msg"
                  className="block text-sm font-semibold text-[#54232F] mb-1.5"
                >
                  Optional Message / Details
                </label>
                <textarea
                  id="gi-msg"
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Share preferred timing, quantity of items, or how you would like to help..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#292525]/65">
                  * Demo form: validates locally without sending data to a server.
                </p>
                <button
                  type="submit"
                  className="px-8 py-3.5 rounded-full bg-[#54232F] text-[#FFF8F0] font-semibold text-sm hover:bg-[#D9784A] transition-colors shadow-md flex items-center justify-center gap-2"
                >
                  Validate &amp; Preview Submission
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 7. KINDNESS WALL SECTION
// ============================================================================
function KindnessWall() {
  const [notes, setNotes] = useState(INITIAL_KINDNESS_NOTES);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!message.trim() || message.trim().length < 10) {
      setError('Please write a kind message of at least 10 characters.');
      return;
    }
    setError('');
    const newNote = {
      id: `note-${Date.now()}`,
      name: name.trim() || 'Anonymous Supporter',
      message: message.trim(),
      date: 'Added in this session',
      isSample: false,
      accent: notes.length % 2 === 0 ? 'bg-[#FFF8F0]' : 'bg-[#EADBCB]/50',
    };
    setNotes([newNote, ...notes]);
    setName('');
    setMessage('');
  };

  return (
    <section id="kindness-wall" className="py-20 lg:py-28 bg-[#EADBCB]/35">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto space-y-4 mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9784A]">
            Community Voices
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#54232F]">
            The Kindness Wall
          </h2>
          <p className="text-[#292525]/80 text-base">
            Leave a short note of encouragement, gratitude, or hope. Every kind word reminds us why
            community care matters.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submission Form */}
          <div className="lg:col-span-4 p-6 sm:p-7 rounded-3xl bg-[#54232F] text-[#FFF8F0] shadow-xl">
            <div className="flex items-center gap-2.5 mb-4">
              <MessageSquareHeart className="w-6 h-6 text-[#D9784A]" />
              <h3 className="font-serif text-xl font-bold">Leave a Note of Hope</h3>
            </div>
            <form onSubmit={handleAddNote} className="space-y-4">
              <div>
                <label htmlFor="kw-name" className="block text-xs font-medium text-[#EADBCB] mb-1">
                  Your Name (Optional)
                </label>
                <input
                  id="kw-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Anonymous"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF8F0]/10 border border-[#FFF8F0]/20 text-sm text-[#FFF8F0] placeholder-[#EADBCB]/50 focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                />
              </div>
              <div>
                <label htmlFor="kw-msg" className="block text-xs font-medium text-[#EADBCB] mb-1">
                  Your Message *
                </label>
                <textarea
                  id="kw-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write something warm and encouraging..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF8F0]/10 border border-[#FFF8F0]/20 text-sm text-[#FFF8F0] placeholder-[#EADBCB]/50 focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                />
                {error && <p className="text-xs text-[#FFB4A2] mt-1">{error}</p>}
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#D9784A] text-[#FFF8F0] font-semibold text-sm hover:bg-[#FFF8F0] hover:text-[#54232F] transition-colors shadow"
              >
                Pin to Kindness Wall
              </button>
              <p className="text-[11px] text-[#EADBCB]/70 text-center">
                Notes added here are stored locally in your browser session.
              </p>
            </form>
          </div>

          {/* Notes Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {notes.map((note) => (
              <div
                key={note.id}
                className={`p-6 rounded-3xl ${note.accent} border border-[#EADBCB] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between`}
              >
                <div>
                  <Quote className="w-6 h-6 text-[#D9784A]/60 mb-2" />
                  <p className="font-serif text-base sm:text-lg text-[#54232F] leading-relaxed italic">
                    &ldquo;{note.message}&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#EADBCB]/80 flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[#292525]">{note.name}</span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[#D9784A]">
                    {note.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 8. CONTACT SECTION
// ============================================================================
function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sentDemo, setSentDemo] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Valid email is required.';
    }
    if (!form.message.trim()) errs.message = 'Message is required.';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSentDemo(true);
  };

  return (
    <section id="contact" className="py-20 lg:py-28 bg-[#FFF8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Info Placeholders */}
          <div className="lg:col-span-5 space-y-6">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9784A]">
              Get in Touch
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#54232F]">
              Connect With Our Team
            </h2>
            <p className="text-[#292525]/80 text-sm sm:text-base leading-relaxed">
              Have questions about organizing a collection drive, partnering with Project SEWA, or
              volunteering? Official contact channels are being finalized below.
            </p>

            <div className="space-y-4 pt-2">
              {[
                {
                  icon: Mail,
                  label: 'Official Email',
                  value: '[Official Email Pending]',
                },
                {
                  icon: Phone,
                  label: 'Official Phone',
                  value: '[Official Phone Number Pending]',
                },
                {
                  icon: MapPin,
                  label: 'Location',
                  value: '[Official Address – Madhya Pradesh, India, Pending]',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-[#EADBCB]/35 border border-[#EADBCB]"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#FFF8F0] flex items-center justify-center text-[#D9784A] shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#54232F]">
                        {item.label}
                      </p>
                      <p className="text-sm text-[#292525]/80 mt-0.5">{item.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Social Media Placeholders */}
            <div className="pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#54232F] mb-3">
                Social Channels (Placeholder Links)
              </p>
              <div className="flex items-center gap-3">
                {[
                  { Icon: Instagram, label: 'Instagram placeholder' },
                  { Icon: Facebook, label: 'Facebook placeholder' },
                  { Icon: Twitter, label: 'Twitter placeholder' },
                  { Icon: Linkedin, label: 'LinkedIn placeholder' },
                ].map(({ Icon, label }) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={label}
                    onClick={(e) => e.preventDefault()}
                    className="w-10 h-10 rounded-full bg-[#EADBCB]/60 text-[#54232F] hover:bg-[#54232F] hover:text-[#FFF8F0] transition-colors flex items-center justify-center"
                    title="Official social link pending"
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 rounded-[32px] bg-[#EADBCB]/35 border border-[#EADBCB]">
            <h3 className="font-serif text-2xl font-bold text-[#54232F] mb-6">Send a Message</h3>
            {sentDemo ? (
              <div className="p-6 rounded-2xl bg-[#FFF8F0] border-2 border-[#D9784A] space-y-3">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-[#D9784A] shrink-0" />
                  <div>
                    <h4 className="font-serif text-lg font-bold text-[#54232F]">
                      Demo Preview Only — Message Not Sent
                    </h4>
                    <p className="text-sm text-[#292525]/80 mt-1">
                      This contact form is validated locally. No backend is connected yet to
                      transmit your message to InAmigos Foundation.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSentDemo(false)}
                  className="px-5 py-2 rounded-full bg-[#54232F] text-[#FFF8F0] text-xs font-semibold hover:bg-[#D9784A]"
                >
                  Write Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="c-name"
                      className="block text-sm font-semibold text-[#54232F] mb-1"
                    >
                      Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                    />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label
                      htmlFor="c-email"
                      className="block text-sm font-semibold text-[#54232F] mb-1"
                    >
                      Email *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                    />
                    {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="c-subject"
                    className="block text-sm font-semibold text-[#54232F] mb-1"
                  >
                    Subject
                  </label>
                  <input
                    id="c-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="c-message"
                    className="block text-sm font-semibold text-[#54232F] mb-1"
                  >
                    Message *
                  </label>
                  <textarea
                    id="c-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                  />
                  {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
                </div>
                <button
                  type="submit"
                  className="px-8 py-3.5 rounded-full bg-[#54232F] text-[#FFF8F0] font-semibold text-sm hover:bg-[#D9784A] transition-colors shadow-md"
                >
                  Validate &amp; Preview Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 9. FOOTER
// ============================================================================
function Footer({ onNavigate }) {
  return (
    <footer className="bg-[#54232F] text-[#FFF8F0] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#FFF8F0]/15">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#D9784A] flex items-center justify-center">
                <HandHeart className="w-5 h-5 text-[#FFF8F0]" />
              </div>
              <div>
                <div className="font-serif font-bold text-xl leading-none">SHARE &amp; CARE</div>
                <div className="text-[11px] uppercase tracking-wider text-[#EADBCB] mt-1">
                  InAmigos Foundation • Project SEWA
                </div>
              </div>
            </div>
            <p className="text-sm text-[#EADBCB] max-w-sm leading-relaxed">
              &ldquo;Don&apos;t Waste. Share Hope.&rdquo; A community-driven humanitarian campaign
              dedicated to food sharing, clothing donations, and dignified support.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-serif font-bold text-base text-[#FFF8F0]">Quick Links</h4>
            <ul className="space-y-2 text-sm text-[#EADBCB]">
              {[
                ['Home', 'home'],
                ['Our Story', 'story'],
                ['Initiatives', 'initiatives'],
                ['Impact Dashboard', 'impact'],
              ].map(([label, id]) => (
                <li key={id}>
                  <button
                    onClick={() => onNavigate(id)}
                    className="hover:text-[#D9784A] transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-serif font-bold text-base text-[#FFF8F0]">Take Action</h4>
            <ul className="space-y-2 text-sm text-[#EADBCB]">
              {[
                ['Donate Food', 'get-involved'],
                ['Donate Clothes', 'get-involved'],
                ['Become a Volunteer', 'get-involved'],
                ['Kindness Wall', 'kindness-wall'],
              ].map(([label, id]) => (
                <li key={label}>
                  <button
                    onClick={() => onNavigate(id)}
                    className="hover:text-[#D9784A] transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EADBCB]/80">
          <p>
            © {new Date().getFullYear()} SHARE &amp; CARE — InAmigos Foundation • Project SEWA. All
            rights reserved.
          </p>
          <p>Transparency Notice: Placeholder contacts &amp; demo forms active.</p>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================
export default function App() {
  const [selectedContribution, setSelectedContribution] = useState('Donate Food');

  // Inject Google Fonts cleanly on mount
  useEffect(() => {
    const link = document.createElement('link');
    link.href =
      'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectContribution = (type) => {
    setSelectedContribution(type);
    scrollToSection('get-involved');
  };

  return (
    <div
      className="min-h-screen bg-[#FFF8F0] text-[#292525] selection:bg-[#D9784A] selection:text-[#FFF8F0]"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      <style>{`
        .font-serif {
          font-family: 'Playfair Display', Georgia, serif;
        }
        html {
          scroll-behavior: smooth;
        }
      `}</style>

      <Navbar onNavigate={scrollToSection} />

      <main>
        <Hero
          onSupportClick={() => handleSelectContribution('Donate Food')}
          onVolunteerClick={() => handleSelectContribution('Become a Volunteer')}
        />
        <Story />
        <Initiatives onSelectContribution={handleSelectContribution} />
        <ImpactDashboard />
        <GetInvolved
          selectedType={selectedContribution}
          setSelectedType={setSelectedContribution}
        />
        <KindnessWall />
        <Contact />
      </main>

      <Footer onNavigate={scrollToSection} />
    </div>
  );
}