import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, PhoneCall, HeartHandshake, ExternalLink, Lock } from 'lucide-react';
import Container from '../ui/Container';

export const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="mt-auto bg-slate-900 text-slate-300 border-t border-slate-800">
      <Container>
        <div className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Project Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-lagoon-600 flex items-center justify-center text-white">
                <span className="text-xl">🐬</span>
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                {t('nav.brand')}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              A community-driven citizen science and sustainable eco-tourism platform dedicated to the preservation of Chilika Ramsar Wetland.
            </p>
            <div className="pt-2 text-xs text-slate-500">
              Approved Minor Project Initiative · 2026 Phase 1
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Explore & Participate
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/report" className="text-rose-400 hover:text-rose-300 font-medium transition">
                  {t('nav.report')}
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-white transition">
                  {t('nav.map')}
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-white transition">
                  {t('nav.explore')}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-white transition">
                  {t('nav.gallery')}
                </Link>
              </li>
              <li>
                <Link to="/water" className="hover:text-white transition">
                  {t('nav.water')}
                </Link>
              </li>
              <li>
                <Link to="/guidelines" className="hover:text-white transition">
                  {t('nav.guidelines')}
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-white transition">
                  {t('nav.track')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Conservation Contacts */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Wildlife Emergency
            </h4>
            <div className="space-y-3 text-xs sm:text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <PhoneCall className="w-4 h-4 text-lagoon-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-slate-200 font-medium">CDA Dolphin Helpline</div>
                  <div className="text-slate-400">1800-345-6789 (Toll Free)</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-slate-200 font-medium">Nalabana Forest Range</div>
                  <div className="text-slate-400">+91 (06756) 220014</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <HeartHandshake className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-slate-200 font-medium">Mangalajodi Bird Patrol</div>
                  <div className="text-slate-400">+91 97771 89201</div>
                </div>
              </div>
            </div>
          </div>

          {/* Col 4: Licensing & Legal */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Open Data & Credits
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline hover:text-white">OpenStreetMap</a> contributors.
              Species and ecological media contributed under Creative Commons (CC BY-SA 4.0).
            </p>
            <div className="pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 bg-slate-800/80 hover:bg-slate-800 hover:text-slate-200 border border-slate-700/60 transition"
              >
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>CDA Verifier & Admin Login</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 text-center sm:text-left">
          <div>
            © {new Date().getFullYear()} Chilika EcoWatch Team. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link to="/about" className="hover:text-slate-300 transition">
              About Project
            </Link>
            <Link to="/guidelines" className="hover:text-slate-300 transition">
              Guidelines
            </Link>
            <a
              href="https://chilika.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300 transition inline-flex items-center gap-1"
            >
              Chilika Development Authority <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
