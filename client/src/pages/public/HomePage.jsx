import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Compass,
  ArrowRight,
  ShieldCheck,
  Droplet,
  Fish,
  Users,
  Eye,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { getPublicReports, getPublicStats } from '../../api/reports';
import { getStations } from '../../api/water';
import { pickLang } from '../../utils/lang';
import { formatRelativeTime } from '../../utils/date';
import Container from '../../components/ui/Container';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import ErrorState from '../../components/ui/ErrorState';
import PhotoGallerySection from '../../components/gallery/PhotoGallerySection';
import AboutChilikaSection from '../../components/about/AboutChilikaSection';
import heroBg from '../../assets/kalijai-hero.jpg';

const HERO_SLIDES = [
  {
    src: heroBg,
    alt: 'Aerial view of Kalijai Island on Chilika Lagoon',
    position: 'object-[50%_58%]',
  },
  {
    src: '/images/gallery/chilika-dawn.jpg',
    alt: 'Traditional fishing boats on calm Chilika Lagoon waters',
    position: 'object-center',
  },
  {
    src: '/images/irrawaddy-dolphin.jpg',
    alt: 'Endangered Irrawaddy dolphins breaching in Chilika Lake',
    position: 'object-[50%_25%]',
  },
  {
    src: '/images/gallery/chilika-flamingos-flight.jpg',
    alt: 'Migratory flamingos flying across Chilika Lagoon',
    position: 'object-center',
  },
  {
    src: '/images/gallery/chilika-sunset-boat.jpg',
    alt: 'Golden sunset over Chilika Lagoon with country boat',
    position: 'object-center',
  },
];

const REPORT_FALLBACK_IMAGES = {
  'plastic waste': '/images/reports/plastic-waste.jpg',
  'water pollution': '/images/reports/water-pollution.jpg',
  'fish mortality': '/images/reports/fish-mortality.jpg',
  'illegal fishing': '/images/reports/illegal-fishing.jpg',
  'invasive weeds': '/images/reports/invasive-weeds.jpg',
  'wildlife sighting': '/images/gallery/nalabana-flamingos.jpg',
  other: '/images/reports/erosion-concern.jpg',
};

const getReportImage = (report, index = 0) => {
  if (report?.photos?.[0]) return report.photos[0];
  const catName = String(report?.category?.nameEn || '').toLowerCase();
  const matched = Object.entries(REPORT_FALLBACK_IMAGES).find(([key]) =>
    catName.includes(key)
  );
  if (matched) return matched[1];
  const pool = Object.values(REPORT_FALLBACK_IMAGES);
  return pool[index % pool.length];
};

