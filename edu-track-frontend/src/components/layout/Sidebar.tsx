import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  GraduationCap,
  Layers,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
} from 'lucide-react';
import { SPRING } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/batches', label: 'Batches', icon: Layers, end: false },
  { to: '/students', label: 'Students', icon: Users, end: false },
] as const;

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface md:flex',
        'transition-[width] duration-base ease-out motion-reduce:transition-none',
        collapsed ? 'w-sidebar-collapsed' : 'w-sidebar',
      )}
    >
      {/* Brand */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-border px-4',
          collapsed ? 'justify-center' : 'justify-between',
        )}
      >
        <NavLink
          to="/"
          className="flex items-center gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="EduTrack Home"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-accent text-accent-foreground shadow-card">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          {!collapsed ? (
            <span className="text-[17px] font-bold tracking-[-0.02em] text-ink">
              Edu<span className="text-accent">Track</span>
            </span>
          ) : null}
        </NavLink>
      </div>

      {/* Navigation links with shared layoutId sliding highlight */}
      <nav className="flex-1 space-y-1.5 p-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            aria-label={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                'relative flex min-h-touch items-center gap-3 rounded-control px-3 text-sm font-medium',
                'transition-colors duration-fast ease-out motion-reduce:transition-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                collapsed && 'justify-center px-0',
                isActive ? 'text-accent' : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive ? (
                  <motion.span
                    layoutId="sidebar-active-highlight"
                    transition={SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-control border border-accent/25 bg-accent-subtle"
                  >
                    {!collapsed ? (
                      <span className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-accent" />
                    ) : null}
                  </motion.span>
                ) : null}
                <Icon className="relative z-10 h-5 w-5 shrink-0" aria-hidden="true" />
                {!collapsed ? <span className="relative z-10 truncate">{label}</span> : null}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer: theme + collapse */}
      <div className="shrink-0 space-y-2 border-t border-border p-3">
        {collapsed ? (
          <div className="flex justify-center">
            <ThemeToggle compact />
          </div>
        ) : (
          <ThemeToggle />
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'flex min-h-touch w-full items-center gap-3 rounded-control px-3 text-sm font-medium text-ink-muted',
            'transition-colors duration-fast ease-out hover:bg-surface-subtle hover:text-ink motion-reduce:transition-none',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
            collapsed && 'justify-center px-0',
          )}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <>
              <PanelLeftClose className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
