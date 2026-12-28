import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { ThemeToggle } from './ThemeToggle';
import { Footer } from './Footer';

const SIDEBAR_STORAGE_KEY = 'edutrack-sidebar-collapsed';

function readCollapsedState(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState<boolean>(() => readCollapsedState());

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-foreground focus:shadow-panel"
      >
        Skip to main content
      </a>

      {/* Desktop collapsible sidebar */}
      <Sidebar collapsed={collapsed} onToggleCollapse={handleToggleCollapse} />

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface px-4 md:hidden">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-control bg-accent text-accent-foreground shadow-card">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-[-0.02em] text-ink">
              Edu<span className="text-accent">Track</span>
            </span>
          </Link>
          <ThemeToggle compact />
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="w-full flex-1 px-4 pb-8 pt-6 focus:outline-none sm:px-6 md:pb-12 md:pt-8 lg:px-8 xl:px-10 2xl:px-12"
        >
          {children}
        </main>

        <Footer withMobileNavOffset />
      </div>

      {/* Mobile bottom navigation */}
      <MobileNav />
    </div>
  );
}
