import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Droplet,
  Info,
  Activity,
  Clock,
  Radio,
  ShieldCheck,
  Waves,
  FlaskConical,
  Gauge,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceArea,
} from 'recharts';
import { getStations } from '../../api/water';
import { formatDateTime, formatDate } from '../../utils/date';
import Container from '../../components/ui/Container';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';

const SECTORS = ['All', 'Outer Channel', 'Central Sector', 'Northern Sector', 'Southern Sector'];

export const WaterPage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const stationParam = searchParams.get('station');

  const [stations, setStations] = useState([]);
  const [selectedSector, setSelectedSector] = useState('All');
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [selectedParam, setSelectedParam] = useState('ph');
  const [timeRange, setTimeRange] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStations = async () => {
      setLoading(true);
      try {
        const data = await getStations();
        setStations(data);
        if (data.length > 0) {
          const matched = stationParam
            ? data.find((s) => String(s.id) === String(stationParam))
            : null;
          setSelectedStationId(matched ? matched.id : data[0].id);
          if (matched?.sector) {
            setSelectedSector(matched.sector);
          }
        }
      } catch (err) {
        console.error('Failed to load stations', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStations();
  }, [stationParam]);

  const sectorSummaries = useMemo(() => {
    return SECTORS.filter((s) => s !== 'All').map((sector) => {
      const list = stations.filter((st) => st.sector === sector && st.latestReading);
      const count = list.length;
      const avgSalinity = count
        ? (list.reduce((acc, st) => acc + (st.latestReading.salinityPpt || 0), 0) / count).toFixed(1)
        : '—';
      const avgDo = count
        ? (list.reduce((acc, st) => acc + (st.latestReading.dissolvedOxygenMgl || 0), 0) / count).toFixed(1)
        : '—';
      const avgScore = count
        ? Math.round(list.reduce((acc, st) => acc + (st.healthScore || 80), 0) / count)
        : 0;
      const grade =
        avgScore >= 88 ? 'A' : avgScore >= 82 ? 'A-' : avgScore >= 76 ? 'B+' : avgScore >= 70 ? 'B' : 'B-';

      return { sector, count, avgSalinity, avgDo, avgScore, grade };
    });
  }, [stations]);

  const visibleStations = useMemo(() => {
    if (selectedSector === 'All') return stations;
    return stations.filter((s) => s.sector === selectedSector);
  }, [stations, selectedSector]);

  const activeStation =
    stations.find((s) => s.id === selectedStationId) || visibleStations[0] || stations[0];
  const latest = activeStation?.latestReading;

  const chartData = useMemo(() => {
    if (!activeStation || !activeStation.readings) return [];
    let list = [...activeStation.readings].reverse();
    if (timeRange === '30d') {
      list = list.slice(-4);
    } else if (timeRange === '6m') {
      list = list.slice(-6);
    }
    return list.map((r) => ({
      date: formatDate(r.recordedAt, 'dd MMM'),
      value: r[selectedParam],
      quality: r.quality,
    }));
  }, [activeStation, selectedParam, timeRange]);

  const paramLabels = {
    ph: { label: t('water.paramPh'), unit: '', goodMin: 6.5, goodMax: 8.5 },
    dissolvedOxygenMgl: { label: t('water.paramDo'), unit: 'mg/L', goodMin: 5.0, goodMax: 10.0 },
    turbidityNtu: { label: t('water.paramTurbidity'), unit: 'NTU', goodMin: 0, goodMax: 25.0 },
    salinityPpt: { label: t('water.paramSalinity'), unit: 'ppt', goodMin: null, goodMax: null },
    temperatureC: { label: t('water.paramTemp'), unit: '°C', goodMin: null, goodMax: null },
  };

  const activeMeta = paramLabels[selectedParam];

  const handleSelectSector = (sector) => {
    setSelectedSector(sector);
    const matching = sector === 'All' ? stations : stations.filter((s) => s.sector === sector);
    if (matching.length > 0 && !matching.some((s) => s.id === selectedStationId)) {
      setSelectedStationId(matching[0].id);
      setSearchParams({ station: matching[0].id });
    }
  };

  return (
    <div className="py-10 sm:py-14 bg-slate-50 min-h-screen">
      <Container>
        <PageHeader
          badge={
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 font-semibold text-xs border border-sky-200">
              <Droplet className="w-3.5 h-3.5" />
              CDA · WRTC Satapada Hydrographic Network
            </span>
          }
          title={t('water.title')}
          subtitle="Real-time & monthly ecological water quality monitoring across Chilika Lagoon's four hydrographic sectors—managed under the Chilika Development Authority (CDA) and WRTC Satapada framework."
        />

        {/* CDA / WRTC Real System Overview Banner */}
        <div className="mb-8 bg-gradient-to-r from-ocean-50/90 to-lagoon-50/80 border border-ocean-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-xs sm:text-sm text-ocean-950">
          <Info className="w-5 h-5 text-ocean-600 shrink-0 mt-0.5" />
          <div className="space-y-1 leading-relaxed">
            <p>
              <strong>Chilika Lagoon Monitoring Architecture:</strong> The Chilika Development Authority (CDA) and Wetland Research & Training Centre (WRTC, Satapada) track lagoon health across <strong>4 ecological sectors</strong> (Outer Channel, Central, Northern, and Southern Sectors) using automated telemetry buoys and monthly lab sampling.
            </p>
            <p className="text-xs text-ocean-800/80">
              Parameters follow the <em>Chilika Ecosystem Health Report Card</em> standards (Salinity gradient, Dissolved Oxygen &gt; 5 mg/L, Alkaline pH 6.5–8.5, Turbidity &lt; 25 NTU, BOD, Secchi transparency, and nutrient loads).
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center">
            <Spinner size="lg" className="mx-auto mb-3 text-lagoon-600" />
            <p className="text-sm text-slate-500">Loading Chilika hydrographic telemetry...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 4 Ecological Sector Overview Strip */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Waves className="w-4 h-4 text-lagoon-600" />
                  <span>Chilika 4-Sector Ecological Overview</span>
                </h2>
                {selectedSector !== 'All' && (
                  <button
                    type="button"
                    onClick={() => handleSelectSector('All')}
                    className="text-xs font-semibold text-lagoon-700 hover:text-lagoon-800"
                  >
                    Show All Sectors
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {sectorSummaries.map((sec) => {
                  const isActive = selectedSector === sec.sector;
                  return (
                    <button
                      key={sec.sector}
                      type="button"
                      onClick={() => handleSelectSector(isActive ? 'All' : sec.sector)}
                      className={`text-left p-4 rounded-2xl border transition-all ${
                        isActive
                          ? 'bg-white border-lagoon-600 ring-2 ring-lagoon-500/30 shadow-md'
                          : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-sm font-bold text-slate-900">{sec.sector}</span>
                        <Badge
                          tone={sec.avgScore >= 82 ? 'green' : sec.avgScore >= 72 ? 'blue' : 'amber'}
                          size="sm"
                        >
                          Grade {sec.grade}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Salinity</span>
                          <span className="font-mono font-semibold text-slate-800">
                            {sec.avgSalinity} ppt
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Avg DO</span>
                          <span className="font-mono font-semibold text-slate-800">
                            {sec.avgDo} mg/L
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Stations</span>
                          <span className="font-mono font-semibold text-slate-800">{sec.count}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Station Selector Bar */}
            <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {t('water.selectStation')} ({visibleStations.length})
                </label>
                {activeStation && (
                  <div className="text-xs text-slate-500 font-mono">
                    GPS: {activeStation.latitude}°N, {activeStation.longitude}°E
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {visibleStations.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setSelectedStationId(st.id);
                      setSearchParams({ station: st.id });
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition min-h-[42px] flex items-center gap-2 ${
                      activeStation?.id === st.id
                        ? 'bg-lagoon-600 text-white shadow-md shadow-lagoon-600/20'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {st.stationCode && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          activeStation?.id === st.id
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-200/80 text-slate-600'
                        }`}
                      >
                        {st.stationCode}
                      </span>
                    )}
                    <span>{st.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Latest Reading Overview Card */}
            {activeStation && latest ? (
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {activeStation.stationCode && (
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                          {activeStation.stationCode}
                        </span>
                      )}
                      {activeStation.sector && (
                        <Badge tone="blue" size="sm">
                          {activeStation.sector}
                        </Badge>
                      )}
                      {activeStation.sensorType && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                          <Radio className="w-3.5 h-3.5 text-emerald-600" />
                          {activeStation.sensorType}
                        </span>
                      )}
                    </div>

                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-tight">
                      {activeStation.name}
                    </h2>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      Recorded: {formatDateTime(latest.recordedAt)} · {activeStation.monitoringAgency || latest.source}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {activeStation.healthScore != null && (
                      <div className="px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                          Health Index
                        </span>
                        <span className="text-lg font-extrabold text-slate-900 font-mono">
                          {activeStation.healthScore}/100{' '}
                          <span className="text-lagoon-700">({activeStation.healthGrade})</span>
                        </span>
                      </div>
                    )}
                    <Badge
                      tone={
                        latest.quality === 'good'
                          ? 'green'
                          : latest.quality === 'moderate'
                          ? 'amber'
                          : 'red'
                      }
                      size="lg"
                      className="text-xs sm:text-sm font-bold uppercase tracking-wider px-4 py-2"
                    >
                      {latest.quality.toUpperCase()} QUALITY
                    </Badge>
                  </div>
                </div>

                {/* Primary 5 Hydrographic Parameter Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div
                    onClick={() => setSelectedParam('ph')}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      selectedParam === 'ph'
                        ? 'border-lagoon-600 bg-lagoon-50/50 ring-2 ring-lagoon-500'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      {t('water.paramPh')}
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 font-mono">
                      {latest.ph}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 leading-tight">
                      {t('water.paramPhDesc')}
                    </p>
                  </div>

                  <div
                    onClick={() => setSelectedParam('dissolvedOxygenMgl')}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      selectedParam === 'dissolvedOxygenMgl'
                        ? 'border-lagoon-600 bg-lagoon-50/50 ring-2 ring-lagoon-500'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      {t('water.paramDo')}
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 font-mono">
                      {latest.dissolvedOxygenMgl} <span className="text-xs font-normal">mg/L</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 leading-tight">
                      {t('water.paramDoDesc')}
                    </p>
                  </div>

                  <div
                    onClick={() => setSelectedParam('turbidityNtu')}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      selectedParam === 'turbidityNtu'
                        ? 'border-lagoon-600 bg-lagoon-50/50 ring-2 ring-lagoon-500'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      {t('water.paramTurbidity')}
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 font-mono">
                      {latest.turbidityNtu} <span className="text-xs font-normal">NTU</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 leading-tight">
                      {t('water.paramTurbidityDesc')}
                    </p>
                  </div>

                  <div
                    onClick={() => setSelectedParam('salinityPpt')}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      selectedParam === 'salinityPpt'
                        ? 'border-lagoon-600 bg-lagoon-50/50 ring-2 ring-lagoon-500'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      {t('water.paramSalinity')}
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 font-mono">
                      {latest.salinityPpt} <span className="text-xs font-normal">ppt</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 leading-tight">
                      {t('water.paramSalinityDesc')}
                    </p>
                  </div>

                  <div
                    onClick={() => setSelectedParam('temperatureC')}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      selectedParam === 'temperatureC'
                        ? 'border-lagoon-600 bg-lagoon-50/50 ring-2 ring-lagoon-500'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      {t('water.paramTemp')}
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 font-mono">
                      {latest.temperatureC} <span className="text-xs font-normal">°C</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 leading-tight">
                      {t('water.paramTempDesc')}
                    </p>
                  </div>
                </div>

                {/* Secondary WRTC Lab & Nutrient Indicators */}
                {latest.secchiDepthCm != null && (
                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                      <FlaskConical className="w-4 h-4 text-lagoon-600" />
                      <span>WRTC Laboratory & Nutrient Profile</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-[11px] text-slate-500 block">Secchi Transparency</span>
                        <span className="text-base font-bold font-mono text-slate-900">
                          {latest.secchiDepthCm} cm
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-[11px] text-slate-500 block">BOD (5-Day)</span>
                        <span className="text-base font-bold font-mono text-slate-900">
                          {latest.bodMgl} mg/L
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-[11px] text-slate-500 block">Nitrate-N</span>
                        <span className="text-base font-bold font-mono text-slate-900">
                          {latest.nitrateUmol} µmol/L
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-[11px] text-slate-500 block">Ortho-Phosphate</span>
                        <span className="text-base font-bold font-mono text-slate-900">
                          {latest.phosphateUmol} µmol/L
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="text-[11px] text-slate-500 block">Chlorophyll-a</span>
                        <span className="text-base font-bold font-mono text-slate-900">
                          {latest.chlorophyllUgL} µg/L
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Trend Chart (Recharts) */}
                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-lagoon-600" />
                        <span>{t('water.trendTitle')}</span>
                        <span className="text-xs font-normal text-slate-400">
                          ({activeMeta?.label})
                        </span>
                      </h3>
                      {activeMeta?.goodMin != null && (
                        <p className="text-[11px] text-emerald-700 mt-0.5 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>
                            Shaded band shows CDA healthy ecological range ({activeMeta.goodMin}–{activeMeta.goodMax}{' '}
                            {activeMeta.unit})
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs w-fit">
                      <button
                        type="button"
                        onClick={() => setTimeRange('30d')}
                        className={`px-3 py-1 rounded-lg font-medium transition ${
                          timeRange === '30d' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        {t('water.last30Days')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTimeRange('6m')}
                        className={`px-3 py-1 rounded-lg font-medium transition ${
                          timeRange === '6m' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        {t('water.last6Months')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTimeRange('all')}
                        className={`px-3 py-1 rounded-lg font-medium transition ${
                          timeRange === 'all' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        {t('water.allTime')}
                      </button>
                    </div>
                  </div>

                  <div className="h-64 sm:h-72 w-full min-w-0 pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} domain={['auto', 'auto']} />
                        {activeMeta?.goodMin != null && activeMeta?.goodMax != null && (
                          <ReferenceArea
                            y1={activeMeta.goodMin}
                            y2={activeMeta.goodMax}
                            fill="#10b981"
                            fillOpacity={0.08}
                          />
                        )}
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                            fontSize: '12px',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="#0284c7"
                          strokeWidth={3}
                          dot={{ r: 4, fill: '#0284c7' }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-400">
                No active water readings registered for this station yet.
              </div>
            )}
          </div>
        )}
      </Container>
    </div>
  );
};

export default WaterPage;
