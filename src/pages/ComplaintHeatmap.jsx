import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Flame,
  MapPin,
  ArrowLeft,
  LoaderCircle,
  ExternalLink,
  Filter,
  AlertTriangle,
  Layers
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { getPriorityBadgeStyle } from '../utils/complaintHelpers';

import { API_URL as API_BASE } from '../config/api';

const API_URL = `${API_BASE}/complaints/admin/heatmap`;

function getHeatCardStyle(intensity) {
  if (intensity >= 75) {
    return {
      card: 'border-red-300 bg-red-50/80',
      bar: 'bg-red-500',
      badge: 'bg-red-100 text-red-700'
    };
  }
  if (intensity >= 50) {
    return {
      card: 'border-orange-300 bg-orange-50/80',
      bar: 'bg-orange-500',
      badge: 'bg-orange-100 text-orange-700'
    };
  }
  if (intensity >= 25) {
    return {
      card: 'border-amber-300 bg-amber-50/80',
      bar: 'bg-amber-500',
      badge: 'bg-amber-100 text-amber-800'
    };
  }
  return {
    card: 'border-[#C8D9D0] bg-[#EAF2ED]/70',
    bar: 'bg-[#355E4B]',
    badge: 'bg-[#DCE8DF] text-[#355E4B]'
  };
}

function getPointHeatColor(priority) {
  switch (priority) {
    case 'Critical':
      return '#DC2626';
    case 'High':
      return '#EA580C';
    case 'Low':
      return '#355E4B';
    case 'Medium':
    default:
      return '#D97706';
  }
}

