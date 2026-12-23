import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  Quote,
  Loader2,
  Lock,
  QrCode,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  Search,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, supabaseConfigError } from './lib/supabase';
import SupportModal, { SupportBannerCard } from './components/SupportModal';
import AdminPortal from './components/AdminPortal';
import HeroCarousel from './components/HeroCarousel';
import DrivesCarousel from './components/DrivesCarousel';
import ImpactCalculator from './components/ImpactCalculator';
import CredibilityStrip from './components/CredibilityStrip';

// ============================================================================
// BILINGUAL COPY (EN | हि) — Navbar, Hero & Key CTAs
// ============================================================================
const COPY = {
  en: {
    nav: {
      home: 'Home',
      story: 'Our Story',
      initiatives: 'Food & Clothing',
      impact: 'Impact',
      kindness: 'Kindness Wall',
      contact: 'Contact',
      cta: 'Support / Donate',
    },
    hero: {
      badge: "Don't Waste. Share Hope.",
      titleMain: 'A Little Kindness Can',
      titleAccent: 'Change a Life.',
      bodyStart: 'Through ',
      bodyEnd:
        ', we bridge the gap between surplus and scarcity—rescuing wholesome food and gathering warm clothing to bring dignity and comfort to underprivileged communities across India.',
      primaryCta: 'Support Our Mission',
      secondaryCta: 'Become a Volunteer',
      trustMeal: 'Meal Sharing Drives',
      trustClothes: 'Clothing & Blankets',
      trustVolunteers: 'Community Volunteers',
    },
    mobileBar: {
      donate: 'Donate / Support',
      volunteer: 'Volunteer',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      story: 'हमारी कहानी',
      initiatives: 'भोजन व वस्त्र',
      impact: 'प्रभाव',
      kindness: 'सद्भावना दीवार',
      contact: 'संपर्क',
      cta: 'सहयोग / दान',
    },
    hero: {
      badge: 'बर्बाद न करें। आशा बाँटें।',
      titleMain: 'थोड़ी सी दया किसी की',
      titleAccent: 'ज़िंदगी बदल सकती है।',
      bodyStart: '',
      bodyEnd:
        ' के माध्यम से हम अतिरिक्त संसाधनों और ज़रूरत के बीच सेतु बनाते हैं—स्वच्छ भोजन और गर्म कपड़े ज़रूरतमंद परिवारों तक सम्मान और अपनापन के साथ पहुँचाते हैं।',
      primaryCta: 'मिशन में सहयोग करें',
      secondaryCta: 'स्वयंसेवक बनें',
      trustMeal: 'भोजन वितरण अभियान',
      trustClothes: 'वस्त्र एवं कंबल',
      trustVolunteers: 'सामुदायिक स्वयंसेवक',
    },
    mobileBar: {
      donate: 'दान / सहयोग',
      volunteer: 'स्वयंसेवक बनें',
    },
  },
};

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
    city: '',
    message:
      'A single warm meal shared with love can turn someone’s hardest day into a moment of hope. Grateful for initiatives like Project SEWA.',
    date: 'Sample Note • Inspiration',
    isSample: true,
    accent: 'bg-[#FFF8F0]',
  },
  {
    id: 'seed-2',
    name: 'Rohan Verma',
    city: '',
    message:
      'Clearing out winter clothes we no longer wear and giving them to someone in need is the simplest form of humanity. Let’s waste less and care more.',
    date: 'Sample Note • Inspiration',
    isSample: true,
    accent: 'bg-[#EADBCB]/50',
  },
  {
    id: 'seed-3',
    name: 'Meera Nair',
    city: '',
    message:
      'Kindness doesn’t require grand gestures—just an open heart and a willing pair of hands. Proud to stand behind Share & Care.',
    date: 'Sample Note • Inspiration',
    isSample: true,
    accent: 'bg-[#FFF8F0]',
  },
];

function getMetricIcon(label = '') {
  const lower = label.toLowerCase();
  if (lower.includes('meal') || lower.includes('food') || lower.includes('ration')) {
    return Utensils;
  }
  if (lower.includes('cloth') || lower.includes('blanket') || lower.includes('warm') || lower.includes('garment')) {
    return Shirt;
  }
  if (lower.includes('volunteer') || lower.includes('people') || lower.includes('communit') || lower.includes('helper')) {
    return Users;
  }
  if (lower.includes('drive') || lower.includes('event') || lower.includes('phase') || lower.includes('campaign')) {
    return Calendar;
  }
  return Target;
}

