import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, MessageCircle, Moon, Sun, UserRound, X } from 'lucide-react';
import { company } from '../data/company';
import { services } from '../data/offers';
import { software } from '../data/software';
import { useAuth } from '../lib/auth';
import Helper from './Helper';
import { Logo } from './Logo';
import { cx } from './ui';

const serviceLinks = Object.entries(services).map(([id, s]) => [`/services/${id}`, s.nav]);
const softwareLinks = Object.entries(software).map(([id, s]) => [`/products/${id}`, s.nav]);
const menuLinks = [...softwareLinks, serviceLinks[0], serviceLinks.at(-1)];

function useTheme() {
  const [dark, setDark] = useState(null); // null until the browser's choice is known, so the prepared page fits
  useEffect(() => {
    if (dark === null) { let t = null; try { t = localStorage.getItem('theme'); } catch { /* private mode */ } setDark(t === 'dark'); return; }
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* private mode */ }
  }, [dark]);
  return [dark, () => setDark((d) => !d)];
}

function ServicesMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, []);
  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className={cx('flex items-center gap-1 rounded-full px-3 py-2 text-[17px] font-semibold hover:text-brand', /^\/(services|products\/)/.test(pathname) ? 'text-brand' : 'text-ink')}>
        Software <ChevronDown className={cx('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div className="card absolute left-0 top-full mt-2 w-72 p-2 shadow-2xl shadow-navy/25">
          {menuLinks.map(([to, label]) => <Link key={to} to={to} className="block rounded-2xl px-4 py-2 font-semibold text-ink hover:bg-mist hover:text-brand">{label}</Link>)}
        </div>
      )}
    </div>
  );
}

const main = [['/products', 'Live demos'], ['/plan', 'Make a plan'], ['/tools', 'Free tools'], ['/guides', 'Guides'], ['/pricing', 'Prices']];

export default function Layout({ children }) {
  const { user } = useAuth();
  const [dark, toggle] = useTheme();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const account = user ? [user.role === 'admin' ? '/admin' : '/account', user.role === 'admin' ? 'Admin' : 'Account'] : ['/login', 'Sign in'];

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded focus:bg-card focus:px-4 focus:py-2">Skip to content</a>
      <header className="sticky top-0 z-40 bg-page/95 backdrop-blur">
        <div className="wrap flex h-20 items-center justify-between gap-4">
          <Link to="/" aria-label="Nipunantra home"><Logo /></Link>
          <nav aria-label="Main" className="hidden items-center lg:flex">
            <ServicesMenu />
            {main.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => cx('rounded-full px-3 py-2 text-[17px] font-semibold hover:text-brand', isActive ? 'text-brand' : 'text-ink')}>{label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-1">
            <button type="button" className="icon-btn" onClick={toggle} aria-label={dark ? 'Use light colours' : 'Use dark colours'}>{dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
            <Link to={account[0]} className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[17px] font-semibold text-ink hover:text-brand lg:flex"><UserRound className="h-4 w-4" aria-hidden />{account[1]}</Link>
            <Link to="/contact" className="btn ml-1 hidden sm:inline-flex">Talk to a person</Link>
            <button type="button" className="icon-btn lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        {open && (
          <nav aria-label="Mobile" className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-line bg-page lg:hidden">
            <div className="wrap grid gap-0.5 py-4">
              {[...main, account, ['/contact', 'Contact']].map(([to, label]) => <NavLink key={to} to={to} className="rounded-lg px-3 py-3 text-lg font-semibold text-ink">{label}</NavLink>)}
              <p className="mt-3 border-t border-line px-3 pb-1 pt-4 text-sm font-semibold">Software</p>
              {menuLinks.map(([to, label]) => <NavLink key={to} to={to} className="rounded-lg px-3 py-2.5 font-medium text-ink">{label}</NavLink>)}
            </div>
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">{children}</main>

      <footer className="mt-24 bg-navy text-[#C9D7E8]">
        <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.1fr_1fr_1fr_1.3fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs leading-relaxed">Nipun, skilled. Yantra, machine. Business software and websites from Agra, since March 2024.</p>
          </div>
          <FootList title="Software" links={softwareLinks} />
          <FootList title="Services" links={[...serviceLinks, ['/pricing', 'Prices'], ['/plan', 'Make a plan']]} />
          <FootList title="Learn" links={[['/products', 'Live demos'], ['/guides', 'Guides'], ['/faq', 'Questions'], ['/tools', 'Free tools'], ['/testimonials', 'Reviews'], ['/about', 'About us'], ['/contact', 'Contact'], account]} />
          <div>
            <h3 className="mb-3 font-semibold !text-white">Contact</h3>
            <ul className="space-y-2.5">
              <li><a className="hover:text-white" href={company.phoneLink}>{company.phone}</a></li>
              <li><a className="inline-flex items-center gap-2 hover:text-white" href={company.whatsapp} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" aria-hidden />WhatsApp</a></li>
              <li><a className="break-all hover:text-white" href={`mailto:${company.email}`}>{company.email}</a></li>
              <li>{company.city}</li>
              <li>{company.hours}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="wrap flex flex-wrap justify-between gap-x-6 gap-y-2 py-5 text-sm">
            <span>© {new Date().getFullYear()} {company.name}</span>
            <span className="flex flex-wrap gap-x-5 gap-y-2">
              <Link className="hover:text-white" to="/privacy-policy">Privacy</Link><Link className="hover:text-white" to="/terms-of-service">Terms</Link><Link className="hover:text-white" to="/refund-policy">Refunds</Link>
            </span>
          </div>
        </div>
      </footer>
      {pathname !== '/' && !/^\/(admin|demos)/.test(pathname) && <Helper />}
    </div>
  );
}

const FootList = ({ title, links }) => (
  <div>
    <h3 className="mb-3 font-semibold !text-white">{title}</h3>
    <ul className="space-y-2.5">{links.map(([to, label]) => <li key={to}><Link className="hover:text-white" to={to}>{label}</Link></li>)}</ul>
  </div>
);