export default function ComplaintHeatmap() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language.startsWith('hi');

  const [heatmapData, setHeatmapData] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHeatmap = async () => {
      try {
        setLoading(true);
        setError('');

        const token = localStorage.getItem('civiccare_token');
        if (!token) {
          throw new Error(
            isHindi ? 'कृपया एडमिन के रूप में लॉगिन करें।' : 'Please login as Administrator.'
          );
        }

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load complaint heatmap');
        }

        setHeatmapData(data);
      } catch (err) {
        setError(err.message || 'Unable to load complaint heatmap');
      } finally {
        setLoading(false);
      }
    };

    fetchHeatmap();
  }, [isHindi]);

  const points = useMemo(() => heatmapData?.points || [], [heatmapData]);
  const hotspots = useMemo(() => heatmapData?.locationHotspots || [], [heatmapData]);

  const categories = useMemo(() => {
    const set = new Set(points.map((p) => p.category).filter(Boolean));
    hotspots.forEach((h) => {
      if (h.topCategory) set.add(h.topCategory);
    });
    return ['All', ...Array.from(set)];
  }, [points, hotspots]);

  const filteredPoints = useMemo(
    () =>
      points.filter((p) => {
        const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
        const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
        return matchesStatus && matchesCategory;
      }),
    [points, statusFilter, categoryFilter]
  );

  // Normalize GPS points onto a 600x300 SVG canvas
  const plottedPoints = useMemo(() => {
    if (filteredPoints.length === 0) return [];

    const lats = filteredPoints.map((p) => p.lat);
    const lngs = filteredPoints.map((p) => p.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const latSpan = maxLat - minLat || 0.01;
    const lngSpan = maxLng - minLng || 0.01;

    return filteredPoints.map((p) => {
      const x = 60 + ((p.lng - minLng) / lngSpan) * 480;
      const y = 250 - ((p.lat - minLat) / latSpan) * 200;
      return { ...p, x, y };
    });
  }, [filteredPoints]);

  const summary = heatmapData?.summary || {
    totalComplaints: 0,
    gpsTaggedCount: 0,
    hotspotCount: 0,
    topHotspot: null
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
                <div className="rounded-2xl bg-[#F5DFDA] p-3 text-[#A34D3D]">
                  <Flame size={28} />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-[#513B32]">
                    {isHindi ? 'शिकायत हीटमैप' : 'Complaint Heatmap'}
                  </h1>
                  <p className="mt-1 text-sm text-[#806D62]">
                    {isHindi
                      ? 'अधिक शिकायत वाले क्षेत्रों और GPS हॉटस्पॉट्स का विश्लेषण करें।'
                      : 'Visualize high-density complaint zones and GPS-tagged hotspots.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-[#EADCCF] bg-white px-3 py-2">
                <Filter size={15} className="text-[#806D62]" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                  className="bg-transparent text-sm font-semibold text-[#513B32] outline-none"
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="rounded-xl border border-[#EADCCF] bg-white px-3.5 py-2 text-sm font-semibold text-[#513B32] outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading && (
            <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-12 text-center text-[#355E4B]">
              <LoaderCircle size={32} className="mx-auto mb-3 animate-spin" />
              {isHindi ? 'हीटमैप डेटा लोड हो रहा है...' : 'Loading complaint heatmap...'}
            </div>
          )}

          {!loading && error && (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && heatmapData && (
            <>
              {/* KPI Summary */}
              <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <p className="text-sm text-[#806D62]">Total Complaints</p>
                  <h2 className="mt-2 text-3xl font-bold text-[#513B32]">
                    {summary.totalComplaints}
                  </h2>
                </div>

                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <p className="text-sm text-[#806D62]">GPS-Tagged Complaints</p>
                  <h2 className="mt-2 text-3xl font-bold text-[#355E4B]">
                    {summary.gpsTaggedCount}
                  </h2>
                </div>

                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <p className="text-sm text-[#806D62]">Distinct Locations</p>
                  <h2 className="mt-2 text-3xl font-bold text-[#9A6B25]">
                    {summary.hotspotCount}
                  </h2>
                </div>

                <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
                  <p className="text-sm text-[#806D62]">Hottest Zone</p>
                  <h2 className="mt-2 truncate text-lg font-bold text-[#B34D45]">
                    {summary.topHotspot ? summary.topHotspot.location : 'N/A'}
                  </h2>
                  {summary.topHotspot && (
                    <p className="text-xs text-[#806D62]">
                      {summary.topHotspot.total} complaints
                    </p>
                  )}
                </div>
              </div>

              {/* GPS Coordinate Density Heatmap */}
              <section className="mb-8 rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Layers size={20} className="text-[#355E4B]" />
                    <h2 className="text-xl font-bold text-[#513B32]">
                      {isHindi ? 'GPS घनत्व मानचित्र' : 'GPS Coordinate Density Map'}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-red-700">
                      <span className="h-3 w-3 rounded-full bg-red-600" /> Critical
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-orange-700">
                      <span className="h-3 w-3 rounded-full bg-orange-600" /> High
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-800">
                      <span className="h-3 w-3 rounded-full bg-amber-600" /> Medium
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#355E4B]">
                      <span className="h-3 w-3 rounded-full bg-[#355E4B]" /> Low
                    </span>
                  </div>
                </div>

                {plottedPoints.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-[#EADCCF] bg-[#FFF8EE] p-3">
                      <svg
                        viewBox="0 0 600 300"
                        className="h-72 w-full"
                        role="img"
                        aria-label="GPS Complaint Density Heatmap"
                      >
                        <defs>
                          <pattern
                            id="heatGrid"
                            width="40"
                            height="40"
                            patternUnits="userSpaceOnUse"
                          >
                            <path
                              d="M 40 0 L 0 0 0 40"
                              fill="none"
                              stroke="#EADCCF"
                              strokeWidth="1"
                            />
                          </pattern>
                        </defs>
                        <rect width="600" height="300" fill="url(#heatGrid)" />

                        {plottedPoints.map((pt) => {
                          const color = getPointHeatColor(pt.priority);
                          const isSelected = selectedPoint?._id === pt._id;
                          return (
                            <g
                              key={pt._id}
                              className="cursor-pointer"
                              onClick={() => setSelectedPoint(pt)}
                            >
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={pt.priority === 'Critical' ? 28 : 22}
                                fill={color}
                                opacity="0.2"
                              />
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={isSelected ? 9 : 6.5}
                                fill={color}
                                stroke="#FFFFFF"
                                strokeWidth="2"
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    <div className="rounded-2xl border border-[#EADCCF] bg-[#FFF8EE] p-4 flex flex-col justify-between">
                      {selectedPoint ? (
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#355E4B]">
                              {selectedPoint.trackingId}
                            </span>
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${getPriorityBadgeStyle(selectedPoint.priority)}`}>
                              {selectedPoint.priority}
                            </span>
                          </div>
                          <h3 className="font-bold text-[#513B32]">
                            {selectedPoint.title}
                          </h3>
                          <p className="mt-2 text-xs text-[#806D62]">
                            Category: <strong>{selectedPoint.category}</strong>
                          </p>
                          <p className="mt-1 text-xs text-[#806D62]">
                            Status: <strong>{selectedPoint.status}</strong>
                          </p>
                          <p className="mt-1 text-xs text-[#806D62]">
                            Location: {selectedPoint.location}
                          </p>
                          <a
                            href={`https://www.google.com/maps?q=${selectedPoint.lat},${selectedPoint.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#355E4B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#294A3A]"
                          >
                            <MapPin size={14} />
                            Open in Google Maps
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      ) : (
                        <div className="my-auto text-center text-sm text-[#806D62]">
                          <AlertTriangle size={28} className="mx-auto mb-2 text-[#9A6B25]" />
                          Click any heat point on the map to inspect complaint details and coordinates.
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#EADCCF] bg-[#FFF8EE] p-8 text-center text-sm text-[#806D62]">
                    No GPS-tagged complaints match the selected filters yet. Use &ldquo;Use Live GPS Location&rdquo; when submitting complaints to populate the coordinate map.
                  </div>
                )}
              </section>

              {/* Location Hotspot Intensity Grid */}
              <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
                <h2 className="mb-2 text-xl font-bold text-[#513B32]">
                  {isHindi ? 'क्षेत्र के अनुसार हॉटस्पॉट तीव्रता' : 'Area Hotspot Intensity'}
                </h2>
                <p className="mb-5 text-sm text-[#806D62]">
                  Areas ranked by complaint volume and urgency concentration.
                </p>

                {hotspots.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {hotspots.map((spot) => {
                      const style = getHeatCardStyle(spot.intensity);
                      return (
                        <div
                          key={spot.location}
                          className={`rounded-2xl border p-4 ${style.card}`}
                        >
                          <div className="mb-2 flex items-start justify-between gap-2">
                            <h3 className="font-bold text-[#513B32] text-sm line-clamp-2">
                              {spot.location}
                            </h3>
                            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${style.badge}`}>
                              {spot.intensity}% Heat
                            </span>
                          </div>

                          <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-white/70">
                            <div
                              className={`h-full rounded-full ${style.bar}`}
                              style={{ width: `${spot.intensity}%` }}
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#513B32]">
                            <span>
                              Total: <strong>{spot.total}</strong> • Open:{' '}
                              <strong>{spot.pending + spot.inProgress}</strong> • Resolved:{' '}
                              <strong>{spot.resolved}</strong>
                            </span>
                            <span className="font-semibold text-[#806D62]">
                              Top: {spot.topCategory}
                            </span>
                          </div>

                          {spot.coordinates && (
                            <a
                              href={`https://www.google.com/maps?q=${spot.coordinates.lat},${spot.coordinates.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#355E4B] hover:underline"
                            >
                              <MapPin size={13} />
                              View Hotspot on Map
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-[#806D62]">No hotspot data available.</p>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
