import React, { useState, useEffect } from 'react';
import { Plus, Droplets, Calendar, Upload, FileText, CheckCircle2 } from 'lucide-react';
import { getStations, addReading, createStation, computeQuality } from '../../../api/water';
import { formatDate, formatDateTime } from '../../../utils/date';
import { useToast } from '../../../context/ToastContext';
import PageHeader from '../../../components/ui/PageHeader';
import Button from '../../../components/ui/Button';
import DataTable from '../../../components/admin/DataTable';
import FormModal from '../../../components/admin/FormModal';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Badge from '../../../components/ui/Badge';

export const AdminWaterPage = () => {
  const toast = useToast();
  const [stations, setStations] = useState([]);
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [readingModalOpen, setReadingModalOpen] = useState(false);
  const [stationModalOpen, setStationModalOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // Reading Form Data
  const [readingForm, setReadingForm] = useState({
    ph: '',
    temperatureC: '',
    salinityPpt: '',
    turbidityNtu: '',
    dissolvedOxygenMgl: '',
    recordedAt: new Date().toISOString().slice(0, 16),
  });

  // Station Form Data
  const [stationForm, setStationForm] = useState({
    name: '',
    latitude: 19.7,
    longitude: 85.3,
  });

  const fetchStations = async () => {
    setLoading(true);
    try {
      const data = await getStations();
      setStations(data);
      if (data.length > 0 && !selectedStationId) {
        setSelectedStationId(data[0].id);
      }
    } catch {
      toast.error('Failed to load water monitoring stations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStations();
  }, []);

  const activeStation = stations.find((s) => s.id === selectedStationId) || stations[0];

  // Auto-calculated preview quality
  const previewQuality = computeQuality({
    ph: readingForm.ph ? Number(readingForm.ph) : null,
    dissolvedOxygenMgl: readingForm.dissolvedOxygenMgl ? Number(readingForm.dissolvedOxygenMgl) : null,
    turbidityNtu: readingForm.turbidityNtu ? Number(readingForm.turbidityNtu) : null,
  });

  const handleAddReading = async () => {
    if (
      !readingForm.ph &&
      !readingForm.temperatureC &&
      !readingForm.salinityPpt &&
      !readingForm.turbidityNtu &&
      !readingForm.dissolvedOxygenMgl
    ) {
      toast.error('Please enter at least one measurement parameter.');
      return;
    }

    setFormLoading(true);
    try {
      await addReading(selectedStationId, {
        ...readingForm,
        recordedAt: new Date(readingForm.recordedAt).toISOString(),
      });
      toast.success('Hydrographic reading recorded successfully');
      setReadingModalOpen(false);
      setReadingForm({
        ph: '',
        temperatureC: '',
        salinityPpt: '',
        turbidityNtu: '',
        dissolvedOxygenMgl: '',
        recordedAt: new Date().toISOString().slice(0, 16),
      });
      await fetchStations();
    } catch (err) {
      toast.error(err.message || 'Failed to record reading');
    } finally {
      setFormLoading(false);
    }
  };

  const handleCreateStation = async () => {
    if (!stationForm.name.trim()) return;
    setFormLoading(true);
    try {
      await createStation(stationForm);
      toast.success('Monitoring station created');
      setStationModalOpen(false);
      setStationForm({ name: '', latitude: 19.7, longitude: 85.3 });
      await fetchStations();
    } catch (err) {
      toast.error(err.message || 'Failed to create station');
    } finally {
      setFormLoading(false);
    }
  };

  const readingsColumns = [
    {
      header: 'Sample Timestamp',
      render: (r) => (
        <span className="font-mono text-xs text-slate-800 font-semibold">
          {formatDateTime(r.recordedAt)}
        </span>
      ),
    },
    {
      header: 'Calculated Grade',
      render: (r) => (
        <Badge
          tone={r.quality === 'good' ? 'green' : r.quality === 'moderate' ? 'amber' : 'red'}
          size="sm"
        >
          {r.quality.toUpperCase()}
        </Badge>
      ),
    },
    {
      header: 'pH',
      render: (r) => <span className="font-mono font-bold text-slate-900">{r.ph ?? '-'}</span>,
    },
    {
      header: 'DO (mg/L)',
      render: (r) => (
        <span className="font-mono font-bold text-slate-900">{r.dissolvedOxygenMgl ?? '-'}</span>
      ),
    },
    {
      header: 'Turbidity (NTU)',
      render: (r) => (
        <span className="font-mono font-bold text-slate-900">{r.turbidityNtu ?? '-'}</span>
      ),
    },
    {
      header: 'Salinity (ppt)',
      render: (r) => <span className="font-mono text-slate-600">{r.salinityPpt ?? '-'}</span>,
    },
    {
      header: 'Temp (°C)',
      render: (r) => <span className="font-mono text-slate-600">{r.temperatureC ?? '-'}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Water Quality & Sensor Logs"
        subtitle="Manage sampling stations, log manual scientific readings, and verify parameter compliance thresholds."
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setStationModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1.5" />
              Add Station
            </Button>
            <Button size="sm" onClick={() => setReadingModalOpen(true)}>
              <Droplets className="w-4 h-4 mr-1.5" />
              Log Reading
            </Button>
          </div>
        }
      />

      {/* Station Selector Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {stations.map((st) => (
          <button
            key={st.id}
            onClick={() => setSelectedStationId(st.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition shrink-0 min-h-[44px] ${
              selectedStationId === st.id
                ? 'bg-lagoon-600 text-white shadow-md shadow-lagoon-600/20'
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {st.name}
          </button>
        ))}
      </div>

      {/* Active Station Reading Table */}
      {activeStation ? (
        <div className="space-y-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Selected Observatory</span>
              <strong className="text-slate-900 text-sm">{activeStation.name}</strong>
            </div>
            <div className="text-slate-500 font-mono">
              Coordinates: {activeStation.latitude}, {activeStation.longitude}
            </div>
            <div>
              <span className="text-slate-400 mr-2">Total Logged Samples:</span>
              <Badge tone="blue" size="sm">
                {activeStation.readings?.length || 0} Records
              </Badge>
            </div>
          </div>

          <DataTable
            columns={readingsColumns}
            data={activeStation.readings || []}
            loading={loading}
            searchPlaceholder="Filter recorded dates..."
          />
        </div>
      ) : null}

      {/* Log Reading Modal */}
      <FormModal
        open={readingModalOpen}
        onClose={() => setReadingModalOpen(false)}
        title={`Log Reading: ${activeStation?.name || ''}`}
        onSubmit={handleAddReading}
        loading={formLoading}
        submitText="Save Hydrographic Reading"
      >
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
          <span>Real-time Compliance Preview:</span>
          <Badge
            tone={
              previewQuality === 'good'
                ? 'green'
                : previewQuality === 'moderate'
                ? 'amber'
                : 'red'
            }
            size="sm"
          >
            {previewQuality.toUpperCase()} WATER QUALITY
          </Badge>
        </div>

        <Input
          label="Sample Timestamp"
          type="datetime-local"
          value={readingForm.recordedAt}
          onChange={(e) => setReadingForm({ ...readingForm, recordedAt: e.target.value })}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="pH (Scale: 0 to 14)"
            type="number"
            step="0.01"
            placeholder="e.g. 7.8 (Good: 6.5 - 8.5)"
            value={readingForm.ph}
            onChange={(e) => setReadingForm({ ...readingForm, ph: e.target.value })}
          />

          <Input
            label="Dissolved Oxygen (DO mg/L)"
            type="number"
            step="0.01"
            placeholder="e.g. 6.4 (Good: > 5.0)"
            value={readingForm.dissolvedOxygenMgl}
            onChange={(e) =>
              setReadingForm({ ...readingForm, dissolvedOxygenMgl: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Turbidity (NTU)"
            type="number"
            step="0.1"
            placeholder="e.g. 18.5 (Good: < 25)"
            value={readingForm.turbidityNtu}
            onChange={(e) =>
              setReadingForm({ ...readingForm, turbidityNtu: e.target.value })
            }
          />

          <Input
            label="Salinity (ppt)"
            type="number"
            step="0.1"
            placeholder="e.g. 14.2"
            value={readingForm.salinityPpt}
            onChange={(e) =>
              setReadingForm({ ...readingForm, salinityPpt: e.target.value })
            }
          />

          <Input
            label="Water Temp (°C)"
            type="number"
            step="0.1"
            placeholder="e.g. 26.5"
            value={readingForm.temperatureC}
            onChange={(e) =>
              setReadingForm({ ...readingForm, temperatureC: e.target.value })
            }
          />
        </div>
      </FormModal>

      {/* Add Station Modal */}
      <FormModal
        open={stationModalOpen}
        onClose={() => setStationModalOpen(false)}
        title="Add Monitoring Station"
        onSubmit={handleCreateStation}
        loading={formLoading}
        submitText="Add Station"
      >
        <Input
          label="Station Name"
          placeholder="e.g. Kalijai South Monitoring Point"
          value={stationForm.name}
          onChange={(e) => setStationForm({ ...stationForm, name: e.target.value })}
          required
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Latitude"
            type="number"
            step="0.0001"
            value={stationForm.latitude}
            onChange={(e) =>
              setStationForm({ ...stationForm, latitude: Number(e.target.value) })
            }
            required
          />
          <Input
            label="Longitude"
            type="number"
            step="0.0001"
            value={stationForm.longitude}
            onChange={(e) =>
              setStationForm({ ...stationForm, longitude: Number(e.target.value) })
            }
            required
          />
        </div>
      </FormModal>
    </div>
  );
};

export default AdminWaterPage;