export const HomePage = () => {
  const { t } = useTranslation();

  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, reportsRes, stationsRes] = await Promise.all([
        getPublicStats(),
        getPublicReports({ limit: 6 }),
        getStations(),
      ]);
      setStats(statsRes);
      setReports(reportsRes.data || reportsRes || []);
      setStations(stationsRes || []);
    } catch (err) {
      setError(err.message || 'Failed to load live data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Section */}
      <section className="relative bg-slate-900 text-white pt-16 pb-24 sm:pt-28 sm:pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
        {/* Background Slideshow with Crossfade & Slow Zoom */}
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeSlide;
          return (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              className={`absolute inset-0 w-full h-full object-cover ${slide.position} select-none pointer-events-none transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 animate-[heroSlowZoom_7s_ease-out_forwards]' : 'opacity-0'
              }`}
            />
          );
        })}

        {/* Dark transparent gradient & vignette overlay for crisp text legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-900/55 to-slate-950/85 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,6,23,0.45)_0%,transparent_75%)] pointer-events-none" />

        <Container className="relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/45 backdrop-blur-md border border-white/25 text-xs font-medium text-ocean-100 shadow-sm animate-[heroFadeUp_0.6s_ease-out_0.05s_both]">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Chilika Ramsar Wetland Conservation Initiative</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12] drop-shadow-lg animate-[heroFadeUp_0.7s_ease-out_0.2s_both]">
              {t('home.heroTitle')}
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-white/95 max-w-2xl mx-auto leading-relaxed font-medium tracking-wide drop-shadow-md animate-[heroFadeUp_0.7s_ease-out_0.38s_both]">
              {t('home.heroSubtitle')}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 animate-[heroFadeUp_0.7s_ease-out_0.55s_both]">
              <Link to="/report" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-900/30"
                >
                  <AlertTriangle className="w-5 h-5 mr-2 text-rose-200" />
                  {t('home.ctaReport')}
                </Button>
              </Link>
              <Link to="/explore" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/40 backdrop-blur-sm"
                >
                  <Compass className="w-5 h-5 mr-2 text-ocean-300" />
                  {t('home.ctaExplore')}
                </Button>
              </Link>
            </div>
          </div>
        </Container>

        {/* Slideshow Indicators */}
        <div
          className="absolute bottom-12 sm:bottom-14 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
          role="tablist"
          aria-label="Hero slideshow indicators"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Show slide ${idx + 1}: ${slide.alt}`}
              aria-selected={idx === activeSlide}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeSlide
                  ? 'w-7 bg-white shadow-sm'
                  : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Live Stats Strip */}
      <section className="relative z-20 -mt-8 sm:-mt-10">
        <Container>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-md border border-slate-200/80 text-center">
              <div className="text-2xl sm:text-4xl font-extrabold text-lagoon-700">
                {stats?.totalVerified || 98}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                {t('home.stats.verifiedReports')}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-md border border-slate-200/80 text-center">
              <div className="text-2xl sm:text-4xl font-extrabold text-emerald-600">
                {stats?.totalResolved || 51}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                {t('home.stats.resolvedIssues')}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-md border border-slate-200/80 text-center">
              <div className="text-2xl sm:text-4xl font-extrabold text-sky-600">
                {stations.length || 4}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                {t('home.stats.waterStations')}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-md border border-slate-200/80 text-center">
              <div className="text-2xl sm:text-4xl font-extrabold text-amber-600">
                150+
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                {t('home.stats.communityHelpers')}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. About Chilika Showcase */}
      <AboutChilikaSection compactAction={true} />

      {/* 4. Latest Verified Reports */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lagoon-700 mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Transparency</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
                {t('home.latestReports')}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {t('home.latestReportsSub')}
              </p>
            </div>
            <Link to="/map">
              <Button variant="outline" size="sm">
                <span>View Full Map</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-500">
              <Spinner size="lg" className="mx-auto mb-3 text-lagoon-600" />
              <p className="text-sm">Loading latest field reports...</p>
            </div>
          ) : error ? (
            <ErrorState message={error} retry={fetchData} />
          ) : reports.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-500 text-sm">No verified reports logged yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reports.slice(0, 6).map((report, idx) => {
                const imgSrc = getReportImage(report, idx);
                return (
                <Card
                  key={report.id}
                  image={imgSrc}
                  imagePosition={imgSrc.includes('irrawaddy-dolphin') ? '50% 25%' : undefined}
                  title={pickLang(report.category, 'name')}
                  subtitle={report.locationName || 'Chilika Lake'}
                  footer={
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1 font-mono">
                        {report.referenceCode}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {formatRelativeTime(report.createdAt)}
                      </span>
                    </div>
                  }
                >
                  <div className="mb-3">
                    <Badge
                      tone={
                        report.status === 'resolved'
                          ? 'teal'
                          : report.status === 'in_progress'
                          ? 'blue'
                          : 'green'
                      }
                      size="sm"
                    >
                      {report.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {report.description}
                  </p>
                </Card>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      {/* Scenic Temples & Lakes Photo Showcase */}
      <section className="py-16 bg-gradient-to-b from-white to-slate-50 border-t border-slate-200/80">
        <Container>
          <PhotoGallerySection
            limit={6}
            showControls={true}
            showViewAllLink={true}
            title={t('gallery.featuredSectionTitle')}
            subtitle={t('gallery.featuredSectionSub')}
          />
        </Container>
      </section>

      {/* 4. Water Quality Today Strip */}
      <section className="py-14 bg-slate-100/70 border-y border-slate-200/80">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700 mb-1">
                <Droplet className="w-4 h-4 text-sky-600" />
                <span>Ecological Health</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
                {t('home.waterStatus')}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {t('home.waterStatusSub')}
              </p>
            </div>
            <Link to="/water">
              <Button variant="outline" size="sm">
                <span>View All Readings</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stations.map((st) => {
              const q = st.latestReading?.quality || 'good';
              return (
                <Link
                  key={st.id}
                  to={`/water?station=${st.id}`}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-lagoon-300 transition group"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-slate-500 truncate min-w-0 flex-1">
                      {st.name}
                    </span>
                    <Badge
                      tone={q === 'good' ? 'green' : q === 'moderate' ? 'amber' : 'red'}
                      size="sm"
                    >
                      {q.toUpperCase()}
                    </Badge>
                  </div>

                  {st.latestReading ? (
                    <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-100">
                      <div>
                        <div className="text-[11px] text-slate-400">pH</div>
                        <div className="text-sm font-bold text-slate-800 font-mono">
                          {st.latestReading.ph}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">DO</div>
                        <div className="text-sm font-bold text-slate-800 font-mono">
                          {st.latestReading.dissolvedOxygenMgl}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Temp</div>
                        <div className="text-sm font-bold text-slate-800 font-mono">
                          {st.latestReading.temperatureC}°C
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 italic py-2">No readings yet</div>
                  )}
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 5. How It Works Section */}
      <section className="py-20">
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
              {t('home.howItWorks.title')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Empowering fishers, tourists, and villagers to keep Chilika safe through simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto text-2xl font-bold">
                📱
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {t('home.howItWorks.step1Title')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('home.howItWorks.step1Desc')}
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-ocean-50 text-ocean-600 flex items-center justify-center mx-auto text-2xl font-bold">
                🔍
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {t('home.howItWorks.step2Title')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('home.howItWorks.step2Desc')}
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-2xl font-bold">
                🤝
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {t('home.howItWorks.step3Title')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('home.howItWorks.step3Desc')}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 6. Call to Action Banner */}
      <section className="bg-lagoon-800 text-white py-14">
        <Container>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold">
                {t('home.ctaBannerTitle')}
              </h3>
              <p className="text-sm text-lagoon-100 mt-1 max-w-xl">
                {t('home.ctaBannerDesc')}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 w-full md:w-auto">
              <Link to="/report" className="w-full sm:w-auto">
                <Button size="md" className="w-full sm:w-auto !bg-white !text-lagoon-900 hover:!bg-slate-100 font-semibold shadow-md">
                  {t('nav.report')}
                </Button>
              </Link>
              <Link to="/guidelines" className="w-full sm:w-auto">
                <Button variant="outline" size="md" className="w-full sm:w-auto !bg-transparent border-white/30 !text-white hover:!bg-white/10">
                  {t('nav.guidelines')}
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default HomePage;
