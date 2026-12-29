import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck,
  VolumeX,
  Trash,
  LifeBuoy,
  Users,
  AlertOctagon,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { getGuidelines } from '../../api/content';
import { pickLang } from '../../utils/lang';
import Container from '../../components/ui/Container';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';

const GUIDELINE_ICONS = {
  ShieldCheck: ShieldCheck,
  VolumeX: VolumeX,
  Trash: Trash,
  LifeBuoy: LifeBuoy,
  Users: Users,
  AlertOctagon: AlertOctagon,
};

export const GuidelinesPage = () => {
  const { t } = useTranslation();
  const [guidelines, setGuidelines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchG = async () => {
      setLoading(true);
      try {
        const data = await getGuidelines();
        setGuidelines(data);
      } catch (err) {
        console.error('Failed to load guidelines', err);
      } finally {
        setLoading(false);
      }
    };
    fetchG();
  }, []);

  return (
    <div className="py-10 sm:py-16 bg-slate-50 min-h-screen">
      <Container size="narrow">
        <PageHeader
          badge={
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 font-semibold text-xs border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Lagoon Conservation Code
            </span>
          }
          title={t('guidelines.title')}
          subtitle={t('guidelines.subtitle')}
        />

        {loading ? (
          <div className="py-24 text-center">
            <Spinner size="lg" className="mx-auto mb-3 text-lagoon-600" />
            <p className="text-sm text-slate-500">Loading ethical guidelines...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {guidelines.map((g, idx) => {
              const IconComp = GUIDELINE_ICONS[g.icon] || ShieldCheck;
              return (
                <div
                  key={g.id || idx}
                  className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start gap-4 transition hover:border-lagoon-300"
                >
                  <div className="w-12 h-12 rounded-2xl bg-lagoon-50 text-lagoon-700 flex items-center justify-center shrink-0">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-lagoon-700">
                        0{g.sortOrder || idx + 1}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">
                        {pickLang(g, 'title')}
                      </h3>
                    </div>
                    {g.titleOr && (
                      <div className="text-xs font-odia text-slate-500 font-medium">
                        {g.titleOr}
                      </div>
                    )}
                    <p className="text-sm text-slate-600 leading-relaxed pt-1">
                      {pickLang(g, 'content')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* CTA to Report Form */}
        <div className="mt-12 bg-rose-50 border border-rose-200/80 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="space-y-1">
            <h4 className="text-lg font-bold text-rose-950">
              Witnessed a violation or hazardous pollution?
            </h4>
            <p className="text-xs sm:text-sm text-rose-800">
              Help authorities act immediately. Take photos from a safe distance and submit a report.
            </p>
          </div>
          <Link to="/report" className="shrink-0 w-full sm:w-auto">
            <Button size="md" className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 text-white shadow-md">
              <span>Report Incident</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </Link>
        </div>
      </Container>
    </div>
  );
};

export default GuidelinesPage;
