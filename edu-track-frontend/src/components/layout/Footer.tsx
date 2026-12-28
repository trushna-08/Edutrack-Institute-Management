import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const FOOTER_PAGES = [
  { label: 'Home', to: '/' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Batches', to: '/batches' },
  { label: 'Students', to: '/students' },
] as const;

export interface FooterProps {
  /** Adds bottom clearance so the fixed mobile bottom navigation never covers the footer. */
  withMobileNavOffset?: boolean;
  className?: string;
}

export function Footer({ withMobileNavOffset = false, className }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className={cn(
        'w-full bg-footer text-footer-foreground',
        withMobileNavOffset
          ? 'pb-[calc(theme(spacing.bottom-nav)+2rem+env(safe-area-inset-bottom))] md:pb-8'
          : 'pb-8',
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[1040px] px-6 pt-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {/* Column 1: Brand */}
          <div className="space-y-2">
            <p className="text-base font-semibold text-footer-foreground">EduTrack</p>
            <p className="text-sm leading-relaxed text-footer-muted">
              Batch and student records for your institute.
            </p>
          </div>

          {/* Column 2: Pages */}
          <nav aria-label="Footer navigation" className="space-y-3">
            <h2 className="text-sm font-semibold text-footer-foreground">Pages</h2>
            <ul className="space-y-2">
              {FOOTER_PAGES.map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="inline-block rounded-sm text-sm text-footer-muted underline-offset-4 hover:text-footer-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-footer"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Contact */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-footer-foreground">Contact</h2>
            <ul className="space-y-2 text-sm text-footer-muted">
              <li>Marvellous Infosystem</li>
              <li>
                <a
                  href="tel:9999666222"
                  className="inline-block rounded-sm text-sm text-footer-muted underline-offset-4 hover:text-footer-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-footer"
                >
                  9999666222
                </a>
              </li>
              <li>
                <a
                  href="mailto:edutrack@gmail.com"
                  className="inline-block rounded-sm text-sm text-footer-muted underline-offset-4 hover:text-footer-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-footer"
                >
                  edutrack@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 border-t border-footer-border pt-6">
          <p className="text-sm text-footer-muted">© {currentYear} EduTrack</p>
        </div>
      </div>
    </footer>
  );
}
