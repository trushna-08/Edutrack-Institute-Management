import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Compass } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, EmptyState, Skeleton, ToastProvider } from '@/components/ui';
import { pageTransition, TRANSITIONS } from '@/lib/motion';
import { ThemeProvider } from '@/lib/theme';

const HomePage = lazy(() =>
  import('@/features/home/HomePage').then((mod) => ({ default: mod.HomePage })),
);
const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((mod) => ({ default: mod.DashboardPage })),
);
const BatchesPage = lazy(() =>
  import('@/features/batches/BatchesPage').then((mod) => ({ default: mod.BatchesPage })),
);
const BatchDetailPage = lazy(() =>
  import('@/features/batches/BatchDetailPage').then((mod) => ({ default: mod.BatchDetailPage })),
);
const StudentsPage = lazy(() =>
  import('@/features/students/StudentsPage').then((mod) => ({ default: mod.StudentsPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function PageLoadingFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading page">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>
      <Skeleton className="h-64 w-full rounded-card" />
    </div>
  );
}

function HomeLoadingFallback() {
  return (
    <div
      className="min-h-screen bg-canvas px-4 py-16 sm:px-6"
      aria-busy="true"
      aria-label="Loading home page"
    >
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="mx-auto h-6 w-48 rounded-badge" />
        <Skeleton className="mx-auto h-12 w-full max-w-xl" />
        <Skeleton className="mx-auto h-5 w-3/4 max-w-md" />
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <Card>
      <EmptyState
        icon={<Compass className="h-6 w-6" />}
        title="Page not found"
        description="The page you requested does not exist."
        action={
          <Link
            to="/dashboard"
            className="inline-flex min-h-touch items-center justify-center rounded-control border border-accent/20 bg-accent px-4 text-sm font-semibold text-accent-foreground shadow-card transition-colors duration-fast hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            Back to dashboard
          </Link>
        }
      />
    </Card>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <AnimatePresence mode="wait">
      {isHome ? (
        <motion.div
          key="home"
          variants={pageTransition}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <Suspense fallback={<HomeLoadingFallback />}>
            <HomePage />
          </Suspense>
        </motion.div>
      ) : (
        <motion.div
          key="app-shell"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={TRANSITIONS.fast}
        >
          <AppShell>
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                variants={pageTransition}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <Suspense fallback={<PageLoadingFallback />}>
                  <Routes location={location}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/batches" element={<BatchesPage />} />
                    <Route path="/batches/:id" element={<BatchDetailPage />} />
                    <Route path="/students" element={<StudentsPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </AppShell>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <BrowserRouter>
              <AnimatedRoutes />
            </BrowserRouter>
          </ToastProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
