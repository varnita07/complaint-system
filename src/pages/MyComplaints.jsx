import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import {
  Search,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  Eye,
  ArrowLeft,
  MapPin,
  CalendarDays
} from 'lucide-react';

import { API_URL as API_BASE } from '../config/api';

const API_URL = `${API_BASE}/complaints/my-complaints`;

function MyComplaints() {
  const { t, i18n } = useTranslation();

  const [complaints, setComplaints] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch logged-in user's complaints
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('civiccare_token');

        const currentUser = JSON.parse(
          localStorage.getItem('civiccare_currentUser') || 'null'
        );

        if (!token || !currentUser || currentUser.role !== 'user') {
          setError(t('pleaseLoginUser'));
          setLoading(false);
          return;
        }

        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || t('unableToFetchComplaints'));
        }

        setComplaints(data.complaints || []);

      } catch (err) {
        console.error('Fetch complaints error:', err);
        setError(err.message || t('somethingWentWrong'));
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  // Search and filter complaints
  const filteredComplaints = complaints.filter((complaint) => {
    const trackingId = complaint.trackingId || '';

    const matchesSearch =
      trackingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (complaint.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (complaint.department || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      selectedStatus === 'All' || complaint.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  // Translate complaint status
  const getStatusLabel = (status) => {
    if (status === 'Pending') return t('pending');
    if (status === 'In Progress') return t('inProgress');
    if (status === 'Resolved') return t('resolved');
    if (status === 'Rejected') return t('rejected');

    return status || t('pending');
  };

  const getStatusStyle = (status) => {
    if (status === 'Resolved') {
      return 'bg-green-100 text-green-700';
    }

    if (status === 'In Progress') {
      return 'bg-blue-100 text-blue-700';
    }

    if (status === 'Rejected') {
      return 'bg-red-100 text-red-700';
    }

    return 'bg-yellow-100 text-yellow-700';
  };

  // Format date according to selected language
  const formatDate = (date) => {
    if (!date) return t('dateNotAvailable');

    return new Date(date).toLocaleDateString(
      i18n.language === 'hi' ? 'hi-IN' : 'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }
    );
  };

  // Complaint statistics
  const stats = [
    {
      title: t('totalComplaints'),
      value: complaints.length,
      icon: <FileText size={22} />,
      color: 'bg-blue-100 text-blue-700'
    },
    {
      title: t('pending'),
      value: complaints.filter((c) => c.status === 'Pending').length,
      icon: <Clock size={22} />,
      color: 'bg-yellow-100 text-yellow-700'
    },
    {
      title: t('inProgress'),
      value: complaints.filter((c) => c.status === 'In Progress').length,
      icon: <AlertCircle size={22} />,
      color: 'bg-purple-100 text-purple-700'
    },
    {
      title: t('resolved'),
      value: complaints.filter((c) => c.status === 'Resolved').length,
      icon: <CheckCircle size={22} />,
      color: 'bg-green-100 text-green-700'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FFF3E6] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <Link
              to="/user-dashboard"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#355E4B] hover:underline"
            >
              <ArrowLeft size={17} />
              {t('backToDashboard')}
            </Link>

            <h1 className="text-3xl font-bold text-[#513B32] md:text-4xl">
              {t('myComplaints')} 📋
            </h1>

            <p className="mt-2 text-[#806D62]">
              {t('trackManageComplaints')}
            </p>
          </div>

          <Link
            to="/submit-complaint"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#355E4B] px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#294B3A]"
          >
            <Plus size={19} />
            {t('newComplaint')}
          </Link>
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-12 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#E5EEE8] border-t-[#355E4B]"></div>

            <p className="font-semibold text-[#513B32]">
              {t('loadingComplaints')}
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center">
            <AlertCircle size={40} className="mx-auto mb-3 text-red-500" />

            <h3 className="text-xl font-bold text-[#513B32]">
              {t('unableToLoadComplaints')}
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>
          </div>
        )}

        {!loading && !error && (
          <>

            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#806D62]">
                        {stat.title}
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-[#513B32]">
                        {stat.value}
                      </h2>
                    </div>

                    <div className={`rounded-2xl p-3 ${stat.color}`}>
                      {stat.icon}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Search and Filter */}
            <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm">

              <div className="relative flex-1">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B887C]"
                />

                <input
                  type="text"
                  placeholder={t('searchComplaintsPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-2xl border border-[#E6D8CB] bg-[#FFF9F2] py-3 pl-12 pr-4 text-[#513B32] outline-none transition focus:border-[#355E4B]"
                />
              </div>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="rounded-2xl border border-[#E6D8CB] bg-[#FFF9F2] px-5 py-3 text-[#513B32] outline-none focus:border-[#355E4B]"
              >
                <option value="All">{t('allStatus')}</option>
                <option value="Pending">{t('pending')}</option>
                <option value="In Progress">{t('inProgress')}</option>
                <option value="Resolved">{t('resolved')}</option>
                <option value="Rejected">{t('rejected')}</option>
              </select>

            </div>

            {/* Complaints Heading */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-[#513B32]">
                {t('yourSubmittedComplaints')}
              </h2>

              <span className="text-sm text-[#806D62]">
                {filteredComplaints.length} {t('complaintsFound')}
              </span>
            </div>

            {/* Complaints List */}
            {filteredComplaints.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {filteredComplaints.map((complaint, index) => (
                  <motion.div
                    key={complaint._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg md:p-6"
                  >

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="rounded-xl bg-[#E5EEE8] px-3 py-2 text-sm font-bold text-[#355E4B]">
                        {complaint.trackingId}
                      </span>

                      <span className={`rounded-full px-4 py-2 text-xs font-bold ${getStatusStyle(complaint.status)}`}>
                        {getStatusLabel(complaint.status)}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[#513B32]">
                      {complaint.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#806D62]">
                      {complaint.description}
                    </p>

                    <div className="my-5 space-y-3 border-t border-[#EFE4D9] pt-4 text-sm text-[#806D62]">

                      <div className="flex items-center gap-2">
                        <FileText size={17} className="text-[#355E4B]" />
                        <span>{complaint.department}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin size={17} className="text-[#355E4B]" />
                        <span>{complaint.location}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <CalendarDays size={17} className="text-[#355E4B]" />

                        <span>
                          {t('submittedOn')} {formatDate(complaint.createdAt)}
                        </span>
                      </div>

                    </div>

                    <div className="flex items-center justify-between border-t border-[#EFE4D9] pt-4">
                      <span className="text-xs font-medium text-[#9B887C]">
                        {complaint.category}
                      </span>

                      <Link
                        to={`/complaint-details/${complaint._id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#C8D9D0] px-4 py-2 text-sm font-bold text-[#355E4B] transition hover:bg-[#B5CFC1]"
                      >
                        <Eye size={16} />
                        {t('viewDetails')}
                      </Link>
                    </div>

                  </motion.div>
                ))}

              </div>
            ) : (

              /* Empty State */
              <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] px-5 py-16 text-center">
                <div className="mb-4 text-5xl">📋</div>

                <h3 className="text-xl font-bold text-[#513B32]">
                  {complaints.length === 0
                    ? t('noComplaintsSubmitted')
                    : t('noComplaintsFound')}
                </h3>

                <p className="mt-2 text-sm text-[#806D62]">
                  {complaints.length === 0
                    ? t('submitFirstComplaint')
                    : t('changeSearchFilter')}
                </p>

                {complaints.length === 0 && (
                  <Link
                    to="/submit-complaint"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-6 py-3 font-semibold text-white transition hover:bg-[#294B3A]"
                  >
                    <Plus size={18} />
                    {t('submitComplaint')}
                  </Link>
                )}

              </div>
            )}

            {/* Bottom Note */}
            <div className="mt-8 rounded-3xl border border-[#EADCCF] bg-[#F4B8A4]/30 p-5 text-center">
              <p className="font-semibold text-[#513B32]">
                💚 {t('yourVoiceThankYou')}
              </p>
            </div>

          </>
        )}

      </div>
    </div>
  );
}

export default MyComplaints;