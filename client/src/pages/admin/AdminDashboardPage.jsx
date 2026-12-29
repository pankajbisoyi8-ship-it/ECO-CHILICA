import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  BarChart2,
  TrendingUp,
  PieChart as PieIcon,
  ArrowRight,
  Eye,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { getReportStats, getAdminReports } from '../../api/reports';
import { formatRelativeTime } from '../../utils/date';
import { pickLang } from '../../utils/lang';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import StatusBadge from '../../components/admin/StatusBadge';

const STATUS_COLORS = {
  pending: '#f59e0b',
  verified: '#10b981',
  in_progress: '#3b82f6',
  resolved: '#0d9488',
  rejected: '#ef4444',
};

export const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingReports, setPendingReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const [statsRes, repsRes] = await Promise.all([
          getReportStats(),
          getAdminReports({ status: 'pending', limit: 5 }),
        ]);
        setStats(statsRes.data || statsRes);
        setPendingReports(repsRes.data || repsRes || []);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Spinner size="lg" className="mx-auto mb-3 text-lagoon-600" />
        <p className="text-sm text-slate-500">Compiling authority metrics and analytics...</p>
      </div>
    );
  }

  const byStatus = stats?.byStatus || {
    pending: 14,
    verified: 40,
    in_progress: 9,
    resolved: 51,
    rejected: 6,
  };

  const donutData = [
    { name: 'Pending', value: byStatus.pending, color: '#f59e0b' },
    { name: 'Verified', value: byStatus.verified, color: '#10b981' },
    { name: 'In Progress', value: byStatus.in_progress, color: '#3b82f6' },
    { name: 'Resolved', value: byStatus.resolved, color: '#0d9488' },
    { name: 'Rejected', value: byStatus.rejected, color: '#ef4444' },
  ];

  const severityData = [
    { severity: 'Low', count: stats?.bySeverity?.low || 45, fill: '#10b981' },
    { severity: 'Medium', count: stats?.bySeverity?.medium || 52, fill: '#f59e0b' },
    { severity: 'High', count: stats?.bySeverity?.high || 23, fill: '#ef4444' },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lagoon-50 text-lagoon-800 font-semibold text-xs border border-lagoon-200">
            Official Observatory
          </span>
        }
        title="Command & Verification Dashboard"
        subtitle="Live incident telemetry, seasonal reporting velocity, and field action workflows."
        action={
          <Link to="/admin/reports">
            <Button size="sm" variant="outline">
              <span>View All Reports</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </Link>
        }
      />

      {/* 1. Stat Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Pending Card (Highlighted) */}
        <button
          onClick={() => navigate('/admin/reports?status=pending')}
          className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-400 hover:border-amber-500 text-left transition transform hover:-translate-y-0.5 shadow-sm"
        >
          <div className="flex items-center justify-between text-xs font-bold text-amber-700">
            <span>Pending Review</span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
          </div>
          <div className="text-3xl font-extrabold text-amber-900 mt-2 font-mono">
            {byStatus.pending}
          </div>
          <span className="text-[11px] text-amber-700 font-medium block mt-1">Requires action</span>
        </button>

        {/* Verified Card */}
        <button
          onClick={() => navigate('/admin/reports?status=verified')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 text-left transition transform hover:-translate-y-0.5 shadow-sm"
        >
          <div className="text-xs font-semibold text-slate-500">Verified</div>
          <div className="text-3xl font-extrabold text-emerald-600 mt-2 font-mono">
            {byStatus.verified}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">Ready for crew</span>
        </button>

        {/* In Progress Card */}
        <button
          onClick={() => navigate('/admin/reports?status=in_progress')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 text-left transition transform hover:-translate-y-0.5 shadow-sm"
        >
          <div className="text-xs font-semibold text-slate-500">In Progress</div>
          <div className="text-3xl font-extrabold text-sky-600 mt-2 font-mono">
            {byStatus.in_progress}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">Field active</span>
        </button>

        {/* Resolved Card */}
        <button
          onClick={() => navigate('/admin/reports?status=resolved')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-lagoon-300 text-left transition transform hover:-translate-y-0.5 shadow-sm"
        >
          <div className="text-xs font-semibold text-slate-500">Resolved</div>
          <div className="text-3xl font-extrabold text-lagoon-700 mt-2 font-mono">
            {byStatus.resolved}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">Closed successfully</span>
        </button>

        {/* Rejected Card */}
        <button
          onClick={() => navigate('/admin/reports?status=rejected')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 text-left transition transform hover:-translate-y-0.5 shadow-sm"
        >
          <div className="text-xs font-semibold text-slate-500">Rejected</div>
          <div className="text-3xl font-extrabold text-rose-600 mt-2 font-mono">
            {byStatus.rejected}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">Spam / Duplicate</span>
        </button>

        {/* Total Card */}
        <button
          onClick={() => navigate('/admin/reports')}
          className="p-4 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 text-left transition transform hover:-translate-y-0.5 shadow-sm"
        >
          <div className="text-xs font-semibold text-slate-300">Total Reports</div>
          <div className="text-3xl font-extrabold text-white mt-2 font-mono">
            {stats?.total || 120}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">Cumulative</span>
        </button>
      </div>

      {/* 2. Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Reports Per Month */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-lagoon-600" />
              Monthly Incident Velocity (Last 12 Months)
            </h3>
            <span className="text-xs text-slate-400 font-mono">2025 - 2026</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.byMonth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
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
                  dataKey="count"
                  stroke="#0d9488"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#0d9488' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Breakdown */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-ocean-600" />
              Reports by Category
            </h3>
            <span className="text-xs text-slate-400">Total Count</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.byCategory || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis
                  dataKey="nameEn"
                  type="category"
                  width={110}
                  tick={{ fontSize: 10, fill: '#475569' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#0284c7" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Status Distribution Donut */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-amber-500" />
              Workflow Status Distribution
            </h3>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            {donutData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }}></span>
                <span className="text-slate-600">
                  {d.name}: <strong className="text-slate-900">{d.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 4: Severity Distribution */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Incident Severity Breakdown
            </h3>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="severity" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-sev-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-around text-xs text-slate-600 pt-2 border-t border-slate-100">
            <span>Low: <strong>45</strong></span>
            <span>Medium: <strong>52</strong></span>
            <span className="text-rose-600">High: <strong>23</strong></span>
          </div>
        </div>
      </div>

      {/* 3. Latest Pending Reports Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Newest Pending Submissions
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Requires initial field officer verification or rejection.
            </p>
          </div>
          <Link to="/admin/reports?status=pending">
            <Button size="sm" variant="outline">
              Review Queue
            </Button>
          </Link>
        </div>

        {pendingReports.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            🎉 All pending reports have been reviewed!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingReports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-lagoon-800">
                      {rep.referenceCode}
                    </span>
                    <Badge tone="amber" size="sm">
                      Pending
                    </Badge>
                    <span className="text-xs text-slate-400">
                      {formatRelativeTime(rep.createdAt)}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {pickLang(rep.category, 'name')}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1 max-w-xl">
                    {rep.description}
                  </p>
                </div>

                <div className="shrink-0">
                  <Link to={`/admin/reports/${rep.id}`}>
                    <Button size="sm" variant="primary" className="bg-lagoon-600 hover:bg-lagoon-700">
                      <Eye className="w-3.5 h-3.5 mr-1.5" />
                      Review Incident
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
