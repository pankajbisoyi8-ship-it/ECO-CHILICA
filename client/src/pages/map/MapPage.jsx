import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  Filter,
  X,
  MapPin,
  Clock,
  RefreshCw,
  RotateCcw,
  Maximize2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getPublicReports, getCategories } from '../../api/reports';
import { pickLang } from '../../utils/lang';
import { formatRelativeTime, formatDate } from '../../utils/date';
import { CHILIKA_MAP_DEFAULTS, CHILIKA_LAGOON_BOUNDS, CHILIKA_MAX_BOUNDS } from '../../utils/geo';
import BaseMap from '../../components/map/BaseMap';
import ReportMarkers, { getCategoryColor } from '../../components/map/ReportMarkers';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';

const getPhotoUrl = (photo) => (typeof photo === 'string' ? photo : photo?.url || '');

// Handles map camera actions: initial Chilika Lagoon fit, panning to selected marker, and reset/fit
const MapViewportController = ({ selectedReport, focusedReport, reports, fitTrigger, onMapClick }) => {
  const map = useMap();
  const hasFittedInitialRef = useRef(false);
  const lastSelectedIdRef = useRef(null);
  const lastFitTriggerRef = useRef(0);

  useMapEvents({
    click() {
      if (onMapClick) onMapClick();
    },
  });

  // Fit complete Chilika Lagoon cleanly on initial mount across all screen sizes
  useEffect(() => {
    if (hasFittedInitialRef.current) return;
    hasFittedInitialRef.current = true;

    const timer = setTimeout(() => {
      map.invalidateSize({ animate: false });
      map.fitBounds(CHILIKA_LAGOON_BOUNDS, {
        paddingTopLeft: [24, 68],
        paddingBottomRight: [24, 28],
        maxZoom: 11,
        animate: false,
      });
    }, 80);

    return () => clearTimeout(timer);
  }, [map]);

  // Smoothly pan/zoom ONLY when a different report is selected (prevents 30s polling from hijacking camera)
  useEffect(() => {
    const currentId = selectedReport?.id ?? null;
    if (!currentId) {
      lastSelectedIdRef.current = null;
      return;
    }
    if (lastSelectedIdRef.current === currentId) return;
    lastSelectedIdRef.current = currentId;

    const lat = Number(selectedReport.latitude);
    const lng = Number(selectedReport.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const targetZoom = Math.max(map.getZoom(), 11);
    const isMobile = window.innerWidth < 768;

    const projected = map.project([lat, lng], targetZoom);
    const offsetCenter = isMobile
      ? map.unproject(projected.add([0, 95]), targetZoom)
      : map.unproject(projected.add([120, -40]), targetZoom);
    map.flyTo(offsetCenter, targetZoom, { duration: 0.45 });
  }, [selectedReport, map]);

  // Close Leaflet popup when detail panel closes
  useEffect(() => {
    if (!selectedReport && !focusedReport) {
      map.closePopup();
    }
  }, [selectedReport, focusedReport, map]);

  // Fit map to visible reports ONLY when Fit/Reset button increments fitTrigger
  useEffect(() => {
    if (fitTrigger === 0 || fitTrigger === lastFitTriggerRef.current) return;
    lastFitTriggerRef.current = fitTrigger;

    const validCoords = reports
      .map((r) => [Number(r.latitude), Number(r.longitude)])
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0));

    if (validCoords.length >= 2) {
      const bounds = L.latLngBounds(validCoords).extend(CHILIKA_LAGOON_BOUNDS);
      map.fitBounds(bounds, {
        paddingTopLeft: [36, 72],
        paddingBottomRight: [36, 36],
        maxZoom: 12,
        animate: true,
      });
    } else {
      map.fitBounds(CHILIKA_LAGOON_BOUNDS, {
        paddingTopLeft: [24, 68],
        paddingBottomRight: [24, 28],
        maxZoom: 11,
        animate: true,
      });
    }
  }, [fitTrigger, reports, map]);

  return null;
};

