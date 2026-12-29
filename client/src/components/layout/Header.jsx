import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Menu,
  X,
  Home,
  ShieldAlert,
  MapPin,
  Camera,
  Droplet,
  FileText,
  Search,
  Info,
  ChevronRight,
  ChevronDown,
  Waves,
  Landmark,
} from 'lucide-react';
import LanguageSwitch from './LanguageSwitch';
import Container from '../ui/Container';

export const Header = () => {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: t('nav.home'), icon: Home },
    { to: '/report', label: t('nav.report'), icon: ShieldAlert, highlight: true },
    { to: '/map', label: t('nav.map'), icon: MapPin },
    { to: '/gallery', label: t('nav.gallery'), icon: Camera },
    { to: '/water', label: t('nav.water'), icon: Droplet },
    { to: '/guidelines', label: t('nav.guidelines'), icon: FileText },
    { to: '/track', label: t('nav.track'), icon: Search },
    { to: '/about', label: t('nav.about'), icon: Info },
  ];

  const primaryLinks = navLinks.filter((link) => !link.highlight);
  const reportLink = navLinks.find((link) => link.highlight);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close menu on outside click or Escape key
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.04)] transition-all">
      <Container>
        <div className="flex items-center justify-between gap-4 h-16 sm:h-[72px]">
          {/* Logo & Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none focus:ring-2 focus:ring-lagoon-500 rounded-xl p-1 min-w-0 shrink-0"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-lagoon-700 via-lagoon-600 to-ocean-500 flex items-center justify-center text-white shadow-md shadow-lagoon-600/20 ring-1 ring-white/30 group-hover:scale-105 transition shrink-0">
              <span className="text-lg sm:text-2xl" role="img" aria-label="Dolphin">🐬</span>
            </div>
            <div className="min-w-0">
              <span className="text-sm sm:text-lg font-bold tracking-tight text-slate-900 group-hover:text-lagoon-700 transition block leading-tight truncate">
                {t('nav.brand')}
              </span>
              <span className="hidden xl:block text-[10px] font-semibold text-slate-500 tracking-[0.14em] uppercase mt-0.5">
                Chilika Lagoon Stewardship
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Bar */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/70"
          >
            {primaryLinks.map((link) => {
              if (link.to === '/gallery') {
                return (
                  <div key={link.to} className="relative group">
                    <NavLink
                      to={link.to}
                      className={({ isActive }) =>
                        `inline-flex items-center gap-1 px-2 xl:px-3 py-1.5 rounded-xl text-xs xl:text-[13px] font-medium whitespace-nowrap transition-all ${
                          isActive
                            ? 'bg-white text-lagoon-700 font-semibold shadow-sm ring-1 ring-slate-200/70'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                        }`
                      }
                    >
                      <span>{link.label}</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60 transition-transform duration-200 group-hover:rotate-180" />
                    </NavLink>

                    {/* Gallery Quick-Jump Dropdown */}
                    <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 absolute left-0 top-full pt-2 z-50 w-56">
                      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200/90 p-1.5 space-y-0.5">
                        <Link
                          to="/gallery"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 transition"
                        >
                          <Camera className="w-3.5 h-3.5 text-slate-500" />
                          <span>{t('gallery.all')}</span>
                        </Link>
                        <Link
                          to="/gallery?category=lake"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-lagoon-50 hover:text-lagoon-800 transition"
                        >
                          <Waves className="w-3.5 h-3.5 text-lagoon-600" />
                          <span>{t('gallery.lakes')}</span>
                        </Link>
                        <Link
                          to="/gallery?category=temple"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-amber-50 hover:text-amber-800 transition"
                        >
                          <Landmark className="w-3.5 h-3.5 text-amber-600" />
                          <span>{t('gallery.temples')}</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-2 xl:px-3 py-1.5 rounded-xl text-xs xl:text-[13px] font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-white text-lagoon-700 font-semibold shadow-sm ring-1 ring-slate-200/70'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <LanguageSwitch />
            {reportLink && (
              <NavLink
                to={reportLink.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 rounded-xl text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-rose-700 text-white shadow-md shadow-rose-600/25 ring-2 ring-rose-200'
                      : 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-sm shadow-rose-600/20 hover:from-rose-700 hover:to-rose-600 hover:shadow-md'
                  }`
                }
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{reportLink.label}</span>
              </NavLink>
            )}
          </div>

          {/* Mobile / Tablet Menu Button & Dropdown */}
          <div className="relative lg:hidden" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`p-2.5 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-lagoon-500 min-h-[44px] min-w-[44px] flex items-center justify-center ${
                menuOpen
                  ? 'bg-lagoon-50 text-lagoon-700 border-lagoon-200 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200/90 hover:text-slate-900 hover:bg-slate-50 shadow-xs'
              }`}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <nav
                aria-label="Main Navigation"
                role="menu"
                className="absolute right-0 mt-3 w-[calc(100vw-2rem)] sm:w-80 max-w-sm bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl shadow-slate-900/12 border border-slate-200/90 overflow-hidden z-50 origin-top-right"
              >
                <div className="px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-lagoon-50/40 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                    Navigation
                  </span>
                  <span className="text-[11px] font-semibold text-lagoon-700">
                    {t('nav.brand')}
                  </span>
                </div>

                <div className="p-2 max-h-[calc(100vh-10rem)] overflow-y-auto space-y-1">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        end={link.to === '/'}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                          `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[44px] ${
                            link.highlight
                              ? isActive
                                ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-sm shadow-rose-600/20'
                                : 'bg-rose-50/90 text-rose-700 hover:bg-rose-100/90 border border-rose-200/60'
                              : isActive
                              ? 'bg-lagoon-50 text-lagoon-800 font-semibold ring-1 ring-lagoon-200/70'
                              : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/70'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                link.highlight
                                  ? isActive
                                    ? 'bg-white/20 text-white'
                                    : 'bg-rose-100 text-rose-600'
                                  : isActive
                                  ? 'bg-lagoon-100 text-lagoon-700'
                                  : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-700'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </span>
                            <span className="flex-1">{link.label}</span>
                            <ChevronRight
                              className={`w-4 h-4 shrink-0 transition-transform ${
                                isActive
                                  ? link.highlight
                                    ? 'text-white/80'
                                    : 'text-lagoon-600'
                                  : 'text-slate-300 group-hover:translate-x-0.5 group-hover:text-slate-400'
                              }`}
                            />
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>

                {/* Language Switch inside menu to keep navbar minimal */}
                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Language</span>
                  <LanguageSwitch />
                </div>
              </nav>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
};

export default Header;
