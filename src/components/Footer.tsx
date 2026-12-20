import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#09090D]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link to="/" className="font-display text-xl font-semibold tracking-tight text-white">
              AutoVista <span className="text-[#E11D2E]">Motors</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9A9AA6]">
              Certified luxury and performance vehicles curated in Miami’s Design District. Every
              car passes a 210-point inspection with transparent pricing, flexible financing, and a
              7-day return guarantee.
            </p>
            <p className="mt-5 text-sm text-[#C9C9D1]">
              480 Mercer Boulevard, Design District, Miami, FL 33137
            </p>
            <p className="mt-1 text-sm tabular-nums text-[#9A9AA6]">
              (555) 019-4820 <span aria-hidden="true">·</span> concierge@autovistamotors.com
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Showroom</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9A9AA6]">
              <li>
                <Link to="/cars" className="transition-colors hover:text-white">
                  Browse Inventory
                </Link>
              </li>
              <li>
                <Link to="/cars?bodyType=SUV" className="transition-colors hover:text-white">
                  Luxury SUVs
                </Link>
              </li>
              <li>
                <Link to="/cars?bodyType=Electric" className="transition-colors hover:text-white">
                  Electric Vehicles
                </Link>
              </li>
              <li>
                <Link to="/test-drive" className="transition-colors hover:text-white">
                  Book a Test Drive
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Ownership</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9A9AA6]">
              <li>
                <Link to="/finance" className="transition-colors hover:text-white">
                  EMI Calculator
                </Link>
              </li>
              <li>
                <Link to="/finance#documents" className="transition-colors hover:text-white">
                  Financing Documents
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-white">
                  Showroom Hours & Map
                </Link>
              </li>
              <li>
                <Link to="/contact#inquiry" className="transition-colors hover:text-white">
                  Contact Concierge
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-[#9A9AA6] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} AutoVista Motors. All rights reserved.</p>
          <p>Mon–Fri 9:00 AM–8:00 PM · Sat–Sun 10:00 AM–6:00 PM</p>
        </div>
      </div>
    </footer>
  );
}
