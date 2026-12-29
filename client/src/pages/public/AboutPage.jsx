import React from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Info, Heart, Sparkles, CheckCircle2, Mail } from 'lucide-react';
import Container from '../../components/ui/Container';
import PageHeader from '../../components/ui/PageHeader';
import AboutChilikaSection from '../../components/about/AboutChilikaSection';

export const AboutPage = () => {
  const { t } = useTranslation();

  const team = [
    { name: 'Person 1', role: 'Backend & Database Lead', focus: 'API Architecture, PostgreSQL, Prisma, Auth & Ingest' },
    { name: 'Person 2', role: 'Frontend: Public Site & Reporting', focus: 'Citizen Reporting, Layout, i18n English/Odia, UX' },
    { name: 'Person 3', role: 'Frontend: Admin Dashboard & Maps', focus: 'Interactive Leaflet Maps, Verification Workflow, Recharts' },
    { name: 'Person 4', role: 'Explore Chilika, Content & Water', focus: 'Field Biodiversity, Water Stations, Eco Directory' },
    { name: 'Person 5', role: 'UI/UX Design, QA & Coordinator', focus: 'Figma Design System, Testing, User Studies, Documentation' },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="pt-12 sm:pt-16 pb-8">
        <Container size="narrow">
          <PageHeader
            badge={
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lagoon-50 text-lagoon-700 font-semibold text-xs border border-lagoon-200">
                <Info className="w-3.5 h-3.5" />
                Conservation Platform
              </span>
            }
            title={t('about.title')}
            subtitle={t('about.subtitle')}
          />

          {/* Section 1: Mission */}
          <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-lagoon-600 shrink-0" />
              <span className="bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent">
                {t('about.missionTitle')}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t('about.missionDesc')}
            </p>
          </div>
        </Container>
      </div>

      {/* Rich About Chilika Section */}
      <AboutChilikaSection compactAction={false} />

      <div className="py-12 sm:py-16">
        <Container size="narrow">
          <div className="space-y-10">
            {/* Section 3: Privacy & Whistleblower Policy */}
            <div className="bg-ocean-50/70 p-6 sm:p-10 rounded-3xl border border-ocean-200/80 shadow-sm space-y-4">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-ocean-700 shrink-0" />
                <span className="bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent">
                  {t('about.privacyTitle')}
                </span>
              </h2>
              <p className="text-sm sm:text-base text-ocean-900 leading-relaxed">
                {t('about.privacyDesc')}
              </p>
            </div>

            {/* Section 4: Future Roadmap */}
            <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent">
                {t('about.futureTitle')}
              </h2>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-lagoon-600 shrink-0 mt-0.5" />
                  <span>{t('about.futureItem1')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-lagoon-600 shrink-0 mt-0.5" />
                  <span>{t('about.futureItem2')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-lagoon-600 shrink-0 mt-0.5" />
                  <span>{t('about.futureItem3')}</span>
                </li>
              </ul>
            </div>

            {/* Section 5: Team Credits */}
            <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
                <Heart className="w-5 h-5 text-rose-500 shrink-0" />
                <span className="bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent">
                  Development Team (Minor Project)
                </span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {team.map((m, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="text-sm font-bold text-slate-900">{m.name}</div>
                    <div className="text-xs font-semibold text-lagoon-700">{m.role}</div>
                    <div className="text-xs text-slate-500">{m.focus}</div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-slate-400" />
                  ecowatch.chilika@gmail.com
                </span>
                <span>Bhubaneswar, Odisha</span>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
};

export default AboutPage;
