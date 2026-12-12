import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  BrainCircuit,
  TrendingUp,
  ArrowLeft,
  LoaderCircle,
  Sparkles,
  Clock3,
  MapPin
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { getPriorityBadgeStyle } from '../utils/complaintHelpers';

import { API_URL as API_BASE } from '../config/api';

const API_URL = `${API_BASE}/ai/predictive-analytics`;

export default function AIPredictiveAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('civiccare_token');
        if (!token) throw new Error('Please login as Administrator.');

        const response = await fetch(API_URL, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || 'Unable to load AI Predictive Analytics');
        }
        setData(result);
      } catch (err) {
        setError(err.message || 'Unable to load AI Predictive Analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const forecast = data?.forecast || {
    predictedNextMonth: 0,
    currentMonthCount: 0,
    growthPercent: 0,
    trendDirection: 'Stable'
  };

  const maxTrend = Math.max(
    1,
    ...(data?.monthlyTrend || []).map((m) => m.count)
  );

  return (
    <div className="min-h-screen bg-[#FFF3E6] md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-5 sm:p-7 lg:p-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <Link
              to="/admin-dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#355E4B] hover:underline"
            >
              <ArrowLeft size={17} />
              Back to Admin Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[#E9E4F5] p-3 text-[#5A4785]">
                <BrainCircuit size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-[#513B32]">
                  AI Predictive Analytics
                </h1>
                <p className="mt-1 text-sm text-[#806D62]">
                  Forecast upcoming complaint volume, SLA breach risks, and high-risk civic categories.
                </p>
              </div>
            </div>
          </div>

          {loading && (
            <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-12 text-center text-[#355E4B]">
              <LoaderCircle size={32} className="mx-auto mb-3 animate-spin" />
              Running AI predictive models...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && data && (
            <>
              {/* Forecast KPI Cards */}
              <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <p className="text-sm text-[#806D62]">Next Month Forecast</p>
                  <h2 className="mt-2 text-3xl font-bold text-[#355E4B]">
                    {forecast.predictedNextMonth} complaints
                  </h2>
                  <p className="mt-1 text-xs text-[#806D62]">
                    Trend: <strong>{forecast.trendDirection}</strong> ({forecast.growthPercent >= 0 ? `+${forecast.growthPercent}%` : `${forecast.growthPercent}%`} MoM)
                  </p>
                </div>

                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <p className="text-sm text-[#806D62]">Current Month Volume</p>
                  <h2 className="mt-2 text-3xl font-bold text-[#513B32]">
                    {forecast.currentMonthCount}
                  </h2>
                  <p className="mt-1 text-xs text-[#806D62]">
                    Recorded in active cycle
                  </p>
                </div>

                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <p className="text-sm text-[#806D62]">SLA Breach Risk Radar</p>
                  <h2 className="mt-2 text-3xl font-bold text-[#B34D45]">
                    {data.slaRiskList?.length || 0}
                  </h2>
                  <p className="mt-1 text-xs text-[#806D62]">
                    Active complaints past 70% SLA window
                  </p>
                </div>
              </div>

              {/* AI Recommendations */}
              <section className="mb-8 rounded-3xl border border-[#C8D9D0] bg-[#EAF2ED]/80 p-6">
                <div className="mb-3 flex items-center gap-2 text-[#355E4B]">
                  <Sparkles size={20} />
                  <h2 className="text-lg font-bold">AI Action Recommendations</h2>
                </div>
                <ul className="space-y-2 text-sm text-[#355E4B]">
                  {(data.recommendations || []).map((rec) => (
                    <li key={rec} className="flex items-start gap-2">
                      <span>•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* 6-Month Trend */}
                <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
                  <div className="mb-4 flex items-center gap-2 text-[#513B32]">
                    <TrendingUp size={20} className="text-[#355E4B]" />
                    <h2 className="text-lg font-bold">6-Month Volume &amp; Trajectory</h2>
                  </div>

                  <div className="space-y-3">
                    {(data.monthlyTrend || []).map((m) => {
                      const pct = Math.round((m.count / maxTrend) * 100);
                      return (
                        <div key={m.month}>
                          <div className="mb-1 flex justify-between text-xs font-semibold text-[#513B32]">
                            <span>{m.month}</span>
                            <span>{m.count} complaints</span>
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
                </section>

                {/* Category Risk Forecasts */}
                <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
                  <h2 className="mb-4 text-lg font-bold text-[#513B32]">
                    Category Risk Forecast (30-Day Velocity)
                  </h2>

                  <div className="space-y-3">
                    {(data.categoryForecasts || []).map((cat) => (
                      <div
                        key={cat.category}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EFE4D9] bg-[#FFF8EE] px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#513B32] text-sm">{cat.category}</p>
                          <p className="text-[#806D62]">
                            Last 30d: {cat.recent30} • Unresolved: {cat.unresolved}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 font-bold ${
                            cat.riskLevel === 'High'
                              ? 'bg-red-100 text-red-700'
                              : cat.riskLevel === 'Medium'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-[#DCE8DF] text-[#355E4B]'
                          }`}
                        >
                          {cat.riskLevel} Risk
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* SLA Risk Radar & Top Locations */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
                  <div className="mb-4 flex items-center gap-2 text-[#B34D45]">
                    <Clock3 size={20} />
                    <h2 className="text-lg font-bold text-[#513B32]">
                      SLA Breach Risk Radar
                    </h2>
                  </div>

                  {data.slaRiskList?.length > 0 ? (
                    <div className="space-y-3">
                      {data.slaRiskList.map((item) => (
                        <div
                          key={item._id}
                          className="rounded-2xl border border-red-200 bg-red-50/60 p-3.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#355E4B]">{item.trackingId}</span>
                            <span className={`rounded-full px-2.5 py-0.5 font-bold ${getPriorityBadgeStyle(item.priority)}`}>
                              {item.priority}
                            </span>
                          </div>
                          <p className="mt-1 font-semibold text-[#513B32]">{item.title}</p>
                          <p className="mt-1 text-red-700 font-semibold">
                            SLA Elapsed: {item.slaProgress}% • {item.status}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#806D62]">
                      No active complaints are currently at SLA breach risk.
                    </p>
                  )}
                </section>

                <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <MapPin size={20} className="text-[#355E4B]" />
                    <h2 className="text-lg font-bold text-[#513B32]">
                      Predicted High-Volume Areas
                    </h2>
                  </div>

                  {data.topRiskLocations?.length > 0 ? (
                    <div className="space-y-3">
                      {data.topRiskLocations.map((loc) => (
                        <div
                          key={loc.location}
                          className="flex items-center justify-between rounded-2xl border border-[#EFE4D9] bg-[#FFF8EE] px-4 py-3 text-sm"
                        >
                          <span className="font-semibold text-[#513B32] truncate pr-3">
                            {loc.location}
                          </span>
                          <span className="shrink-0 rounded-full bg-[#F5DFDA] px-3 py-1 text-xs font-bold text-[#A34D3D]">
                            {loc.count} reports
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#806D62]">No location history yet.</p>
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
