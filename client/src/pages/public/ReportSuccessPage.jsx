import React, { useState } from 'react';
import { useLocation, useSearchParams, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Copy, Check, ArrowRight, RotateCcw, Home, Clock, ShieldCheck } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import Container from '../../components/ui/Container';
import Button from '../../components/ui/Button';

export const ReportSuccessPage = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const referenceCode = location.state?.code || searchParams.get('code');

  // If no code, redirect back to report form
  if (!referenceCode) {
    return <Navigate to="/report" replace />;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(referenceCode);
    setCopied(true);
    toast.success(t('common.copied'));
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="py-14 sm:py-20 bg-slate-50 min-h-screen">
      <Container size="narrow">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 sm:p-12 text-center space-y-8">
          {/* Success Check Icon */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.15]">
              {t('success.title')}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto">
              {t('success.subtitle')}
            </p>
          </div>

          {/* Reference Code Card */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 max-w-md mx-auto space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t('success.codeLabel')}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="text-xl sm:text-3xl font-mono font-extrabold text-lagoon-800 tracking-wider break-all">
                {referenceCode}
              </span>
              <button
                onClick={handleCopy}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 shadow-sm transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                title="Copy reference code"
                aria-label="Copy reference code"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Copy className="w-5 h-5 text-slate-500" />
                )}
              </button>
            </div>
          </div>

          {/* Explanation Section */}
          <div className="bg-ocean-50/60 rounded-2xl border border-ocean-100 p-6 text-left space-y-4 max-w-lg mx-auto">
            <h3 className="text-sm font-bold text-ocean-950 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-ocean-600" />
              {t('success.whatNextTitle')}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-ocean-900">
              <li className="flex items-start gap-2">
                <span className="font-bold text-ocean-600">1.</span>
                <span>{t('success.step1')}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-ocean-600">2.</span>
                <span>{t('success.step2')}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-ocean-600">3.</span>
                <span>{t('success.step3')}</span>
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to={`/track?code=${encodeURIComponent(referenceCode)}`} className="w-full sm:w-auto">
              <Button size="md" className="w-full sm:w-auto bg-lagoon-600 hover:bg-lagoon-700">
                <span>{t('success.trackButton')}</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/report" className="w-full sm:w-auto">
              <Button variant="outline" size="md" className="w-full sm:w-auto">
                <RotateCcw className="w-4 h-4 mr-2" />
                <span>{t('success.submitAnother')}</span>
              </Button>
            </Link>
            <Link to="/" className="w-full sm:w-auto">
              <Button variant="ghost" size="md" className="w-full sm:w-auto">
                <Home className="w-4 h-4 mr-2" />
                <span>{t('common.backHome')}</span>
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default ReportSuccessPage;
