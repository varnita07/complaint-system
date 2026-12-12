import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  BarChart3,
  Download,
  Printer,
  Calendar,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  FileText,
  LoaderCircle
} from 'lucide-react';
import Sidebar from '../components/Sidebar';

import { API_URL as API_BASE } from '../config/api';

const API_URL = `${API_BASE}/complaints/admin/monthly-report`;

function getCurrentMonthString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function MonthlyReports() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language.startsWith('hi');

  const [month, setMonth] = useState(getCurrentMonthString);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        setError('');

        const token = localStorage.getItem('civiccare_token');
        if (!token) {
          throw new Error(
            isHindi ? 'कृपया एडमिन के रूप में लॉगिन करें।' : 'Please login as Administrator.'
          );
        }

        const response = await fetch(`${API_URL}?month=${encodeURIComponent(month)}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to generate monthly report');
        }

        setReport(data);
      } catch (err) {
        setError(err.message || 'Unable to fetch monthly report');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [month, isHindi]);

  const handleExportCsv = () => {
    if (!report) return;

    const escapeCsv = (val) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };

    const headers = [
      'Tracking ID',
      'Title',
      'Category',
      'Department',
      'Priority',
      'Status',
      'Citizen',
      'Location',
      'Created At'
    ];

    const rows = (report.complaints || []).map((c) => [
      c.trackingId,
      c.title,
      c.category,
      c.department || 'General Department',
      c.priority || 'Medium',
      c.status,
      c.isAnonymous ? 'Anonymous Citizen' : c.user?.name || 'Citizen',
      c.location,
      c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : ''
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `civiccare-monthly-report-${report.month}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const summary = report?.summary || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    criticalCount: 0,
    highCount: 0,
    resolutionRate: 0
  };

  return (
    <div className="min-h-screen bg-[#FFF3E6] md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-5 sm:p-7 lg:p-10">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link
                to="/admin-dashboard"
                className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#355E4B] hover:underline"
              >
                <ArrowLeft size={17} />
                {isHindi ? 'एडमिन डैशबोर्ड पर वापस जाएं' : 'Back to Admin Dashboard'}
              </Link>

              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-[#DCE8DF] p-3 text-[#355E4B]">
                  <BarChart3 size={28} />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-[#513B32]">
                    {isHindi ? 'मासिक शिकायत रिपोर्ट' : 'Monthly Complaint Reports'}
                  </h1>
                  <p className="mt-1 text-sm text-[#806D62]">
                    {isHindi
                      ? 'महीने के अनुसार शिकायतों का विश्लेषण और रिपोर्ट डाउनलोड करें।'
                      : 'Generate, inspect, and export monthly complaint analytics.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Month Picker & Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-[#EADCCF] bg-white px-3.5 py-2.5">
                <Calendar size={17} className="text-[#355E4B]" />
                <input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  aria-label="Select report month"
                  className="bg-transparent text-sm font-semibold text-[#513B32] outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={!report || loading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#294A3A] disabled:opacity-50"
              >
                <Download size={17} />
                {isHindi ? 'CSV डाउनलोड करें' : 'Export CSV'}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                disabled={!report || loading}
                className="inline-flex items-center gap-2 rounded-xl border border-[#355E4B] bg-white px-4 py-2.5 text-sm font-semibold text-[#355E4B] transition hover:bg-[#DCE8DF] disabled:opacity-50"
              >
                <Printer size={17} />
                {isHindi ? 'प्रिंट करें' : 'Print'}
              </button>
            </div>
          </div>

          {loading && (
            <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-12 text-center text-[#355E4B]">
              <LoaderCircle size={32} className="mx-auto mb-3 animate-spin" />
              {isHindi ? 'मासिक रिपोर्ट तैयार हो रही है...' : 'Generating monthly report...'}
            </div>
          )}

          {!loading && error && (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && report && (
            <>
              {/* KPI Summary Cards */}
              <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#806D62]">
                        {isHindi ? 'कुल शिकायतें' : 'Total Complaints'}
                      </p>
                      <h2 className="mt-2 text-3xl font-bold text-[#513B32]">
                        {summary.total}
                      </h2>
                    </div>
                    <div className="rounded-2xl bg-[#DCE8DF] p-3 text-[#355E4B]">
                      <FileText size={24} />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#806D62]">
                        {isHindi ? 'हल की गई (Resolution Rate)' : 'Resolved & Rate'}
                      </p>
                      <h2 className="mt-2 text-3xl font-bold text-[#355E4B]">
                        {summary.resolved}{' '}
                        <span className="text-lg font-semibold">({summary.resolutionRate}%)</span>
                      </h2>
                    </div>
                    <div className="rounded-2xl bg-[#DDF0E2] p-3 text-[#34764B]">
                      <CheckCircle2 size={24} />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#806D62]">
                        {isHindi ? 'लंबित / प्रगति पर' : 'Pending / In Progress'}
                      </p>
                      <h2 className="mt-2 text-3xl font-bold text-[#9A6B25]">
                        {summary.pending + summary.inProgress}
                      </h2>
                    </div>
                    <div className="rounded-2xl bg-[#FFF0D5] p-3 text-[#9A6B25]">
                      <Clock3 size={24} />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#806D62]">
                        {isHindi ? 'उच्च / गंभीर प्राथमिकता' : 'High / Critical Priority'}
                      </p>
                      <h2 className="mt-2 text-3xl font-bold text-[#B34D45]">
                        {summary.criticalCount + summary.highCount}
                      </h2>
                    </div>
                    <div className="rounded-2xl bg-[#F9E1DF] p-3 text-[#B34D45]">
                      <AlertTriangle size={24} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Category Breakdown */}
                <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
                  <h2 className="mb-4 text-lg font-bold text-[#513B32]">
                    {isHindi ? 'श्रेणी के अनुसार शिकायतें' : 'Complaints by Category'}
                  </h2>

                  {report.byCategory?.length > 0 ? (
                    <div className="space-y-3">
                      {report.byCategory.map((item) => {
                        const pct =
                          summary.total > 0
                            ? Math.round((item.count / summary.total) * 100)
                            : 0;
                        return (
                          <div key={item.category}>
                            <div className="mb-1 flex justify-between text-sm font-medium text-[#513B32]">
                              <span>{item.category}</span>
                              <span>
                                {item.count} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2E8DD]">
                              <div
                                className="h-full rounded-full bg-[#355E4B]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-[#806D62]">
                      {isHindi ? 'इस महीने कोई शिकायत दर्ज नहीं हुई।' : 'No complaints recorded for this month.'}
                    </p>
                  )}
                </section>

                {/* Department Breakdown */}
                <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
                  <h2 className="mb-4 text-lg font-bold text-[#513B32]">
                    {isHindi ? 'विभाग के अनुसार प्रदर्शन' : 'Department Breakdown'}
                  </h2>

                  {report.byDepartment?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#EADCCF] text-[#806D62]">
                            <th className="py-2.5">Department</th>
                            <th className="py-2.5">Total</th>
                            <th className="py-2.5">Resolved</th>
                            <th className="py-2.5">Open</th>
                          </tr>
                        </thead>
                        <tbody>
                          {report.byDepartment.map((dept) => (
                            <tr key={dept.department} className="border-b border-[#F5ECE2] last:border-0">
                              <td className="py-2.5 font-semibold text-[#513B32]">{dept.department}</td>
                              <td className="py-2.5">{dept.total}</td>
                              <td className="py-2.5 font-semibold text-[#355E4B]">{dept.resolved}</td>
                              <td className="py-2.5 text-[#9A6B25]">{dept.pending + dept.inProgress}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-[#806D62]">
                      {isHindi ? 'कोई विभाग डेटा उपलब्ध नहीं है।' : 'No department data for this month.'}
                    </p>
                  )}
                </section>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
