import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  Database,
  Search,
  ArrowLeft,
  LoaderCircle,
  History,
  MapPin,
  Star,
  Repeat
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { getPriorityBadgeStyle } from '../utils/complaintHelpers';

import { API_URL as API_BASE } from '../config/api';

const API_URL = `${API_BASE}/ai/civic-memory`;

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('civiccare_currentUser') || '{}') || {};
  } catch {
    return {};
  }
}

export default function AICivicMemory() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const currentUser = getSavedUser();

  const isAdmin = currentUser.role === 'admin';
  const dashboardPath = isAdmin ? '/admin-dashboard' : '/user-dashboard';

  const fetchMemory = async (searchText = '') => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('civiccare_token');
      if (!token) throw new Error('Please login to access AI Civic Memory.');

      const url = searchText.trim()
        ? `${API_URL}?q=${encodeURIComponent(searchText.trim())}`
        : API_URL;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Unable to query AI Civic Memory');
      }
      setData(result);
    } catch (err) {
      setError(err.message || 'Unable to query AI Civic Memory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadInitialMemory = async () => {
      try {
        const token = localStorage.getItem('civiccare_token');
        if (!token) throw new Error('Please login to access AI Civic Memory.');

        const response = await fetch(API_URL, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || 'Unable to query AI Civic Memory');
        }
        if (active) setData(result);
      } catch (err) {
        if (active) setError(err.message || 'Unable to query AI Civic Memory');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadInitialMemory();

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMemory(query);
  };

  const content = (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <Link
          to={dashboardPath}
          className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#355E4B] hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[#DCE8DF] p-3 text-[#355E4B]">
            <Database size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-[#513B32]">
              AI Civic Memory
            </h1>
            <p className="mt-1 text-sm text-[#806D62]">
              Institutional memory of recurring area issues, past resolutions, and historical civic patterns.
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-8 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B776C]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search civic history (e.g., water leak Sector 4, pothole, drainage)..."
            className="w-full rounded-xl border border-[#EADCCF] bg-[#FFFDF9] py-3 pl-11 pr-4 text-sm text-[#513B32] outline-none focus:border-[#355E4B]"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[#355E4B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#294A3A]"
        >
          Search Memory
        </button>
      </form>

      {loading && (
        <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-12 text-center text-[#355E4B]">
          <LoaderCircle size={32} className="mx-auto mb-3 animate-spin" />
          Querying AI Civic Memory...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && data && (
        <>
          {/* Summary */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
              <p className="text-sm text-[#806D62]">Indexed Civic Cases</p>
              <h2 className="mt-2 text-3xl font-bold text-[#513B32]">
                {data.memorySummary?.totalHistoricalCases || 0}
              </h2>
            </div>

            <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
              <p className="text-sm text-[#806D62]">Resolved Precedents</p>
              <h2 className="mt-2 text-3xl font-bold text-[#355E4B]">
                {data.memorySummary?.resolvedCases || 0}
              </h2>
            </div>

            <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">
              <p className="text-sm text-[#806D62]">Recurring Issue Patterns</p>
              <h2 className="mt-2 text-3xl font-bold text-[#A34D3D]">
                {data.memorySummary?.recurringHotspotPatterns || 0}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recurring Patterns */}
            <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Repeat size={20} className="text-[#A34D3D]" />
                <h2 className="text-lg font-bold text-[#513B32]">
                  Recurring Area &amp; Category Patterns
                </h2>
              </div>

              {data.recurringPatterns?.length > 0 ? (
                <div className="space-y-3">
                  {data.recurringPatterns.map((pat) => (
                    <div
                      key={`${pat.location}-${pat.category}`}
                      className="rounded-2xl border border-[#EFE4D9] bg-[#FFF8EE] p-4 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#513B32] text-sm flex items-center gap-1.5">
                          <MapPin size={14} className="text-[#355E4B]" />
                          {pat.location}
                        </span>
                        <span className="rounded-full bg-[#F5DFDA] px-2.5 py-1 font-bold text-[#A34D3D]">
                          {pat.occurrences}x recurring
                        </span>
                      </div>
                      <p className="mt-1.5 text-[#806D62]">
                        Category: <strong>{pat.category}</strong> • Resolved: {pat.resolvedCount}/{pat.occurrences}
                        {pat.avgResolutionHours !== null
                          ? ` • Avg resolution: ${pat.avgResolutionHours}h`
                          : ''}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#806D62]">
                  No recurring multi-report patterns detected yet.
                </p>
              )}
            </section>

            {/* Historical Precedents / Search Results */}
            <section className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <History size={20} className="text-[#355E4B]" />
                <h2 className="text-lg font-bold text-[#513B32]">
                  {query.trim() ? 'Matching Civic Memory Cases' : 'Recent Resolved Precedents'}
                </h2>
              </div>

              {data.searchResults?.length > 0 ? (
                <div className="space-y-3">
                  {data.searchResults.map((item) => (
                    <div
                      key={item._id}
                      className="rounded-2xl border border-[#EFE4D9] bg-[#FFF8EE] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-[#355E4B]">{item.trackingId}</span>
                        <div className="flex items-center gap-1.5">
                          <span className={`rounded-full px-2.5 py-0.5 font-bold ${getPriorityBadgeStyle(item.priority)}`}>
                            {item.priority}
                          </span>
                          {item.rating && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-0.5 font-bold text-yellow-800">
                              <Star size={11} className="fill-amber-400 text-amber-500" />
                              {item.rating}/5
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="font-bold text-[#513B32] text-sm">{item.title}</p>
                      <p className="mt-1 text-[#806D62]">
                        {item.category} • {item.department || 'General Department'} • {item.location}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#806D62]">
                  No matching historical cases found.
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-[#FFF3E6] md:flex">
        <Sidebar />
        <main className="min-w-0 flex-1 p-5 sm:p-7 lg:p-10">{content}</main>
      </div>
    );
  }

  return <div className="min-h-screen bg-[#FFF3E6] px-4 py-8 md:px-8">{content}</div>;
}