function formatNoteDate(timestamp) {
  if (!timestamp) return 'Community Note';
  try {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Community Note';
  }
}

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

    const numericTarget = Number(target) || 0;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * numericTarget));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setCount(numericTarget);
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
function Navbar({ onNavigate, lang, setLang }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = COPY[lang].nav;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: t.home, id: 'home' },
    { label: t.story, id: 'story' },
    { label: t.initiatives, id: 'initiatives' },
    { label: t.impact, id: 'impact' },
    { label: t.kindness, id: 'kindness-wall' },
    { label: t.contact, id: 'contact' },
  ];

  const handleLinkClick = (id) => {
    setIsOpen(false);
    onNavigate(id);
  };

  const LangToggle = ({ compact = false }) => (
    <div
      role="group"
      aria-label="Language toggle"
      className={`inline-flex items-center p-0.5 rounded-full bg-[#EADBCB]/70 border border-[#D9784A]/30 ${
        compact ? 'text-[11px]' : 'text-xs'
      } font-bold`}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-2.5 py-1 rounded-full transition-colors ${
          lang === 'en' ? 'bg-[#54232F] text-[#FFF8F0]' : 'text-[#54232F] hover:text-[#D9784A]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('hi')}
        aria-pressed={lang === 'hi'}
        className={`px-2.5 py-1 rounded-full transition-colors ${
          lang === 'hi' ? 'bg-[#54232F] text-[#FFF8F0]' : 'text-[#54232F] hover:text-[#D9784A]'
        }`}
      >
        हि
      </button>
    </div>
  );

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
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Primary Navigation">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className="text-sm font-medium text-[#292525] hover:text-[#D9784A] transition-colors whitespace-nowrap relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#D9784A] hover:after:w-full after:transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A] rounded"
              >
                {link.label}
              </button>
            ))}
            <LangToggle />
            <button
              onClick={() => handleLinkClick('get-involved')}
              className="px-5 py-2.5 rounded-full bg-[#54232F] text-[#FFF8F0] text-sm font-semibold whitespace-nowrap hover:bg-[#D9784A] transition-all shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
            >
              {t.cta}
            </button>
          </nav>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <LangToggle compact />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-[#54232F] hover:bg-[#EADBCB]/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`lg:hidden absolute inset-x-0 top-full overflow-hidden transition-all duration-300 ease-in-out shadow-lg ${
          isOpen ? 'max-h-[500px] border-t border-b border-[#EADBCB]' : 'max-h-0'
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
              {t.cta}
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
function Hero({ onSupportClick, onVolunteerClick, lang }) {
  const t = COPY[lang].hero;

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
              {t.badge}
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#54232F] leading-[1.12] tracking-tight">
              {t.titleMain}{' '}
              <span className="text-[#D9784A] italic font-medium">{t.titleAccent}</span>
            </h1>

            <p className="text-base sm:text-lg text-[#292525]/85 leading-relaxed max-w-xl mx-auto lg:mx-0">
              {t.bodyStart}
              <strong>Project SEWA</strong> {lang === 'en' ? 'by ' : '— '}
              <strong>InAmigos Foundation</strong>
              {t.bodyEnd}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onSupportClick}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#54232F] text-[#FFF8F0] font-semibold text-sm sm:text-base shadow-lg hover:bg-[#D9784A] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
              >
                {t.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onVolunteerClick}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-transparent border-2 border-[#54232F] text-[#54232F] font-semibold text-sm sm:text-base hover:bg-[#54232F] hover:text-[#FFF8F0] transition-all flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
              >
                {t.secondaryCta}
              </button>
            </div>

            {/* Subtle Trust Strip */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-[#292525]/70 font-medium">
              <span className="flex items-center gap-1.5">
                <Utensils className="w-4 h-4 text-[#D9784A]" /> {t.trustMeal}
              </span>
              <span className="flex items-center gap-1.5">
                <Shirt className="w-4 h-4 text-[#D9784A]" /> {t.trustClothes}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#D9784A]" /> {t.trustVolunteers}
              </span>
            </div>
          </div>

          {/* Right Arched / Curved Auto-Playing Humanitarian Carousel */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <HeroCarousel />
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

        {/* On-Ground Drives & Highlights Horizontal Carousel */}
        <Reveal>
          <DrivesCarousel />
        </Reveal>
      </div>
    </section>
  );
}

// ============================================================================
// 5. OUR IMPACT DASHBOARD (Strict Transparency: Historical vs. Targets)
// ============================================================================
function ImpactDashboard({ refreshKey, onPledgeClick }) {
  const [activeTab, setActiveTab] = useState('targets');
  const [ref, isVisible] = useInView({ threshold: 0.15 });
  const [dbMetrics, setDbMetrics] = useState([]);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [metricsError, setMetricsError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function fetchMetrics() {
      if (!isSupabaseConfigured || !supabase) return;
      setLoadingMetrics(true);
      setMetricsError('');
      try {
        const { data, error } = await supabase.from('impact_metrics').select('*');
        if (error) throw error;
        if (!cancelled && Array.isArray(data)) {
          setDbMetrics(data);
        }
      } catch (err) {
        console.error('Failed to fetch impact_metrics:', err);
        if (!cancelled) {
          setMetricsError('Live impact metrics could not be loaded right now. Showing campaign placeholders.');
        }
      } finally {
        if (!cancelled) setLoadingMetrics(false);
      }
    }
    fetchMetrics();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const fallbackTargets = [
    {
      label: 'Proposed Meal Target',
      currentValue: 0,
      targetValue: 10000,
      suffix: '+',
      sub: 'Target nutritious meals to share',
      icon: Utensils,
      isLive: false,
    },
    {
      label: 'Clothing Kit Target',
      currentValue: 0,
      targetValue: 3500,
      suffix: '+',
      sub: 'Target garments & winter blankets',
      icon: Shirt,
      isLive: false,
    },
    {
      label: 'Volunteer Target',
      currentValue: 0,
      targetValue: 200,
      suffix: '+',
      sub: 'Target active community hands',
      icon: Users,
      isLive: false,
    },
    {
      label: 'Distribution Drives',
      currentValue: 0,
      targetValue: 15,
      suffix: '+',
      sub: 'Planned city & outreach drives',
      icon: Calendar,
      isLive: false,
    },
  ];

  const liveTargetRows = dbMetrics.filter((m) => !m.is_verified);
  const liveVerifiedRows = dbMetrics.filter((m) => m.is_verified);

  const displayedTargets =
    liveTargetRows.length > 0
      ? liveTargetRows.map((m) => ({
          label: m.label,
          currentValue: Number(m.current_value) || 0,
          targetValue: Number(m.target_value) || 0,
          suffix: '',
          sub: m.target_value
            ? `${(Number(m.current_value) || 0).toLocaleString()} reached of ${(Number(m.target_value) || 0).toLocaleString()}`
            : 'Live campaign target',
          icon: getMetricIcon(m.label),
          isLive: true,
        }))
      : fallbackTargets;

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

        {loadingMetrics && (
          <div className="flex items-center gap-2 text-sm text-[#54232F]/80 mb-6">
            <Loader2 className="w-4 h-4 animate-spin text-[#D9784A]" />
            <span>Loading latest impact metrics...</span>
          </div>
        )}

        {metricsError && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF8F0] border border-[#D9784A]/40 text-xs sm:text-sm text-[#54232F] mb-6">
            <AlertCircle className="w-4 h-4 text-[#D9784A] shrink-0 mt-0.5" />
            <span>{metricsError}</span>
          </div>
        )}

        {/* View 1: Proposed Targets */}
        {activeTab === 'targets' ? (
          <div className="space-y-8">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF8F0] border border-[#D9784A]/30 text-sm text-[#54232F]">
              <Info className="w-5 h-5 text-[#D9784A] shrink-0 mt-0.5" />
              <p>
                <strong>Transparency Note:</strong>{' '}
                {liveTargetRows.length > 0 ? (
                  <>
                    These figures are loaded live from the campaign database and track progress
                    toward <em>proposed targets</em> for Share &amp; Care.
                  </>
                ) : (
                  <>
                    The figures below represent <em>proposed campaign target benchmarks</em> for
                    Share &amp; Care, not completed historical achievements.
                  </>
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayedTargets.map((stat) => {
                const Icon = stat.icon;
                const progressPct =
                  stat.isLive && stat.targetValue > 0
                    ? Math.min(100, Math.round((stat.currentValue / stat.targetValue) * 100))
                    : 0;
                return (
                  <div
                    key={stat.label}
                    className="p-6 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#EADBCB]/60 flex items-center justify-center mb-5 text-[#54232F]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#D9784A] mb-1">
                      {stat.isLive ? 'Live Campaign Goal' : 'Proposed Goal'}
                    </div>
                    <div className="font-serif text-3xl sm:text-4xl font-bold text-[#54232F]">
                      <AnimatedCounter
                        target={stat.targetValue}
                        suffix={stat.suffix}
                        trigger={isVisible}
                      />
                    </div>
                    <p className="font-semibold text-sm text-[#292525] mt-1">{stat.label}</p>
                    <p className="text-xs text-[#292525]/65 mt-1">{stat.sub}</p>
                    <div className="mt-4 pt-3 border-t border-[#EADBCB]/60">
                      <div className="flex justify-between text-[11px] font-medium text-[#292525]/70 mb-1.5">
                        <span>Campaign Progress</span>
                        <span>{stat.isLive ? `${progressPct}%` : 'Awaiting Live Data'}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#EADBCB] overflow-hidden">
                        <div
                          className="h-full bg-[#D9784A] rounded-full transition-all duration-700"
                          style={{
                            width: stat.isLive ? `${Math.max(progressPct, stat.currentValue > 0 ? 4 : 0)}%` : '0.5rem',
                            opacity: stat.isLive ? 1 : 0.5,
                          }}
                        />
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
        ) : liveVerifiedRows.length > 0 ? (
          /* View 2a: Live Verified Metrics from Supabase */
          <div className="space-y-6">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF8F0] border border-[#54232F]/20 text-sm text-[#54232F]">
              <ShieldCheck className="w-5 h-5 text-[#54232F] shrink-0 mt-0.5" />
              <p>
                <strong>Verified Impact:</strong> The metrics below are marked verified in the
                Share &amp; Care database.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {liveVerifiedRows.map((metric) => {
                const Icon = getMetricIcon(metric.label);
                const current = Number(metric.current_value) || 0;
                const target = Number(metric.target_value) || 0;
                const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 100;
                return (
                  <div
                    key={metric.label}
                    className="p-6 rounded-3xl bg-[#FFF8F0] border-2 border-[#54232F]/15 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-[#54232F] text-[#FFF8F0] flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EADBCB]/70 text-[#54232F] text-[10px] font-bold uppercase tracking-wider">
                        <ShieldCheck className="w-3 h-3 text-[#D9784A]" /> Verified
                      </span>
                    </div>
                    <div className="font-serif text-3xl sm:text-4xl font-bold text-[#54232F]">
                      <AnimatedCounter target={current} trigger={isVisible} />
                    </div>
                    <p className="font-semibold text-sm text-[#292525] mt-1">{metric.label}</p>
                    {target > 0 && (
                      <div className="mt-4 pt-3 border-t border-[#EADBCB]/60">
                        <div className="flex justify-between text-[11px] font-medium text-[#292525]/70 mb-1.5">
                          <span>Target: {target.toLocaleString()}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#EADBCB] overflow-hidden">
                          <div
                            className="h-full bg-[#54232F] rounded-full transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* View 2b: Verified Historical Impact (Honest Placeholder) */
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

        {/* Interactive Illustrative Impact Calculator */}
        <ImpactCalculator onPledgeClick={onPledgeClick} />
      </div>
    </section>
  );
}

// ============================================================================
// 6. GET INVOLVED SECTION
// ============================================================================
function GetInvolved({ selectedType, setSelectedType, onOpenSupportModal }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    contributionType: selectedType || 'Donate Food',
    city: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('');
      setSubmittedRecord(null);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setSubmitError(
        supabaseConfigError ||
          'Database connection is not configured yet. Please check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.'
      );
      return;
    }

    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);

    const trimmedCity = formData.city.trim();
    const trimmedMessage = formData.message.trim();
    const combinedMessage = [
      trimmedCity ? `City: ${trimmedCity}` : '',
      trimmedMessage,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const { error } = await supabase.from('involvement_submissions').insert([
        {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          contribution_type: formData.contributionType,
          message: combinedMessage || null,
        },
      ]);

      if (error) throw error;

      setSubmittedRecord({ ...formData });
      setFormData((prev) => ({
        name: '',
        email: '',
        phone: '',
        contributionType: prev.contributionType,
        city: '',
        message: '',
      }));
    } catch (err) {
      console.error('Error submitting involvement form:', err);
      setSubmitError(
        err?.message || 'Unable to submit your pledge right now. Please try again in a moment.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
                  setSubmittedRecord(null);
                  setSubmitError('');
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

        {/* Support a Meal / Share Warmth Card (UPI & Bank Details Modal Trigger) */}
        <SupportBannerCard onOpenModal={onOpenSupportModal} />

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
            <button
              type="button"
              onClick={onOpenSupportModal}
              className="px-3.5 py-1.5 rounded-full bg-[#FFF8F0] border border-[#D9784A]/40 text-[11px] font-semibold text-[#54232F] hover:bg-[#54232F] hover:text-[#FFF8F0] hover:border-[#54232F] transition-colors inline-flex items-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5 text-[#D9784A]" />
              Official Donation Link / UPI: [Pending]
            </button>
          </div>

          {submittedRecord ? (
            <div className="p-6 sm:p-8 rounded-2xl bg-[#FFF8F0] border-2 border-[#54232F]/25 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#D9784A] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-serif text-xl font-bold text-[#54232F]">
                    Thank You! Your Pledge Has Been Received
                  </h4>
                  <p className="text-sm text-[#292525]/85 mt-1.5 leading-relaxed">
                    We have safely recorded your <strong>{submittedRecord.contributionType}</strong>{' '}
                    request for <strong>Share &amp; Care (Project SEWA)</strong>. Our team at
                    InAmigos Foundation will reach out using the contact details below.
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#EADBCB]/40 text-xs sm:text-sm text-[#54232F] space-y-1">
                <p>
                  <strong>Contribution Type:</strong> {submittedRecord.contributionType}
                </p>
                <p>
                  <strong>Name:</strong> {submittedRecord.name} | <strong>City:</strong>{' '}
                  {submittedRecord.city}
                </p>
                <p>
                  <strong>Email:</strong> {submittedRecord.email} | <strong>Phone:</strong>{' '}
                  {submittedRecord.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="px-6 py-2.5 rounded-full bg-[#54232F] text-[#FFF8F0] text-sm font-semibold hover:bg-[#D9784A] transition-colors"
              >
                Submit Another Pledge
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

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
                    disabled={isSubmitting}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aarav Patel"
                    className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60 ${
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
                    disabled={isSubmitting}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60 ${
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
                    disabled={isSubmitting}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60 ${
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
                    disabled={isSubmitting}
                    value={formData.contributionType}
                    onChange={(e) => {
                      setFormData({ ...formData, contributionType: e.target.value });
                      setSelectedType(e.target.value);
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60"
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
                  disabled={isSubmitting}
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="e.g. Indore, Madhya Pradesh"
                  className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60 ${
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
                  disabled={isSubmitting}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Share preferred timing, quantity of items, or how you would like to help..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#292525]/65">
                  Your details are securely submitted to InAmigos Foundation&apos;s Share &amp; Care
                  campaign.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-full bg-[#54232F] text-[#FFF8F0] font-semibold text-sm hover:bg-[#D9784A] transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Pledge
                      <Send className="w-4 h-4" />
                    </>
                  )}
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
function KindnessWall({ refreshKey }) {
  const [notes, setNotes] = useState(INITIAL_KINDNESS_NOTES);
  const [hasRealNotes, setHasRealNotes] = useState(false);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [wallSearch, setWallSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');

  const uniqueCities = Array.from(
    new Set(notes.map((n) => n.city?.trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const filteredNotes = notes.filter((n) => {
    const matchesCity = selectedCity === 'All' || n.city?.trim() === selectedCity;
    const q = wallSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      n.message?.toLowerCase().includes(q) ||
      n.name?.toLowerCase().includes(q) ||
      n.city?.toLowerCase().includes(q);
    return matchesCity && matchesSearch;
  });

  useEffect(() => {
    if (notes.length <= 1) return;
    const timer = setInterval(() => {
      setFeaturedIndex((prev) => (prev + 1) % notes.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [notes.length]);

  const safeFeaturedIndex = notes.length > 0 ? featuredIndex % notes.length : 0;
  const featuredNote = notes[safeFeaturedIndex];

  const mapRowsToNotes = (rows) =>
    rows.map((row, idx) => ({
      id: row.id ?? `db-note-${idx}-${row.author_name || 'anon'}`,
      name: row.author_name?.trim() || 'Anonymous Supporter',
      city: row.city?.trim() || '',
      message: row.note || '',
      date: formatNoteDate(row.created_at),
      isSample: false,
      accent: idx % 2 === 0 ? 'bg-[#FFF8F0]' : 'bg-[#EADBCB]/50',
    }));

  const fetchNotes = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setIsLoadingNotes(true);
    setLoadError('');
    try {
      let { data, error: queryError } = await supabase
        .from('kindness_wall')
        .select('*')
        .order('created_at', { ascending: false });

      if (queryError && queryError.message?.toLowerCase().includes('created_at')) {
        const retry = await supabase.from('kindness_wall').select('*');
        data = retry.data;
        queryError = retry.error;
      }

      if (queryError) throw queryError;

      if (Array.isArray(data) && data.length > 0) {
        setNotes(mapRowsToNotes(data));
        setHasRealNotes(true);
      } else {
        setNotes(INITIAL_KINDNESS_NOTES);
        setHasRealNotes(false);
      }
    } catch (err) {
      console.error('Error loading kindness_wall notes:', err);
      setLoadError('Unable to load live notes right now. Showing sample inspiration notes.');
    } finally {
      setIsLoadingNotes(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes, refreshKey]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    setSubmitSuccess('');
    if (!message.trim() || message.trim().length < 10) {
      setError('Please write a kind message of at least 10 characters.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(
        supabaseConfigError ||
          'Database connection is not configured yet. Please check .env.local.'
      );
      return;
    }

    setError('');
    setIsSubmitting(true);

    const payload = {
      author_name: name.trim() || 'Anonymous Supporter',
      city: city.trim() || null,
      note: message.trim(),
    };

    try {
      const { error: insertError } = await supabase.from('kindness_wall').insert([payload]);
      if (insertError) throw insertError;

      setName('');
      setCity('');
      setMessage('');
      setSubmitSuccess('Thank you! Your note has been pinned to the Kindness Wall.');

      await fetchNotes();
    } catch (err) {
      console.error('Error adding kindness_wall note:', err);
      setError(err?.message || 'Unable to post your note right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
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
                  disabled={isSubmitting}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Anonymous"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF8F0]/10 border border-[#FFF8F0]/20 text-sm text-[#FFF8F0] placeholder-[#EADBCB]/50 focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60"
                />
              </div>
              <div>
                <label htmlFor="kw-city" className="block text-xs font-medium text-[#EADBCB] mb-1">
                  Your City (Optional)
                </label>
                <input
                  id="kw-city"
                  type="text"
                  disabled={isSubmitting}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Indore"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF8F0]/10 border border-[#FFF8F0]/20 text-sm text-[#FFF8F0] placeholder-[#EADBCB]/50 focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60"
                />
              </div>
              <div>
                <label htmlFor="kw-msg" className="block text-xs font-medium text-[#EADBCB] mb-1">
                  Your Message *
                </label>
                <textarea
                  id="kw-msg"
                  rows={4}
                  disabled={isSubmitting}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write something warm and encouraging..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFF8F0]/10 border border-[#FFF8F0]/20 text-sm text-[#FFF8F0] placeholder-[#EADBCB]/50 focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60"
                />
                {error && <p className="text-xs text-[#FFB4A2] mt-1">{error}</p>}
                {submitSuccess && (
                  <p className="text-xs text-[#EADBCB] mt-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D9784A] shrink-0" />
                    <span>{submitSuccess}</span>
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-full bg-[#D9784A] text-[#FFF8F0] font-semibold text-sm hover:bg-[#FFF8F0] hover:text-[#54232F] transition-colors shadow flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Posting Note...
                  </>
                ) : (
                  'Pin to Kindness Wall'
                )}
              </button>
              <p className="text-[11px] text-[#EADBCB]/75 text-center">
                Notes are saved to the live Share &amp; Care Kindness Wall.
              </p>
            </form>
          </div>

          {/* Notes Grid + Featured Slider + Search/City Filter */}
          <div className="lg:col-span-8 space-y-5">
            {/* Featured Voice Slider */}
            {featuredNote && (
              <div className="p-6 sm:p-7 rounded-3xl bg-[#FFF8F0] border-2 border-[#D9784A]/30 shadow-md relative">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EADBCB]/70 text-[#54232F] text-[10px] font-bold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3 text-[#D9784A]" />
                    Featured Voice ({safeFeaturedIndex + 1}/{notes.length})
                  </span>
                  {notes.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setFeaturedIndex((prev) => (prev - 1 + notes.length) % notes.length)
                        }
                        aria-label="Previous kindness note"
                        className="w-8 h-8 rounded-full bg-[#EADBCB]/60 hover:bg-[#54232F] text-[#54232F] hover:text-[#FFF8F0] flex items-center justify-center transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeaturedIndex((prev) => (prev + 1) % notes.length)}
                        aria-label="Next kindness note"
                        className="w-8 h-8 rounded-full bg-[#54232F] hover:bg-[#D9784A] text-[#FFF8F0] flex items-center justify-center transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="font-serif text-lg sm:text-xl text-[#54232F] italic leading-relaxed">
                  &ldquo;{featuredNote.message}&rdquo;
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#292525]">
                    {featuredNote.name}
                    {featuredNote.city ? ` • ${featuredNote.city}` : ''}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#D9784A] font-semibold">
                    {featuredNote.date}
                  </span>
                </div>
              </div>
            )}

            {/* Search & City Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#292525]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={wallSearch}
                  onChange={(e) => setWallSearch(e.target.value)}
                  placeholder="Search notes, names, or cities..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FFF8F0] border border-[#EADBCB] text-xs sm:text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                />
              </div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Filter kindness notes by city"
                className="px-4 py-2.5 rounded-full bg-[#FFF8F0] border border-[#EADBCB] text-xs sm:text-sm font-medium text-[#54232F] focus:outline-none focus:ring-2 focus:ring-[#D9784A] sm:min-w-[160px]"
              >
                <option value="All">All Cities</option>
                {uniqueCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {isLoadingNotes && (
              <div className="flex items-center gap-2 text-sm text-[#54232F]/80">
                <Loader2 className="w-4 h-4 animate-spin text-[#D9784A]" />
                <span>Refreshing community notes...</span>
              </div>
            )}

            {loadError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#FFF8F0] border border-[#D9784A]/40 text-xs text-[#54232F]">
                <AlertCircle className="w-4 h-4 text-[#D9784A] shrink-0 mt-0.5" />
                <span>{loadError}</span>
              </div>
            )}

            {!isLoadingNotes && !loadError && !hasRealNotes && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FFF8F0]/80 border border-[#EADBCB] text-xs text-[#54232F]/80">
                <Info className="w-4 h-4 text-[#D9784A] shrink-0" />
                <span>Showing sample inspiration notes — be the first to pin a real community note!</span>
              </div>
            )}

            {filteredNotes.length === 0 ? (
              <div className="p-8 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] text-center text-sm text-[#292525]/70">
                No notes match your search filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {filteredNotes.map((note) => (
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
                      <div>
                        <span className="font-semibold text-sm text-[#292525] block">{note.name}</span>
                        {note.city && (
                          <span className="text-[11px] text-[#292525]/60">{note.city}</span>
                        )}
                      </div>
                      <span className="text-[10px] font-medium uppercase tracking-wider text-[#D9784A] text-right">
                        {note.date}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [sentSuccess, setSentSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Valid email is required.';
    }
    if (!form.message.trim()) errs.message = 'Message is required.';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      setSubmitError('');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setSubmitError(
        supabaseConfigError ||
          'Database connection is not configured yet. Please check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.'
      );
      return;
    }

    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('contact_messages').insert([
        {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim() || null,
          message: form.message.trim(),
        },
      ]);

      if (error) throw error;

      setSentSuccess({ name: form.name.trim(), email: form.email.trim() });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      console.error('Error sending contact message:', err);
      setSubmitError(
        err?.message || 'Unable to send your message right now. Please try again shortly.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
              volunteering? Send us a message directly using the form, or check back as official
              contact channels are finalized below.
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
            {sentSuccess ? (
              <div className="p-6 rounded-2xl bg-[#FFF8F0] border-2 border-[#54232F]/25 space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#D9784A] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-lg font-bold text-[#54232F]">
                      Message Sent Successfully
                    </h4>
                    <p className="text-sm text-[#292525]/80 mt-1 leading-relaxed">
                      Thank you, <strong>{sentSuccess.name}</strong>. Your message has been saved
                      and shared with the Share &amp; Care team. If a follow-up is needed, we will
                      contact you at <strong>{sentSuccess.email}</strong>.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSentSuccess(null)}
                  className="px-5 py-2 rounded-full bg-[#54232F] text-[#FFF8F0] text-xs font-semibold hover:bg-[#D9784A] transition-colors"
                >
                  Write Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                  >
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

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
                      disabled={isSubmitting}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60 ${
                        errors.name ? 'border-red-500' : 'border-[#EADBCB]'
                      }`}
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
                      disabled={isSubmitting}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60 ${
                        errors.email ? 'border-red-500' : 'border-[#EADBCB]'
                      }`}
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
                    disabled={isSubmitting}
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60"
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
                    disabled={isSubmitting}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60 ${
                      errors.message ? 'border-red-500' : 'border-[#EADBCB]'
                    }`}
                  />
                  {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-full bg-[#54232F] text-[#FFF8F0] font-semibold text-sm hover:bg-[#D9784A] transition-colors shadow-md inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      Send Message
                      <Send className="w-4 h-4" />
                    </>
                  )}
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
function Footer({ onNavigate, onOpenAdmin }) {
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
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span>
              Transparency Notice: Forms &amp; Kindness Wall connected to Supabase. Official contact
              links pending.
            </span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-[#EADBCB]/70 hover:text-[#D9784A] transition-colors underline underline-offset-4"
            >
              <Lock className="w-3 h-3" />
              Foundation Team Login
            </button>
          </div>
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
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [showAdminPortal, setShowAdminPortal] = useState(false);
  const [dataRefreshKey, setDataRefreshKey] = useState(0);
  const [lang, setLang] = useState('en');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.round((scrollTop / docHeight) * 100)) : 0;
      setScrollProgress(pct);
      setShowBackToTop(scrollTop > 500);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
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

  if (showAdminPortal) {
    return (
      <AdminPortal
        onBack={() => {
          setShowAdminPortal(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onPublicDataChanged={() => setDataRefreshKey((prev) => prev + 1)}
      />
    );
  }

  return (
    <div
      className="min-h-screen bg-[#FFF8F0] text-[#292525] selection:bg-[#D9784A] selection:text-[#FFF8F0] pb-16 lg:pb-0"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      {/* Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 bg-[#EADBCB]/40 z-[60] pointer-events-none"
      >
        <div
          className="h-full bg-[#D9784A] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <Navbar onNavigate={scrollToSection} lang={lang} setLang={setLang} />

      <main>
        <Hero
          lang={lang}
          onSupportClick={() => handleSelectContribution('Donate Food')}
          onVolunteerClick={() => handleSelectContribution('Become a Volunteer')}
        />
        <CredibilityStrip />
        <Story />
        <Initiatives onSelectContribution={handleSelectContribution} />
        <ImpactDashboard
          refreshKey={dataRefreshKey}
          onPledgeClick={handleSelectContribution}
        />
        <GetInvolved
          selectedType={selectedContribution}
          setSelectedType={setSelectedContribution}
          onOpenSupportModal={() => setSupportModalOpen(true)}
        />
        <KindnessWall refreshKey={dataRefreshKey} />
        <Contact />
      </main>

      <Footer
        onNavigate={scrollToSection}
        onOpenAdmin={() => {
          setShowAdminPortal(true);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />

      {/* Back-to-Top Floating Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-20 lg:bottom-6 right-5 z-40 w-11 h-11 rounded-full bg-[#54232F] hover:bg-[#D9784A] text-[#FFF8F0] shadow-xl flex items-center justify-center transition-all hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9784A]"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Sticky Mobile Bottom Action Bar */}
      <div
        role="region"
        aria-label="Quick actions"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFF8F0]/95 backdrop-blur-md border-t border-[#EADBCB] px-4 py-2.5 shadow-[0_-4px_20px_rgba(84,35,47,0.08)]"
      >
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => setSupportModalOpen(true)}
            className="py-2.5 px-3 rounded-full bg-[#54232F] text-[#FFF8F0] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm hover:bg-[#D9784A] transition-colors"
          >
            <Heart className="w-3.5 h-3.5 text-[#D9784A]" />
            {COPY[lang].mobileBar.donate}
          </button>
          <button
            type="button"
            onClick={() => handleSelectContribution('Become a Volunteer')}
            className="py-2.5 px-3 rounded-full bg-[#EADBCB]/70 border border-[#54232F]/20 text-[#54232F] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#D9784A] hover:text-[#FFF8F0] transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            {COPY[lang].mobileBar.volunteer}
          </button>
        </div>
      </div>

      <SupportModal isOpen={supportModalOpen} onClose={() => setSupportModalOpen(false)} />
    </div>
  );
}
