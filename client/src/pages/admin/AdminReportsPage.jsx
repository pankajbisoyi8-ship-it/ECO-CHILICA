import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Download, Filter, Eye, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { getAdminReports, getCategories } from '../../api/reports';
import { formatDate } from '../../utils/date';
import { pickLang } from '../../utils/lang';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import Badge from '../../components/ui/Badge';

export const AdminReportsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters from URL query params
  const statusParam = searchParams.get('status') || 'all';
  const categoryParam = searchParams.get('category') || 'all';
  const severityParam = searchParams.get('severity') || 'all';

  const [status, setStatus] = useState(statusParam);
  const [category, setCategory] = useState(categoryParam);
  const [severity, setSeverity] = useState(severityParam);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [repsRes, catsRes] = await Promise.all([
        getAdminReports({
          status: status !== 'all' ? status : undefined,
          categoryId: category !== 'all' ? category : undefined,
          severity: severity !== 'all' ? severity : undefined,
          limit: 100,
        }),
        getCategories(),
      ]);
      setReports(repsRes.data || repsRes || []);
      setCategories(catsRes || []);
    } catch (err) {
      toast.error('Failed to load incident reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [status, category, severity]);

  const updateFilters = (newStatus, newCat, newSev) => {
    const params = {};
    if (newStatus !== 'all') params.status = newStatus;
    if (newCat !== 'all') params.category = newCat;
    if (newSev !== 'all') params.severity = newSev;
    setSearchParams(params);
    setStatus(newStatus);
    setCategory(newCat);
    setSeverity(newSev);
  };

  const handleExportCsv = () => {
    // Generate simple CSV of current reports
    const headers = ['Reference Code', 'Category', 'Place', 'Status', 'Severity', 'Created At'];
    const rows = reports.map((r) => [
      r.referenceCode,
      r.category?.nameEn || '',
      r.locationName || '',
      r.status,
      r.severity || '',
      r.createdAt,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((x) => `"${x}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `chilika_reports_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Reports exported to CSV file.');
  };

  const columns = [
    {
      header: 'Reference Code',
      accessor: 'referenceCode',
      render: (r) => (
        <span className="font-mono font-bold text-lagoon-800 text-xs">{r.referenceCode}</span>
      ),
    },
    {
      header: 'Category',
      render: (r) => (
        <span className="font-semibold text-slate-800 text-xs">
          {pickLang(r.category, 'name')}
        </span>
      ),
    },
    {
      header: 'Incident Area',
      render: (r) => (
        <span className="text-slate-600 text-xs truncate max-w-[140px] block">
          {r.locationName || 'Chilika Lake'}
        </span>
      ),
    },
    {
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      header: 'Severity',
      render: (r) => {
        const tone = r.severity === 'high' ? 'red' : r.severity === 'medium' ? 'amber' : 'green';
        return (
          <Badge tone={tone} size="sm">
            {r.severity ? r.severity.toUpperCase() : 'NORMAL'}
          </Badge>
        );
      },
    },
    {
      header: 'Submitted',
      render: (r) => (
        <span className="text-slate-500 font-mono text-xs">{formatDate(r.createdAt)}</span>
      ),
    },
    {
      header: 'Handled By',
      render: (r) => (
        <span className="text-slate-500 text-xs">
          {r.handledBy?.name || <em className="text-slate-400">Unassigned</em>}
        </span>
      ),
    },
    {
      header: 'Action',
      render: (r) => (
        <Link
          to={`/admin/reports/${r.id}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-lagoon-50 text-slate-700 hover:text-lagoon-700 text-xs font-semibold transition"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View</span>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Incident Reports Management"
        subtitle="Review, verify, update severity, and track enforcement actions on citizen reports."
        action={
          <Button onClick={handleExportCsv} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2 text-slate-500" />
            Export CSV
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={reports}
        loading={loading}
        onRowClick={(r) => navigate(`/admin/reports/${r.id}`)}
        searchPlaceholder="Search reference, description, location..."
        filterComponent={
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              value={status}
              onChange={(e) => updateFilters(e.target.value, category, severity)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 font-medium focus:outline-none focus:ring-1 focus:ring-lagoon-500"
            >
              <option value="all">Status: All</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Category Filter */}
            <select
              value={category}
              onChange={(e) => updateFilters(status, e.target.value, severity)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 font-medium focus:outline-none focus:ring-1 focus:ring-lagoon-500"
            >
              <option value="all">Category: All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {pickLang(c, 'name')}
                </option>
              ))}
            </select>

            {/* Severity Filter */}
            <select
              value={severity}
              onChange={(e) => updateFilters(status, category, e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 font-medium focus:outline-none focus:ring-1 focus:ring-lagoon-500"
            >
              <option value="all">Severity: All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        }
      />
    </div>
  );
};

export default AdminReportsPage;
