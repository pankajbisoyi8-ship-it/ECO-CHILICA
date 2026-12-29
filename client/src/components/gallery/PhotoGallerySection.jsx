import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Landmark,
  Waves,
  MapPin,
  Search,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  Sparkles,
  Camera,
  ArrowRight,
  Info,
} from 'lucide-react';
import { getGalleryPhotos } from '../../api/content';
import { pickLang } from '../../utils/lang';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';

// Scroll-triggered entrance animation for gallery items
const GalleryReveal = ({ children, delay = 0, className = '' }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (visible || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight + 60) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px 40px 0px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${Math.min(delay, 380)}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`transition-all duration-700 will-change-[opacity,transform] ${
        visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.95]'
      } ${className}`}
    >
      {children}
    </div>
  );
};

// Animated image loader with lagoon glow shimmer, progress bar, and smooth blur/zoom reveal
const GalleryImage = ({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  theme = 'light',
  loading = 'lazy',
  showPlaceholderHeight = false,
}) => {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const shimmerClass = theme === 'dark' ? 'gallery-shimmer-dark' : 'gallery-shimmer-light';

  return (
    <div
      className={`relative w-full overflow-hidden ${wrapperClassName} ${
        !loaded && showPlaceholderHeight ? 'min-h-[220px]' : ''
      }`}
    >
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-0 flex flex-col items-center justify-center ${shimmerClass}`}
        >
          {/* Pulsing lagoon halo + camera icon */}
          <div className="relative flex items-center justify-center">
            <span
              className={`absolute w-12 h-12 rounded-full blur-md animate-[galleryPulseGlow_1.8s_ease-in-out_infinite] ${
                theme === 'dark' ? 'bg-teal-400/25' : 'bg-lagoon-400/30'
              }`}
            />
            <span
              className={`relative w-10 h-10 rounded-full flex items-center justify-center border ${
                theme === 'dark'
                  ? 'bg-slate-800/70 border-teal-400/25 text-teal-300/80'
                  : 'bg-white/75 border-lagoon-200 text-lagoon-600/80'
              }`}
            >
              <Camera className="w-5 h-5 animate-pulse" />
            </span>
          </div>

          {/* Slim animated loading progress bar along the bottom edge */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] overflow-hidden bg-transparent">
            <div
              className={`h-full w-2/5 rounded-full animate-[galleryProgressSweep_1.4s_ease-in-out_infinite] ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-transparent via-teal-400/80 to-transparent'
                  : 'bg-gradient-to-r from-transparent via-lagoon-500/80 to-transparent'
              }`}
            />
          </div>
        </div>
      )}

      {failed ? (
        <div
          className={`flex flex-col items-center justify-center gap-1.5 w-full min-h-[200px] ${
            theme === 'dark' ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-400'
          }`}
        >
          <Camera className="w-6 h-6 opacity-60" />
          <span className="text-[11px] font-medium">Image unavailable</span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={loading}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(true);
            setFailed(true);
          }}
          style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
          className={`relative z-[1] transition-all duration-700 will-change-[opacity,transform,filter] ${
            loaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-[1.08] blur-[6px]'
          } ${className}`}
        />
      )}
    </div>
  );
};

export const PhotoGallerySection = ({
  title,
  subtitle,
  limit,
  showControls = true,
  showViewAllLink = false,
  initialCategory = 'all',
  variant = 'card',
  simpleImages = false,
  className = '',
}) => {
  const { t } = useTranslation();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [slideDir, setSlideDir] = useState('next');

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    const fetchPhotos = async () => {
      setLoading(true);
      try {
        const data = await getGalleryPhotos();
        setPhotos(data);
      } catch (err) {
        console.error('Failed to load gallery photos', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPhotos();
  }, []);

  // Filter photos
  const filteredPhotos = photos.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchEn = p.titleEn?.toLowerCase().includes(q) || p.locationEn?.toLowerCase().includes(q);
      const matchOr = p.titleOr?.includes(q) || p.locationOr?.includes(q);
      const matchTag = p.tags?.some((t) => t.toLowerCase().includes(q));
      return matchEn || matchOr || matchTag;
    }
    return true;
  });

  const displayedPhotos = limit ? filteredPhotos.slice(0, limit) : filteredPhotos;

  // Counts for tabs
  const countAll = photos.length;
  const countTemples = photos.filter((p) => p.category === 'temple').length;
  const countLakes = photos.filter((p) => p.category === 'lake').length;

  // Lightbox navigation
  const openLightbox = (idx) => {
    setLightboxIndex(idx);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const prevPhoto = useCallback(() => {
    if (lightboxIndex === null) return;
    setSlideDir('prev');
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : displayedPhotos.length - 1));
  }, [lightboxIndex, displayedPhotos.length]);

  const nextPhoto = useCallback(() => {
    if (lightboxIndex === null) return;
    setSlideDir('next');
    setLightboxIndex((prev) => (prev < displayedPhotos.length - 1 ? prev + 1 : 0));
  }, [lightboxIndex, displayedPhotos.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevPhoto();
      if (e.key === 'ArrowRight') nextPhoto();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, prevPhoto, nextPhoto]);

  // Lock scroll when lightbox is open
  useEffect(() => {
    if (lightboxIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [lightboxIndex]);

  const currentPhoto = lightboxIndex !== null ? displayedPhotos[lightboxIndex] : null;

  return (
    <section className={`relative ${className}`}>
      {/* Section Header */}
      {(title || subtitle) && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lagoon-100/80 text-lagoon-800 text-xs font-semibold mb-3 border border-lagoon-200">
              <Camera className="w-3.5 h-3.5 text-lagoon-600" />
              <span>{t('gallery.title')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
              {title || t('gallery.featuredSectionTitle')}
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              {subtitle || t('gallery.featuredSectionSub')}
            </p>
          </div>

          {showViewAllLink && (
            <Link
              to="/explore?tab=photos"
              className="inline-flex items-center gap-2 text-sm font-semibold text-lagoon-700 hover:text-lagoon-800 group shrink-0"
            >
              <span>{t('gallery.exploreGalleryCta')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>
      )}

      {/* Filter and Search Controls */}
      {showControls && (variant === 'editorial' || simpleImages) ? (
        <div className="bg-white border-y border-slate-200/80 py-5 px-4">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-6 sm:gap-12">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`text-sm sm:text-base font-serif transition-colors cursor-pointer ${
                category === 'all'
                  ? 'text-amber-600 font-semibold'
                  : 'text-slate-800 hover:text-amber-600 font-medium'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setCategory('lake')}
              className={`text-sm sm:text-base font-serif transition-colors cursor-pointer ${
                category === 'lake'
                  ? 'text-amber-600 font-semibold'
                  : 'text-slate-800 hover:text-amber-600 font-medium'
              }`}
            >
              {t('gallery.lakes')}
            </button>
            <button
              type="button"
              onClick={() => setCategory('temple')}
              className={`text-sm sm:text-base font-serif transition-colors cursor-pointer ${
                category === 'temple'
                  ? 'text-amber-600 font-semibold'
                  : 'text-slate-800 hover:text-amber-600 font-medium'
              }`}
            >
              {t('gallery.temples')}
            </button>
          </div>
        </div>
      ) : showControls && (
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/90 shadow-xs mb-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <button
              onClick={() => setCategory('all')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shrink-0 ${
                category === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <span>{t('gallery.all')}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                category === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {countAll}
              </span>
            </button>

            <button
              onClick={() => setCategory('temple')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shrink-0 ${
                category === 'temple'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
              }`}
            >
              <Landmark className="w-3.5 h-3.5" />
              <span>{t('gallery.temples')}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                category === 'temple' ? 'bg-white/20 text-white' : 'bg-amber-200/70 text-amber-900'
              }`}>
                {countTemples}
              </span>
            </button>

            <button
              onClick={() => setCategory('lake')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shrink-0 ${
                category === 'lake'
                  ? 'bg-lagoon-600 text-white shadow-xs'
                  : 'bg-lagoon-50 text-lagoon-900 hover:bg-lagoon-100'
              }`}
            >
              <Waves className="w-3.5 h-3.5" />
              <span>{t('gallery.lakes')}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                category === 'lake' ? 'bg-white/20 text-white' : 'bg-lagoon-200/70 text-lagoon-900'
              }`}>
                {countLakes}
              </span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t('gallery.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-lagoon-500"
            />
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      {loading ? (
        simpleImages || variant === 'editorial' ? (
          <div
            aria-label="Loading gallery photos"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 bg-slate-900"
          >
            {Array.from({ length: limit || 8 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[4/3] w-full gallery-shimmer-dark border border-slate-800/60 flex items-center justify-center"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <Camera className="w-7 h-7 text-slate-700 animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div
            aria-label="Loading gallery photos"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {Array.from({ length: limit || 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs animate-[galleryFadeIn_0.4s_ease-out_both]"
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="h-60 w-full gallery-shimmer-light flex items-center justify-center">
                  <Camera className="w-7 h-7 text-slate-400/70 animate-pulse" />
                </div>
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="h-4 w-3/4 rounded-lg gallery-shimmer-light" />
                  <div className="h-3 w-full rounded-lg gallery-shimmer-light" />
                  <div className="h-3 w-2/3 rounded-lg gallery-shimmer-light" />
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="h-4 w-16 rounded-md gallery-shimmer-light" />
                    <div className="h-4 w-20 rounded-md gallery-shimmer-light" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : displayedPhotos.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
          <Camera className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No photos match your filter</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try choosing a different category or clearing your search term.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setCategory('all');
              setSearch('');
            }}
            className="mt-4"
          >
            Reset Filters
          </Button>
        </div>
      ) : simpleImages ? (
        <div
          key={category}
          className="columns-1 sm:columns-2 lg:columns-4 gap-0 bg-slate-900 animate-[galleryFadeIn_0.45s_cubic-bezier(0.22,1,0.36,1)]"
        >
          {displayedPhotos.map((photo, idx) => (
            <GalleryReveal
              key={photo.id}
              delay={(idx % 4) * 70}
              className="break-inside-avoid"
            >
              <button
                type="button"
                onClick={() => openLightbox(idx)}
                className="group relative block w-full overflow-hidden bg-slate-900 gallery-sheen focus:outline-none focus:ring-2 focus:ring-inset focus:ring-amber-500 text-left active:scale-[0.985] transition-transform duration-300"
                aria-label={pickLang(photo, 'title')}
              >
                <GalleryImage
                  src={photo.imageUrl}
                  alt={pickLang(photo, 'title')}
                  theme="dark"
                  showPlaceholderHeight={true}
                  className="w-full h-auto block group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3.5">
                  <div className="min-w-0 pr-2 transform sm:translate-y-2 sm:group-hover:translate-y-0 transition-transform duration-300 ease-out">
                    <p className="text-xs font-semibold text-white truncate">
                      {pickLang(photo, 'title')}
                    </p>
                    <p className="text-[11px] text-amber-300/95 truncate flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{pickLang(photo, 'location')}</span>
                    </p>
                  </div>
                  <span className="p-1.5 rounded-full bg-white/20 group-hover:bg-teal-500/80 text-white backdrop-blur-md shrink-0 transform sm:scale-75 sm:group-hover:scale-100 group-hover:rotate-6 transition-all duration-300">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            </GalleryReveal>
          ))}
        </div>
      ) : variant === 'editorial' ? (
        <div
          key={category}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 bg-slate-900 animate-[galleryFadeIn_0.45s_cubic-bezier(0.22,1,0.36,1)]"
        >
          {displayedPhotos.map((photo, idx) => (
            <GalleryReveal key={photo.id} delay={(idx % 4) * 75}>
              <div
                onClick={() => openLightbox(idx)}
                className="group relative aspect-[4/3] w-full overflow-hidden bg-slate-900 gallery-sheen cursor-pointer active:scale-[0.985] transition-transform duration-300"
              >
                <GalleryImage
                  src={photo.imageUrl}
                  alt={pickLang(photo, 'title')}
                  theme="dark"
                  wrapperClassName="h-full"
                  className="w-full h-full object-cover group-hover:scale-110"
                />
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <div className="flex items-center justify-between gap-2 transform sm:translate-y-2 sm:group-hover:translate-y-0 transition-transform duration-300 ease-out">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-white truncate">
                        {pickLang(photo, 'title')}
                      </h3>
                      <p className="text-xs text-amber-300/95 truncate flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{pickLang(photo, 'location')}</span>
                      </p>
                    </div>
                    <span className="p-2 rounded-full bg-white/15 group-hover:bg-teal-500/80 text-white backdrop-blur-sm shrink-0 transform sm:scale-75 sm:group-hover:scale-100 group-hover:rotate-6 transition-all duration-300">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </GalleryReveal>
          ))}
        </div>
      ) : (
        <div
          key={category}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-[galleryFadeIn_0.45s_cubic-bezier(0.22,1,0.36,1)]"
        >
          {displayedPhotos.map((photo, idx) => {
            const isTemple = photo.category === 'temple';
            return (
              <GalleryReveal key={photo.id} delay={(idx % 3) * 90} className="h-full">
                <div
                  onClick={() => openLightbox(idx)}
                  className="group relative h-full bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-2xl hover:shadow-lagoon-900/10 hover:border-lagoon-200 transition-all duration-500 ease-out flex flex-col cursor-pointer transform hover:-translate-y-1.5 active:translate-y-0 active:scale-[0.99]"
                >
                  {/* Photo Container */}
                  <div className="relative h-60 w-full overflow-hidden bg-slate-100 gallery-sheen">
                    <GalleryImage
                      src={photo.imageUrl}
                      alt={pickLang(photo, 'title')}
                      theme="light"
                      wrapperClassName="h-full"
                      className="w-full h-full object-cover group-hover:scale-110"
                    />
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 z-[2] bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent opacity-65 group-hover:opacity-45 transition-opacity duration-300" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md shadow-xs transform group-hover:translate-x-0.5 transition-transform duration-300 ${
                          isTemple
                            ? 'bg-amber-900/80 text-amber-200 border border-amber-500/30'
                            : 'bg-lagoon-900/80 text-lagoon-200 border border-lagoon-500/30'
                        }`}
                      >
                        {isTemple ? <Landmark className="w-3 h-3" /> : <Waves className="w-3 h-3" />}
                        <span>{isTemple ? t('gallery.temples') : t('gallery.lakes')}</span>
                      </span>

                      <span className="p-1.5 rounded-full bg-slate-900/60 text-white backdrop-blur-md group-hover:bg-lagoon-600 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-xs">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    {/* Bottom Image Tag / Location */}
                    <div className="absolute bottom-3 left-3 right-3 z-10 text-white pointer-events-none transform group-hover:-translate-y-0.5 transition-transform duration-300">
                      <div className="flex items-center gap-1.5 text-[11px] text-white/90 drop-shadow-xs font-medium">
                        <MapPin className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                        <span className="truncate">{pickLang(photo, 'location')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-base text-slate-900 group-hover:text-lagoon-700 transition-colors line-clamp-1">
                        {pickLang(photo, 'title')}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">
                        {pickLang(photo, 'description')}
                      </p>
                    </div>

                    {/* Tags and meta */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5 overflow-hidden">
                        {photo.tags?.slice(0, 2).map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium truncate group-hover:bg-lagoon-50 group-hover:text-lagoon-700 transition-colors"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <span className="inline-flex items-center gap-1 text-lagoon-600 font-semibold shrink-0 group-hover:translate-x-1 transition-transform duration-300">
                        <span>{t('gallery.viewPhoto')}</span>
                        <span>→</span>
                      </span>
                    </div>
                  </div>
                </div>
              </GalleryReveal>
            );
          })}
        </div>
      )}

      {/* Lightbox / Fullscreen Modal */}
      {currentPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 animate-[galleryModalBackdrop_0.25s_ease-out]"
          role="dialog"
          aria-modal="true"
        >
          {/* Close Backdrop Click */}
          <div className="fixed inset-0" onClick={closeLightbox} aria-hidden="true" />

          {/* Lightbox Container */}
          <div
            className="relative z-10 w-full max-w-5xl bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col lg:flex-row max-h-[92vh] animate-[galleryModalPop_0.35s_cubic-bezier(0.22,1,0.36,1)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Close Button (Mobile & Desktop) */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-900/80 hover:bg-rose-600 text-slate-200 hover:text-white hover:rotate-90 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-lagoon-400"
              aria-label="Close photo preview"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left/Main: Photo with Navigation */}
            <div className="relative flex-1 bg-black flex items-center justify-center min-h-[220px] sm:min-h-[380px] overflow-hidden group">
              <div
                key={currentPhoto.imageUrl}
                className={`w-full h-full flex items-center justify-center ${
                  slideDir === 'next'
                    ? 'animate-[gallerySlideNext_0.38s_cubic-bezier(0.22,1,0.36,1)]'
                    : 'animate-[gallerySlidePrev_0.38s_cubic-bezier(0.22,1,0.36,1)]'
                }`}
              >
                <GalleryImage
                  src={currentPhoto.imageUrl}
                  alt={pickLang(currentPhoto, 'title')}
                  theme="dark"
                  loading="eager"
                  wrapperClassName="h-full flex items-center justify-center"
                  className="max-h-[48dvh] sm:max-h-[65dvh] lg:max-h-[85vh] w-full object-contain"
                />
              </div>

              {/* Prev Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevPhoto();
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white backdrop-blur-sm transition focus:outline-none focus:ring-2 focus:ring-lagoon-400"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Next Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextPhoto();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white backdrop-blur-sm transition focus:outline-none focus:ring-2 focus:ring-lagoon-400"
                aria-label="Next photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Counter Pill */}
              <div className="absolute bottom-3 left-4 z-10 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm text-xs font-semibold text-slate-200 border border-white/10">
                {lightboxIndex + 1} / {displayedPhotos.length}
              </div>
            </div>

            {/* Right: Metadata Panel */}
            <div className="w-full lg:w-96 p-4 sm:p-6 bg-slate-900 text-white flex flex-col justify-between overflow-y-auto max-h-[42dvh] lg:max-h-[85vh] border-t lg:border-t-0 lg:border-l border-slate-800">
              <div className="space-y-4">
                {/* Category Badge */}
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                      currentPhoto.category === 'temple'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-lagoon-500/20 text-lagoon-300 border border-lagoon-500/30'
                    }`}
                  >
                    {currentPhoto.category === 'temple' ? (
                      <Landmark className="w-3.5 h-3.5" />
                    ) : (
                      <Waves className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {currentPhoto.category === 'temple'
                        ? t('gallery.temples')
                        : t('gallery.lakes')}
                    </span>
                  </span>

                  {currentPhoto.featured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-medium border border-purple-500/30">
                      <Sparkles className="w-3 h-3 text-purple-300" />
                      Featured
                    </span>
                  )}
                </div>

                {/* Title */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug">
                    {pickLang(currentPhoto, 'title')}
                  </h3>
                  {currentPhoto.titleOr && (
                    <p className="text-sm text-slate-400 mt-1 font-serif">
                      {currentPhoto.titleOr}
                    </p>
                  )}
                </div>

                {/* Location */}
                <div className="flex items-start gap-2 text-xs text-slate-300 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60">
                  <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-slate-200">
                      {t('gallery.location')}
                    </span>
                    <span>{pickLang(currentPhoto, 'location')}</span>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Overview
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
                    {pickLang(currentPhoto, 'description')}
                  </p>
                </div>

                {/* Best time to visit */}
                {currentPhoto.bestTimeToVisit && (
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <Calendar className="w-3.5 h-3.5 text-lagoon-400" />
                    <span>
                      <strong className="text-slate-200">{t('gallery.bestTime')}:</strong>{' '}
                      {currentPhoto.bestTimeToVisit}
                    </span>
                  </div>
                )}

                {/* Tags */}
                {currentPhoto.tags && currentPhoto.tags.length > 0 && (
                  <div className="pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {currentPhoto.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700/60"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer attribution */}
              <div className="pt-4 mt-4 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                <span>{currentPhoto.imageCredit || 'Chilika EcoWatch Archive'}</span>
                <span className="text-slate-400">Press Esc to exit</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PhotoGallerySection;
