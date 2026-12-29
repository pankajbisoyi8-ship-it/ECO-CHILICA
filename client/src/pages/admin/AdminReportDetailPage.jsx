import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  ExternalLink,
  Copy,
  Trash2,
  User,
  Phone,
  Mail,
  ShieldAlert,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { getAdminReportById, updateReportStatus, deleteReport } from '../../api/reports';
import { formatDate, formatDateTime } from '../../utils/date';
import { pickLang } from '../../utils/lang';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import BaseMap from '../../components/map/BaseMap';
import StatusBadge from '../../components/admin/StatusBadge';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Textarea from '../../components/ui/Textarea';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { Marker } from 'react-leaflet';
import L from 'leaflet';

const detailPinIcon = L.divIcon({
  className: 'detail-pin',
  html: `<div style="
    background-color: #ef4444;
    width: 32px;
    height: 32px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 3px solid white;
    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

export const AdminReportDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const toast = useToast();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Form inputs for action panel
  const [severity, setSeverity] = useState('medium');
  const [adminNote, setAdminNote] = useState('');
  const [statusNote, setStatusNote] = useState('');

  // Modals
  const [confirmModal, setConfirmModal] = useState({ open: false, action: null, title: '', message: '' });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await getAdminReportById(id);
      const data = res.data || res;
      setReport(data);
      setSeverity(data.severity || 'medium');
      setAdminNote(data.adminNote || '');
    } catch (err) {
      toast.error('Could not load report details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setActionLoading(true);
    try {
      const payload = {
        status: newStatus,
        severity,
        adminNote,
        note: statusNote || `Status changed to ${newStatus}`,
        adminName: user?.name || 'Authorized Officer',
      };
      await updateReportStatus(id, payload);
      toast.success(`Report status updated to ${newStatus}`);
      setStatusNote('');
      setConfirmModal({ open: false });
      await fetchReport();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await deleteReport(id);
      toast.success('Report deleted successfully');
      navigate('/admin/reports');
    } catch (err) {
      toast.error(err.message || 'Failed to delete report');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Spinner size="lg" className="mx-auto mb-3 text-lagoon-600" />
        <p className="text-sm text-slate-500">Loading incident dossier...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-slate-500">Report not found.</p>
        <Link to="/admin/reports">
          <Button variant="outline" size="sm">
            Back to Reports
          </Button>
        </Link>
      </div>
    );
  }

  const coordinates = `${report.latitude}, ${report.longitude}`;
  const googleMapsUrl = `https://www.google.com/maps?q=${report.latitude},${report.longitude}`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Back button and Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/reports"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition"
            aria-label="Back to reports list"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg sm:text-xl font-extrabold text-lagoon-900">
                {report.referenceCode}
              </span>
              <StatusBadge status={report.status} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Logged on {formatDateTime(report.createdAt)}
            </p>
          </div>
        </div>

        {isAdmin && (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeleteModalOpen(true)}
            className="self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4 mr-1.5" />
            Delete Report
          </Button>
        )}
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Photos, Details, Reporter Info */}
        <div className="lg:col-span-7 space-y-6 min-w-0">
          {/* Incident Overview Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Incident Evidence & Details
            </h3>

            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Category
              </span>
              <div className="text-base font-bold text-slate-900">
                {pickLang(report.category, 'name')}
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Description
              </span>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                {report.description}
              </div>
            </div>

            {/* Photo Lightbox Grid */}
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Attached Media ({report.photos?.length || 0})
              </span>
              {report.photos && report.photos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {report.photos.map((photoUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLightboxImg(photoUrl)}
                      className="relative h-28 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 group cursor-pointer focus:outline-none"
                    >
                      <img
                        src={photoUrl}
                        alt="Evidence"
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                      <span className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold transition">
                        Zoom Photo
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No photos attached by reporter.</p>
              )}
            </div>
          </div>

          {/* Confidential Reporter Details Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-lagoon-600" />
                Confidential Reporter Information
              </h3>
              <span className="text-[10px] font-semibold text-ocean-700 bg-ocean-50 px-2.5 py-1 rounded-full border border-ocean-200">
                Official Eyes Only
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-slate-400 block mb-1">Reporter Name</span>
                <span className="font-semibold text-slate-800 text-sm">
                  {report.reporterName || <em className="text-slate-400">Anonymous Citizen</em>}
                </span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-slate-400 block mb-1">Contact Reference</span>
                <span className="font-semibold text-slate-800 text-sm">
                  {report.reporterContact || <em className="text-slate-400">None Provided</em>}
                </span>
              </div>
            </div>
          </div>

          {/* Investigation Audit Log Timeline */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Clock className="w-4 h-4 text-slate-500" />
              Investigation Audit Log
            </h3>

            {report.statusLog && report.statusLog.length > 0 ? (
              <div className="space-y-4 pt-2">
                {report.statusLog.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div className="w-2 h-2 rounded-full bg-lagoon-600 mt-1.5 shrink-0"></div>
                    <div className="flex-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <div className="flex items-center justify-between font-semibold text-slate-800 mb-1">
                        <span>
                          {log.oldStatus} → {log.newStatus}
                        </span>
                        <span className="text-slate-400 font-mono text-[11px]">
                          {formatDateTime(log.changedAt)}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        Officer: <span className="font-medium text-slate-900">{log.changedBy}</span>
                      </div>
                      {log.note && (
                        <p className="mt-1 text-slate-500 italic">"{log.note}"</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No previous transition logs recorded.</p>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Map & Action Panel */}
        <div className="lg:col-span-5 space-y-6 min-w-0">
          {/* Map Location Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-rose-500" />
                Coordinates & Pin
              </h3>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-lagoon-600 hover:text-lagoon-800 flex items-center gap-1 font-semibold"
              >
                Google Maps <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="h-56 rounded-2xl overflow-hidden border border-slate-200">
              <BaseMap
                center={[report.latitude, report.longitude]}
                zoom={14}
                height="100%"
              >
                <Marker position={[report.latitude, report.longitude]} icon={detailPinIcon} />
              </BaseMap>
            </div>

            <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono">
              <span className="text-slate-700">{coordinates}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(coordinates);
                  toast.success('Coordinates copied');
                }}
                className="text-slate-500 hover:text-slate-800 p-1"
                title="Copy coordinates"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            {report.locationName && (
              <p className="text-xs text-slate-600">
                Landmark: <span className="font-semibold text-slate-900">{report.locationName}</span>
              </p>
            )}
          </div>

          {/* Action Control Panel */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Verification & Workflow Actions
            </h3>

            {/* Severity Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Assign Severity Level
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-lagoon-500"
              >
                <option value="low">Low Severity</option>
                <option value="medium">Medium Severity</option>
                <option value="high">High Severity (Urgent Enforcement)</option>
              </select>
            </div>

            {/* Internal Admin Note */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Internal Administrative Note
              </label>
              <Textarea
                rows={2}
                placeholder="Internal notes visible to verified officials only..."
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                className="text-xs"
              />
            </div>

            {/* Transition Note */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Action / Transition Reason
              </label>
              <Textarea
                rows={2}
                placeholder="e.g. Dispatched anti-poaching patrol boat..."
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                className="text-xs"
              />
            </div>

            {/* Status Transition Action Buttons */}
            <div className="pt-2 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Allowed Workflow Transitions:
              </span>

              {report.status === 'pending' && (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    loading={actionLoading}
                    onClick={() => handleStatusChange('verified')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    Verify Report
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    loading={actionLoading}
                    onClick={() =>
                      setConfirmModal({
                        open: true,
                        action: () => handleStatusChange('rejected'),
                        title: 'Reject Incident Report',
                        message: 'Are you sure you want to reject this report as ineligible or duplicate?',
                      })
                    }
                    className="border-rose-300 text-rose-700 hover:bg-rose-50"
                  >
                    <XCircle className="w-4 h-4 mr-1.5" />
                    Reject Report
                  </Button>
                </div>
              )}

              {report.status === 'verified' && (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={actionLoading}
                    onClick={() => handleStatusChange('in_progress')}
                    className="bg-sky-600 hover:bg-sky-700 text-white"
                  >
                    Mark In Progress
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    loading={actionLoading}
                    onClick={() =>
                      setConfirmModal({
                        open: true,
                        action: () => handleStatusChange('resolved'),
                        title: 'Confirm Issue Resolution',
                        message: 'Has this issue been verified cleared and resolved on the field?',
                      })
                    }
                    className="bg-lagoon-600 hover:bg-lagoon-700 text-white"
                  >
                    Mark Resolved
                  </Button>
                </div>
              )}

              {report.status === 'in_progress' && (
                <Button
                  variant="primary"
                  size="sm"
                  loading={actionLoading}
                  onClick={() =>
                    setConfirmModal({
                      open: true,
                      action: () => handleStatusChange('resolved'),
                      title: 'Confirm Issue Resolution',
                      message: 'Has this issue been verified cleared and resolved on the field?',
                    })
                  }
                  className="w-full bg-lagoon-600 hover:bg-lagoon-700 text-white"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Mark Completely Resolved
                </Button>
              )}

              {report.status === 'rejected' && isAdmin && (
                <Button
                  variant="outline"
                  size="sm"
                  loading={actionLoading}
                  onClick={() => handleStatusChange('pending')}
                  className="w-full"
                >
                  Reopen Report for Review
                </Button>
              )}

              {report.status === 'resolved' && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs text-center font-medium">
                  ✓ This incident has been marked fully resolved.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={confirmModal.open}
        onClose={() => setConfirmModal({ open: false })}
        title={confirmModal.title}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">{confirmModal.message}</p>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmModal({ open: false })}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={actionLoading}
              onClick={confirmModal.action}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Incident Report"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600" />
            <p>
              This action is permanent and will delete the incident record, uploaded media, and status history logs.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteModalOpen(false)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={actionLoading}
              onClick={handleDelete}
            >
              Delete Permanently
            </Button>
          </div>
        </div>
      </Modal>

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setLightboxImg(null)}
        >
          <img
            src={lightboxImg}
            alt="Enlarged evidence"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};

export default AdminReportDetailPage;
