import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  BarChart3,
  GraduationCap,
  Layers,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Footer } from '@/components/layout/Footer';
import { Card, CountUp, StatusBadge } from '@/components/ui';
import {
  buttonInteraction,
  dividerGrow,
  fadeUp,
  headerSlideDown,
  rowFadeIn,
  slideInRight,
  SPRING,
  stagger,
  underlineDraw,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

const SAMPLE_STATS = [
  { label: 'Total batches', value: 6, accent: false },
  { label: 'Active batches', value: 3, accent: true },
  { label: 'Total students', value: 84, accent: false },
] as const;

const SAMPLE_BATCHES = [
  { name: 'Java Full Stack', trainer: 'Trainer A', status: 'Active' },
  { name: 'Python Basics', trainer: 'Trainer B', status: 'Upcoming' },
  { name: 'Web Design', trainer: 'Trainer C', status: 'Completed' },
] as const;

const FEATURES = [
  {
    title: 'Manage batches',
    description: 'Create batches with a trainer, start and end dates, and status.',
    icon: Layers,
  },
  {
    title: 'Student records',
    description: 'Add students with contact details and course, and assign them to a batch.',
    icon: Users,
  },
  {
    title: 'Quick overview',
    description: 'See batch and student totals and recent enrolments on the dashboard.',
    icon: BarChart3,
  },
] as const;

const STEPS = [
  {
    step: 'Step 1',
    title: 'Create a batch',
    description: 'Set its trainer and dates.',
  },
  {
    step: 'Step 2',
    title: 'Add students',
    description: 'Enrol them into the batch.',
  },
  {
    step: 'Step 3',
    title: 'Track progress',
    description: 'Check totals and batch status.',
  },
] as const;

function scrollToSection(sectionId: string) {
  const target = document.getElementById(sectionId);
  if (!target) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
}

export function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Thin top scroll progress bar (useScroll + useSpring), disabled on reduced motion
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, SPRING);

  // Subtle hero photo parallax (max 30px), disabled on reduced motion
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const photoParallaxY = useTransform(heroScrollProgress, [0, 1], [0, shouldReduceMotion ? 0 : 30]);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    scrollToSection(sectionId);
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Scroll progress bar (hidden when reduced motion is preferred) */}
      {!shouldReduceMotion ? (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-accent"
        />
      ) : null}

      <a
        href="#home-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-foreground focus:shadow-panel"
      >
        Skip to content
      </a>

      {/* Top Navbar: slides down once on load */}
      <motion.header
        variants={headerSlideDown}
        initial="hidden"
        animate="visible"
        className="sticky top-0 z-40 border-b border-border bg-surface"
      >
        <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 xl:px-12">
          <Link
            to="/"
            onClick={() => {
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
            }}
            className="flex items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="EduTrack Home"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-accent text-accent-foreground shadow-card">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[17px] font-bold tracking-[-0.02em] text-ink">
              Edu<span className="text-accent">Track</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Home navigation" className="hidden items-center gap-3 md:flex">
            <a
              href="#features"
              onClick={(event) => {
                event.preventDefault();
                handleNavClick('features');
              }}
              className="group relative inline-flex min-h-touch items-center rounded-control px-2 text-sm font-medium text-ink-secondary transition-colors duration-fast hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Features</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 bottom-2 h-[2px] origin-left scale-x-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />
            </a>
            <a
              href="#how-it-works"
              onClick={(event) => {
                event.preventDefault();
                handleNavClick('how-it-works');
              }}
              className="group relative inline-flex min-h-touch items-center rounded-control px-2 text-sm font-medium text-ink-secondary transition-colors duration-fast hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>How it works</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 bottom-2 h-[2px] origin-left scale-x-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />
            </a>
            <div className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
            <ThemeToggle compact />
            <motion.div {...buttonInteraction} className="ml-1">
              <Link
                to="/dashboard"
                className="inline-flex min-h-touch items-center justify-center rounded-control border border-accent/20 bg-accent px-4 text-sm font-semibold text-accent-foreground shadow-card transition-colors duration-fast hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                Open dashboard
              </Link>
            </motion.div>
          </nav>

          {/* Mobile controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="home-mobile-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex min-h-touch min-w-touch items-center justify-center rounded-control border border-border bg-surface text-ink-secondary transition-colors duration-fast hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        <div
          id="home-mobile-menu"
          className={cn(
            'overflow-hidden border-t border-border bg-surface transition-all duration-base ease-out md:hidden motion-reduce:transition-none',
            mobileMenuOpen
              ? 'max-h-64 opacity-100'
              : 'pointer-events-none max-h-0 border-t-0 opacity-0',
          )}
        >
          <nav aria-label="Mobile home navigation" className="flex flex-col gap-1 px-4 py-3">
            <a
              href="#features"
              onClick={(event) => {
                event.preventDefault();
                handleNavClick('features');
              }}
              className="flex min-h-touch items-center rounded-control px-3 text-sm font-medium text-ink-secondary transition-colors duration-fast hover:bg-surface-subtle hover:text-ink"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={(event) => {
                event.preventDefault();
                handleNavClick('how-it-works');
              }}
              className="flex min-h-touch items-center rounded-control px-3 text-sm font-medium text-ink-secondary transition-colors duration-fast hover:bg-surface-subtle hover:text-ink"
            >
              How it works
            </a>
            <motion.div {...buttonInteraction} className="mt-1">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-touch w-full items-center justify-center rounded-control border border-accent/20 bg-accent px-4 text-sm font-semibold text-accent-foreground shadow-card transition-colors duration-fast hover:bg-accent-hover"
              >
                Open dashboard
              </Link>
            </motion.div>
          </nav>
        </div>
      </motion.header>

      <main id="home-content" className="flex-1">
        {/* Hero: text left, classroom photo right (stacks below text on mobile) */}
        <section
          ref={heroRef}
          className="px-4 pb-12 pt-10 sm:px-6 sm:pb-14 sm:pt-14 lg:px-10 lg:pb-16 lg:pt-16 xl:px-12"
        >
          <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16">
            {/* Hero Text: staggered with shared stagger + fadeUp variants */}
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="visible"
              className="text-center lg:text-left"
            >
              <motion.div variants={fadeUp}>
                <span className="inline-flex items-center rounded-badge border border-accent/30 bg-accent-subtle px-3.5 py-1 text-xs font-semibold tracking-wide text-accent">
                  Training institute management
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="mt-5 text-3xl font-bold leading-[1.12] tracking-[-0.03em] text-ink sm:text-5xl xl:text-[56px]"
              >
                Manage batches and students in{' '}
                <span className="relative inline-block whitespace-nowrap">
                  one place
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 12"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-full text-accent"
                  >
                    <motion.path
                      d="M2 8.5C58 2.5 152 2.5 218 8.5"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      variants={underlineDraw}
                      initial="hidden"
                      animate="visible"
                    />
                  </svg>
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg lg:mx-0"
              >
                EduTrack keeps your batches, trainers and student records organised, so you can
                find what you need in seconds.
              </motion.p>

              <motion.div
                variants={fadeUp}
                className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start"
              >
                <motion.div {...buttonInteraction}>
                  <Link
                    to="/dashboard"
                    className="inline-flex min-h-touch w-full items-center justify-center rounded-control border border-accent/20 bg-accent px-6 text-sm font-semibold text-accent-foreground shadow-card transition-colors duration-fast hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
                  >
                    Go to dashboard
                  </Link>
                </motion.div>
                <motion.div {...buttonInteraction}>
                  <a
                    href="#features"
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection('features');
                    }}
                    className="inline-flex min-h-touch w-full items-center justify-center rounded-control border border-border-strong bg-surface px-6 text-sm font-medium text-ink shadow-card transition-colors duration-fast hover:border-accent/45 hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
                  >
                    See features
                  </a>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Hero Photo: outer element fades in from right; inner element handles scroll parallax (1 transform per element) */}
            <motion.div
              variants={slideInRight}
              initial="hidden"
              animate="visible"
              className="mx-auto w-full max-w-xl lg:max-w-none"
            >
              <motion.div
                style={{ y: photoParallaxY }}
                className="overflow-hidden rounded-card border border-border bg-surface-subtle shadow-card"
              >
                <img
                  src="/classroom.jpg"
                  alt="An instructor leading a software training session in a bright modern classroom with students working on laptops"
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover"
                />
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Static Dashboard Preview (No API calls) */}
        <section
          aria-label="Dashboard preview with sample data"
          className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10 lg:pb-24 xl:px-12"
        >
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="mx-auto w-full max-w-[1360px]"
          >
            <Card className="overflow-hidden border-border-strong/80 p-5 sm:p-7 lg:p-8">
              <div className="mb-5 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold tracking-tight text-ink sm:text-base">
                  Dashboard
                </span>
                <span className="inline-flex items-center rounded-badge border border-border bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                  Sample data
                </span>
              </div>

              {/* 3 Sample Stat Cards (counts animate from 0 once) */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:gap-5">
                {SAMPLE_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className={cn(
                      'relative overflow-hidden rounded-card border bg-surface-subtle/50 p-4 sm:p-5 lg:p-6',
                      stat.accent ? 'border-accent/35' : 'border-border',
                    )}
                  >
                    {stat.accent ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[2px] bg-accent/80"
                      />
                    ) : null}
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-[-0.02em] text-ink tabular-nums sm:text-3xl lg:text-4xl">
                      <CountUp value={stat.value} onceKey={`home-stat-${stat.label}`} />
                    </p>
                  </div>
                ))}
              </div>

              {/* 3 Sample Batch Rows: enter one by one when in view */}
              <motion.ul
                aria-label="Sample batches"
                variants={stagger}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="mt-5 divide-y divide-border overflow-hidden rounded-card border border-border bg-surface lg:mt-6"
              >
                {SAMPLE_BATCHES.map((batch, index) => (
                  <motion.li
                    key={batch.name}
                    custom={index}
                    variants={rowFadeIn}
                    className="flex flex-col gap-2 px-4 py-3.5 transition-colors duration-fast hover:bg-surface-hover sm:grid sm:grid-cols-[1.5fr_1fr_auto] sm:items-center sm:gap-4 sm:px-6 lg:py-4"
                  >
                    <span className="text-sm font-semibold text-ink sm:text-[15px]">
                      {batch.name}
                    </span>
                    <span className="text-sm text-ink-muted">{batch.trainer}</span>
                    <div className="sm:justify-self-end">
                      <StatusBadge status={batch.status} />
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            </Card>
          </motion.div>
        </section>

        {/* Features ("What you can do") */}
        <section
          id="features"
          className="relative scroll-mt-20 bg-surface/40 px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24 xl:px-12"
        >
          {/* Divider line grows left to right */}
          <motion.div
            aria-hidden="true"
            variants={dividerGrow}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="absolute inset-x-0 top-0 h-px origin-left bg-border"
          />

          <div className="mx-auto w-full max-w-[1360px]">
            <motion.h2
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="text-center text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl lg:text-4xl"
            >
              What you can do
            </motion.h2>

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-6"
            >
              {FEATURES.map(({ title, description, icon: Icon }, index) => (
                <motion.div
                  key={title}
                  custom={index}
                  variants={fadeUp}
                  className="h-full"
                >
                  <Card
                    padded
                    className="flex h-full flex-col gap-4 hover:border-accent/35 lg:p-7"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-control border border-accent/25 bg-accent-subtle text-accent"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                        {title}
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                        {description}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="relative scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24 xl:px-12"
        >
          {/* Divider line grows left to right */}
          <motion.div
            aria-hidden="true"
            variants={dividerGrow}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="absolute inset-x-0 top-0 h-px origin-left bg-border"
          />

          <div className="mx-auto w-full max-w-[1360px]">
            <motion.h2
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="text-center text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl lg:text-4xl"
            >
              How it works
            </motion.h2>

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 lg:mt-12 lg:gap-12"
            >
              {STEPS.map(({ step, title, description }, index) => (
                <motion.div
                  key={step}
                  custom={index}
                  variants={fadeUp}
                  className="text-center"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                    {step}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink sm:text-xl">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                    {description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