export const MapPage = () => {
  const { t } = useTranslation();

  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [focusedReport, setFocusedReport] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [fitTrigger, setFitTrigger] = useState(0);

  const loadCategories = useCallback(async () => {
    try {
      const catsRes = await getCategories();
      setCategories(Array.isArray(catsRes) ? catsRes : catsRes?.data || []);
    } catch (err) {
      console.error('Error loading map categories', err);
    }
  }, []);

  const loadReports = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const queryParams = { limit: 500 };
        if (selectedCategory !== 'all') {
          queryParams.categoryId = Number(selectedCategory);
        }
        if (statusFilter !== 'all') {
          queryParams.status = statusFilter;
        }

        const repsRes = await getPublicReports(queryParams);
        const list = Array.isArray(repsRes) ? repsRes : repsRes?.data || [];
        setReports(list);
      } catch (err) {
        console.error('Error loading map reports', err);
        setError(err?.message || 'Unable to load incident reports. Please try again.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedCategory, statusFilter]
  );

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // Keep map synchronized with backend/localStorage updates across tabs, focus, and periodic polling
  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        loadReports({ silent: true });
      }
    };

    const handleStorage = (e) => {
      if (e.key === 'ecowatch_mock_reports_store') {
        loadReports({ silent: true });
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('storage', handleStorage);

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadReports({ silent: true });
      }
    }, 30000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('storage', handleStorage);
      clearInterval(interval);
    };
  }, [loadReports]);

  // Filtered reports with valid coordinates
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const lat = Number(r.latitude);
      const lng = Number(r.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) {
        return false;
      }
      if (
        selectedCategory !== 'all' &&
        String(r.categoryId ?? r.category?.id) !== String(selectedCategory)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && r.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [reports, selectedCategory, statusFilter]);

  // Keep selectedReport in sync with latest data & clear if filtered out
  useEffect(() => {
    if (!selectedReport) return;
    const updatedMatch = filteredReports.find((r) => String(r.id) === String(selectedReport.id));
    if (!updatedMatch) {
      setSelectedReport(null);
    } else if (updatedMatch !== selectedReport) {
      setSelectedReport(updatedMatch);
    }
  }, [filteredReports, selectedReport]);

  // Reset photo gallery index when selecting a different report
  useEffect(() => {
    setActivePhotoIndex(0);
  }, [selectedReport?.id]);

  // Close selected detail panel on Escape
  useEffect(() => {
    if (!selectedReport && !focusedReport) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedReport(null);
        setFocusedReport(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedReport, focusedReport]);

  const hasActiveFilters = selectedCategory !== 'all' || statusFilter !== 'all';

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setStatusFilter('all');
    setShowFiltersMobile(false);
  };

  const handleMarkerClick = (rep) => {
    setFocusedReport(rep);
    setShowFiltersMobile(false);
    if (window.innerWidth >= 768) {
      setSelectedReport(rep);
    }
  };

  const handleOpenDetails = (rep) => {
    setFocusedReport(rep);
    setSelectedReport(rep);
    setShowFiltersMobile(false);
  };

  const handleClosePanel = () => {
    setSelectedReport(null);
    setFocusedReport(null);
  };

  const selectedPhotos = useMemo(() => {
    if (!selectedReport?.photos?.length) return [];
    return selectedReport.photos.map(getPhotoUrl).filter(Boolean);
  }, [selectedReport]);

  const legendCategories = useMemo(() => {
    if (categories.length > 0) return categories;
    return [
      { id: 1, nameEn: 'Plastic waste' },
      { id: 2, nameEn: 'Water pollution' },
      { id: 3, nameEn: 'Fish mortality' },
      { id: 4, nameEn: 'Illegal fishing / encroachment' },
      { id: 5, nameEn: 'Invasive weeds' },
      { id: 6, nameEn: 'Wildlife sighting' },
      { id: 7, nameEn: 'Other environmental concern' },
    ];
  }, [categories]);

  const activeMarkerId = selectedReport?.id ?? focusedReport?.id;

  return (
    <div className="relative flex flex-col h-[calc(100dvh-64px)] sm:h-[calc(100dvh-72px)] min-h-[420px] overflow-hidden bg-slate-100">
      {/* Top-Left Floating Filter Bar (leaves top-right clear for Leaflet Zoom Controls) */}
      <div className="absolute top-3 left-2.5 right-14 sm:left-3 sm:right-16 z-20 flex items-center pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto w-fit max-w-full bg-white/95 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl shadow-lg border border-slate-200/80">
          <div className="flex items-center gap-2 pr-2.5 sm:pr-3 border-r border-slate-200 shrink-0">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                error ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'
              }`}
            ></span>
            <span className="text-xs font-bold text-slate-900 tracking-wide whitespace-nowrap">
              {loading
                ? t('common.loading')
                : `${filteredReports.length} ${filteredReports.length === 1 ? 'Report' : 'Reports'}`}
            </span>
          </div>

          {/* Desktop Filter Controls */}
          <div className="hidden md:flex items-center gap-2">
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-lagoon-500"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {pickLang(c, 'name')}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-lagoon-500"
            >
              <option value="all">All Statuses</option>
              <option value="verified">Verified Only</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-lagoon-700 hover:text-lagoon-800 hover:bg-lagoon-50 px-2 py-1.5 rounded-xl transition flex items-center gap-1"
                title="Reset filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Mobile Filter Toggle */}
          <button
            type="button"
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            aria-expanded={showFiltersMobile}
            className={`md:hidden p-1.5 rounded-lg flex items-center gap-1 text-xs font-semibold transition ${
              hasActiveFilters
                ? 'text-lagoon-700 bg-lagoon-50'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{t('common.filter')}</span>
            {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-lagoon-600"></span>}
          </button>

          {/* Refresh Button (Syncs latest report updates) */}
          <button
            type="button"
            onClick={() => loadReports({ silent: true })}
            disabled={refreshing || loading}
            className="p-1.5 rounded-lg text-slate-500 hover:text-lagoon-700 hover:bg-slate-100 transition disabled:opacity-50"
            aria-label="Refresh reports"
            title="Refresh latest reports"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Filters Dropdown */}
      {showFiltersMobile && (
        <div className="absolute top-16 left-2.5 right-14 max-w-sm z-30 md:hidden bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-200 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              aria-label="Mobile category filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {pickLang(c, 'name')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
            <select
              aria-label="Mobile status filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2"
            >
              <option value="all">All Statuses</option>
              <option value="verified">Verified Only</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleResetFilters}
                className="flex-1 text-xs"
              >
                Reset
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowFiltersMobile(false)}
              className="flex-1 text-xs"
            >
              Apply Filters
            </Button>
          </div>
        </div>
      )}

      {/* Fit / Reset Map View Button (positioned cleanly under top-right ZoomControl) */}
      <button
        type="button"
        onClick={() => setFitTrigger((prev) => prev + 1)}
        className="absolute top-[84px] right-[10px] z-20 w-[34px] h-[34px] bg-white hover:bg-slate-50 text-slate-700 rounded-md shadow-md border-2 border-black/20 flex items-center justify-center transition"
        aria-label="Fit all markers in Chilika Lagoon"
        title="Fit all markers / Reset map view"
      >
        <Maximize2 className="w-4 h-4" />
      </button>

      {/* Main Map Canvas */}
      <div className="flex-1 w-full h-full min-h-0 relative">
        <BaseMap
          height="100%"
          center={CHILIKA_MAP_DEFAULTS.center}
          zoom={CHILIKA_MAP_DEFAULTS.zoom}
          zoomControlPosition="topright"
          maxBounds={CHILIKA_MAX_BOUNDS}
          className="rounded-none border-0"
        >
          <MapViewportController
            selectedReport={selectedReport}
            focusedReport={focusedReport}
            reports={filteredReports}
            fitTrigger={fitTrigger}
            onMapClick={() => setShowFiltersMobile(false)}
          />
          <ReportMarkers
            reports={filteredReports}
            onSelect={handleMarkerClick}
            onOpenDetails={handleOpenDetails}
            selectedId={activeMarkerId}
            showPopup={true}
          />
        </BaseMap>

        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 z-20 bg-slate-900/10 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
            <div className="bg-white/95 px-4 py-2.5 rounded-2xl shadow-lg border border-slate-200 flex items-center gap-2.5 text-xs font-semibold text-slate-700">
              <Spinner size="sm" className="text-lagoon-600" />
              <span>Loading Chilika incident reports...</span>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {!loading && error && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-2xl shadow-lg flex items-center gap-3 max-w-md w-[calc(100%-2rem)]">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="text-xs font-medium flex-1">{error}</span>
            <Button size="sm" variant="outline" onClick={() => loadReports()} className="text-xs shrink-0">
              {t('common.retry')}
            </Button>
          </div>
        )}

        {/* Empty State Overlay */}
        {!loading && !error && filteredReports.length === 0 && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-white/95 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-slate-200 text-center max-w-xs w-[calc(100%-2rem)]">
            <p className="text-sm font-bold text-slate-900">No reports match your filters</p>
            <p className="text-xs text-slate-500 mt-1">
              Try selecting another category or status to view verified incidents on Chilika Lake.
            </p>
            {hasActiveFilters && (
              <Button size="sm" onClick={handleResetFilters} className="mt-3 text-xs">
                Show All Reports
              </Button>
            )}
          </div>
        )}

        {/* Interactive Category Legend (Bottom Left) */}
        <div className="absolute bottom-6 left-4 z-20 hidden lg:block bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-lg border border-slate-200 text-xs space-y-1 max-w-[230px]">
          <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block mb-1.5">
            Category Legend
          </span>
          {legendCategories.map((cat) => {
            const color = getCategoryColor(cat);
            const isSelected = String(selectedCategory) === String(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(isSelected ? 'all' : String(cat.id))}
                className={`w-full flex items-center gap-2 px-1.5 py-1 rounded-lg text-left transition ${
                  isSelected
                    ? 'bg-lagoon-50 text-lagoon-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                ></span>
                <span className="truncate">{pickLang(cat, 'name')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side Panel (Desktop) / Bottom Sheet (Mobile) for Selected Report */}
      {selectedReport && (
        <div
          role="dialog"
          aria-label={`Report ${selectedReport.referenceCode}`}
          className="absolute z-30 bottom-0 left-0 right-0 max-h-[60dvh] md:top-[132px] md:bottom-6 md:right-4 md:left-auto md:w-80 lg:w-96 md:max-h-[calc(100%-156px)] bg-white rounded-t-3xl md:rounded-3xl shadow-2xl border border-slate-200/80 overflow-y-auto p-4 sm:p-6 transition-all"
        >
          <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-3 md:hidden" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-mono font-bold text-lagoon-700 block">
                {selectedReport.referenceCode}
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                {pickLang(selectedReport.category, 'name')}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleClosePanel}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              aria-label="Close detail panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Photo gallery */}
          {selectedPhotos.length > 0 && (
            <div className="mt-4 relative rounded-2xl overflow-hidden bg-slate-100 h-44">
              <img
                src={selectedPhotos[activePhotoIndex] || selectedPhotos[0]}
                alt={selectedReport.locationName || 'Incident photo'}
                className="w-full h-full object-cover"
              />
              {selectedPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex(
                        (prev) => (prev - 1 + selectedPhotos.length) % selectedPhotos.length
                      )
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex((prev) => (prev + 1) % selectedPhotos.length)
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-medium">
                    {activePhotoIndex + 1} / {selectedPhotos.length}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Status & Timing */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <Badge
                tone={
                  selectedReport.status === 'resolved'
                    ? 'teal'
                    : selectedReport.status === 'in_progress'
                    ? 'blue'
                    : 'green'
                }
                size="sm"
              >
                {String(selectedReport.status || '').toUpperCase().replace('_', ' ')}
              </Badge>
              {selectedReport.severity && (
                <Badge
                  tone={
                    selectedReport.severity === 'high'
                      ? 'red'
                      : selectedReport.severity === 'medium'
                      ? 'amber'
                      : 'slate'
                  }
                  size="sm"
                >
                  {String(selectedReport.severity).toUpperCase()}
                </Badge>
              )}
            </div>
            <span
              className="text-slate-400 flex items-center gap-1 font-mono"
              title={formatRelativeTime(selectedReport.createdAt)}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatDate(selectedReport.createdAt)}
            </span>
          </div>

          {/* Location & Coordinates */}
          <div className="mt-3 flex items-start gap-1.5 text-xs text-slate-600">
            <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div>
              {selectedReport.locationName && (
                <span className="font-semibold text-slate-800 block">
                  {selectedReport.locationName}
                </span>
              )}
              <span className="text-[11px] font-mono text-slate-400">
                {Number(selectedReport.latitude).toFixed(4)}°N,{' '}
                {Number(selectedReport.longitude).toFixed(4)}°E
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="mt-4 text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
            {selectedReport.description}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400">Public incident record</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClosePanel}
              className="text-xs"
            >
              {t('common.close')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPage;
