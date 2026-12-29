import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, CheckCircle2, Clock, AlertCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import { trackReport } from '../../api/reports';
import { formatDate } from '../../utils/date';
import Container from '../../components/ui/Container';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';

export const TrackPage = () => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [code, setCode] = useState(initialCode);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTrack = async (searchCode) => {
    const targetCode = (searchCode || code).trim();
    if (!targetCode) return;

    // Pattern check: CHK-YYYY-NNNN
    const pattern = /^CHK-\d{4}-\d{4}$/i;
    if (!pattern.test(targetCode)) {
      setError(t('track.invalidFormat'));
      setReport(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await trackReport(targetCode);
      setReport(res.data || res);
      setSearchParams({ code: targetCode });
    } catch (err) {
      setReport(null);
      setError(err.message || 'We could not find this reference code.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      handleTrack(initialCode);
    }
  }, [initialCode]);

  // Timeline steps computation
  const getTimelineSteps = () => {
    if (!report) return [];

    const isRejected = report.status === 'rejected';

    const steps = [
      {
        id: 'submitted',
        title: t('track.steps.submitted'),
        date: formatDate(report.createdAt),
        done: true,
      },
      {
        id: isRejected ? 'rejected' : 'verified',
        title: isRejected ? t('track.steps.rejected') : t('track.steps.verified'),
        date: report.updatedAt ? formatDate(report.updatedAt) : null,
        done: ['verified', 'in_progress', 'resolved', 'rejected'].includes(report.status),
        active: report.status === (isRejected ? 'rejected' : 'verified'),
        isRejected,
      },
      ...(!isRejected
        ? [
            {
              id: 'in_progress',
              title: t('track.steps.in_progress'),
              date: report.status === 'in_progress' ? formatDate(report.updatedAt) : null,
              done: ['in_progress', 'resolved'].includes(report.status),
              active: report.status === 'in_progress',
            },
            {
              id: 'resolved',
              title: t('track.steps.resolved'),
              date: report.status === 'resolved' ? formatDate(report.updatedAt) : null,
              done: report.status === 'resolved',
              active: report.status === 'resolved',
            },
          ]
        : []),
    ];

    return steps;
  };

  const timelineSteps = getTimelineSteps();

  return (
    <div className="py-10 sm:py-16 bg-slate-50 min-h-screen">
      <Container size="narrow">
        <PageHeader
          badge={
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ocean-50 text-ocean-700 font-semibold text-xs border border-ocean-200">
              <Clock className="w-3.5 h-3.5" />
              Live Investigation Tracking
            </span>
          }
          title={t('track.title')}
          subtitle={t('track.subtitle')}
        />

        {/* Search Box */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 mb-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleTrack();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="flex-1">
              <Input
                placeholder={t('track.inputPlaceholder')}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError(null);
                }}
                className="font-mono text-base tracking-wider uppercase"
              />
            </div>
            <Button
              type="submit"
              size="md"
              loading={loading}
              className="bg-lagoon-600 hover:bg-lagoon-700 text-white min-w-[140px]"
            >
              <Search className="w-4 h-4 mr-2" />
              {t('track.button')}
            </Button>
          </form>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="text-xs text-slate-400">
            Tip: Try sample reference code <button onClick={() => setCode('CHK-2026-0014')} className="underline hover:text-lagoon-700 font-mono">CHK-2026-0014</button> or <button onClick={() => setCode('CHK-2026-0012')} className="underline hover:text-lagoon-700 font-mono">CHK-2026-0012</button>
          </div>
        </div>

        {/* Results Card */}
        {report && (
          <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Reference Code
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 font-mono tracking-wide mt-0.5">
                  {report.referenceCode}
                </h3>
              </div>
              <div>
                <Badge
                  tone={
                    report.status === 'resolved'
                      ? 'teal'
                      : report.status === 'in_progress'
                      ? 'blue'
                      : report.status === 'rejected'
                      ? 'red'
                      : 'green'
                  }
                  size="lg"
                >
                  {report.status.toUpperCase().replace('_', ' ')}
                </Badge>
              </div>
            </div>

            {/* Quick Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-slate-400 block mb-1">Category:</span>
                <span className="font-semibold text-slate-800 text-sm">
                  {i18n.language === 'or' ? report.categoryNameOr || report.categoryNameEn : report.categoryNameEn}
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-slate-400 block mb-1">Incident Area:</span>
                <span className="font-semibold text-slate-800 text-sm">
                  {report.locationName || 'Chilika Lake Boundary'}
                </span>
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-6 pt-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {t('track.timeline')}
              </h4>

              <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {timelineSteps.map((step, idx) => (
                  <div key={idx} className="relative flex items-start gap-4">
                    {/* Step Icon */}
                    <div
                      className={`absolute -left-6 sm:-left-8 w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold ring-4 ring-white ${
                        step.isRejected
                          ? 'bg-rose-600 text-white'
                          : step.done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {step.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                    </div>

                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span
                          className={`text-sm font-semibold ${
                            step.active
                              ? 'text-lagoon-800 font-bold'
                              : step.done
                              ? 'text-slate-900'
                              : 'text-slate-400'
                          }`}
                        >
                          {step.title}
                        </span>
                        {step.date && (
                          <span className="text-xs text-slate-400 font-mono">
                            {step.date}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
};

export default TrackPage;
