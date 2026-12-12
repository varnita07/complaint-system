import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import Sidebar from '../components/Sidebar';

import {
  Search,
  ClipboardList,
  Clock3,
  CheckCircle2,
  LoaderCircle,
  ArrowLeft,
  ShieldCheck,
  Filter,
  UserRound,
  Building2,
  CalendarDays,
  Image as ImageIcon,
  MapPin,
  EyeOff,
  AlertTriangle,
  Star,
  RotateCcw,
  Upload
} from 'lucide-react';
import { getPriorityBadgeStyle } from '../utils/complaintHelpers';

function ManageComplaints() {
  const { t, i18n } = useTranslation();

  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [uploadingResolutionId, setUploadingResolutionId] = useState(null);

  const BACKEND_URL = 'http://localhost:5000';

  // Generate complete image URL
  const getImageUrl = (image) => {
    if (!image) return '';

    if (image.startsWith('http')) {
      return image;
    }

    return `${BACKEND_URL}${image.startsWith('/') ? '' : '/'}${image}`;
  };

  // Fetch all complaints from backend
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('civiccare_token');

      if (!token) {
        throw new Error(t('pleaseLoginAdministrator'));
      }

      const response = await fetch(
        `${BACKEND_URL}/api/complaints/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('unableToFetchAllComplaints'));
      }

      const complaintList =
        data.complaints ||
        data.data?.complaints ||
        [];

      setComplaints(
        Array.isArray(complaintList) ? complaintList : []
      );

    } catch (err) {
      setError(err.message || t('somethingWentWrong'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Update complaint status through backend
  const updateStatus = async (id, newStatus) => {
    const oldComplaint = complaints.find(
      (item) => item._id === id
    );

    if (!oldComplaint || oldComplaint.status === newStatus) {
      return;
    }

    try {
      setUpdatingId(id);
      setError('');

      const token = localStorage.getItem('civiccare_token');

      if (!token) {
        throw new Error(t('pleaseLoginAgainAdmin'));
      }

      const response = await fetch(
        `${BACKEND_URL}/api/complaints/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('unableToUpdateStatus'));
      }

      await fetchComplaints();

      alert(
        `${t('complaintStatusUpdated')} (${getTranslatedStatus(newStatus)})`
      );

    } catch (err) {
      setError(err.message || t('unableToUpdateStatus'));
    } finally {
      setUpdatingId(null);
    }
  };

  // Upload After / Resolution Image
  const handleResolutionUpload = async (id, file) => {
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Only JPG, PNG, and WEBP images are allowed.');
      return;
    }

    try {
      setUploadingResolutionId(id);
      setError('');

      const token = localStorage.getItem('civiccare_token');
      if (!token) {
        throw new Error(t('pleaseLoginAgainAdmin'));
      }

      const formData = new FormData();
      formData.append('resolutionImage', file);

      const response = await fetch(
        `${BACKEND_URL}/api/complaints/${id}/resolution-image`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to upload resolution image');
      }

      await fetchComplaints();
      alert('After-resolution image uploaded successfully!');
    } catch (err) {
      setError(err.message || 'Unable to upload resolution image');
    } finally {
      setUploadingResolutionId(null);
    }
  };

  // Translate complaint status for display
  const getTranslatedStatus = (status) => {
    const statusKeys = {
      Pending: 'pending',
      'In Progress': 'inProgress',
      Resolved: 'resolved',
      Rejected: 'rejected'
    };

    return statusKeys[status]
      ? t(statusKeys[status])
      : status || t('pending');
  };

  // Search and filter
  const filteredComplaints = complaints.filter((item) => {
    const searchText = search.toLowerCase();

    const citizenName =
      item.user?.name ||
      item.user?.fullName ||
      item.userName ||
      'Citizen';

    const matchesSearch =
      (item.trackingId || '').toLowerCase().includes(searchText) ||
      (item.title || '').toLowerCase().includes(searchText) ||
      citizenName.toLowerCase().includes(searchText) ||
      (item.department || '').toLowerCase().includes(searchText);

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Escalated'
        ? Boolean(item.isEscalated) && item.status !== 'Resolved'
        : item.status === filter);

    return matchesSearch && matchesFilter;
  });

  // Statistics
  const statistics = [
    {
      title: t('totalComplaints'),
      value: complaints.length,
      icon: ClipboardList,
      bg: 'bg-[#C8D9D0]',
      color: 'text-[#355E4B]'
    },
    {
      title: t('pending'),
      value: complaints.filter(c => c.status === 'Pending').length,
      icon: Clock3,
      bg: 'bg-[#F5D99B]',
      color: 'text-[#8A641E]'
    },
    {
      title: t('inProgress'),
      value: complaints.filter(c => c.status === 'In Progress').length,
      icon: LoaderCircle,
      bg: 'bg-[#B9C9D8]',
      color: 'text-[#405D78]'
    },
    {
      title: t('resolved'),
      value: complaints.filter(c => c.status === 'Resolved').length,
      icon: CheckCircle2,
      bg: 'bg-[#C8D9D0]',
      color: 'text-[#355E4B]'
    }
  ];

  // Status colors
  const getStatusStyle = (status) => {
    if (status === 'Pending') {
      return 'bg-[#F5D99B]/50 text-[#8A641E]';
    }

    if (status === 'In Progress') {
      return 'bg-[#B9C9D8]/50 text-[#405D78]';
    }

    if (status === 'Resolved') {
      return 'bg-[#C8D9D0]/70 text-[#355E4B]';
    }

    if (status === 'Rejected') {
      return 'bg-red-100 text-red-700';
    }

    return 'bg-gray-100 text-gray-600';
  };

  // Date format
  const formatDate = (date) => {
    if (!date) return t('dateUnavailable');

    return new Date(date).toLocaleDateString(
      i18n.language === 'hi' ? 'hi-IN' : 'en-IN'
    );
  };

  // Reusable complaint image preview
  const ComplaintImage = ({ image, mobile = false }) => {
    const imageUrl = getImageUrl(image);

    if (!imageUrl) {
      return (
        <div
          className={`flex items-center justify-center rounded-xl bg-[#F5EDE4] text-[#A28D80] ${
            mobile ? 'h-32 w-full' : 'h-14 w-14'
          }`}
        >
          <div className="text-center">
            <ImageIcon
              size={mobile ? 25 : 20}
              className="mx-auto"
            />

            {mobile && (
              <span className="mt-1 block text-xs">
                {t('noImageUploaded')}
              </span>
            )}
          </div>
        </div>
      );
    }

    return (
      <a
        href={imageUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={t('clickViewFullImage')}
        className="block"
      >
        <img
          src={imageUrl}
          alt={t('complaintImageEvidence')}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className={`rounded-xl border border-[#E8DCC8] object-cover transition hover:opacity-80 ${
            mobile ? 'h-48 w-full' : 'h-14 w-14'
          }`}
        />
      </a>
    );
  };

  // Reusable status dropdown
  const StatusDropdown = ({ item }) => (
    <select
      value={item.status || 'Pending'}
      disabled={updatingId === item._id}
      onChange={(e) => updateStatus(item._id, e.target.value)}
      className="w-full rounded-xl border border-[#E8DCC8] bg-[#FFF3E6] p-3 text-sm text-[#513B32] outline-none focus:ring-2 focus:ring-[#C8D9D0] disabled:opacity-50"
    >
      <option value="Pending">{t('pending')}</option>
      <option value="In Progress">{t('inProgress')}</option>
      <option value="Resolved">{t('resolved')}</option>
      <option value="Rejected">{t('rejected')}</option>
    </select>
  );

  return (
    <div className="min-h-screen bg-[#FFF3E6] md:flex">

      <Sidebar />

      <main className="min-w-0 flex-1 p-5 sm:p-7 lg:p-10">

        <div className="mx-auto max-w-7xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >

          <div>

            <div className="mb-2 flex items-center gap-2 text-[#355E4B]">
              <ShieldCheck size={19} />

              <span className="text-sm font-semibold">
                {t('civicCareAdminPanel')}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-[#513B32] sm:text-4xl">
              {t('manageComplaintsPageTitle')}
            </h1>

            <p className="mt-2 text-[#8B776C]">
              {t('reviewManageComplaints')}
            </p>

          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-[#C8D9D0] p-4">

            <div className="rounded-xl bg-[#FFFDF9] p-3">
              <ClipboardList size={25} className="text-[#355E4B]" />
            </div>

            <div>
              <p className="text-xs text-[#456858]">
                {t('adminWorkspace')}
              </p>

              <p className="font-bold text-[#355E4B]">
                {t('complaintControl')}
              </p>
            </div>

          </div>

        </motion.div>

        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 flex items-center justify-between overflow-hidden rounded-3xl bg-[#C8D9D0] p-6 sm:p-8"
        >

          <div className="max-w-xl">

            <h2 className="text-2xl font-bold text-[#355E4B]">
              {t('complaintManagementCenter')} 👋
            </h2>

            <p className="mt-3 leading-relaxed text-[#456858]">
              {t('complaintManagementDescription')}
            </p>

          </div>

          <div className="hidden text-7xl sm:block">
            👨🏻‍💼
          </div>

        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="mb-8 rounded-2xl bg-[#FFFDF9] p-8 text-center text-[#355E4B] shadow-sm">

            <LoaderCircle
              className="mx-auto mb-3 animate-spin"
              size={30}
            />

            {t('loadingComplaintsAdmin')}

          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-8 rounded-2xl bg-red-50 p-5 text-center text-red-700">

            <p className="font-bold">
              {error}
            </p>

            <button
              onClick={fetchComplaints}
              className="mt-3 rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold"
            >
              {t('tryAgain')}
            </button>

          </div>
        )}

        {!loading && !error && (
          <>

            {/* Statistics */}
            <section className="mb-9">

              <h2 className="mb-5 text-xl font-bold text-[#513B32]">
                {t('complaintOverview')}
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                {statistics.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -5 }}
                      className="rounded-2xl border border-[#E8DCC8] bg-[#FFFDF9] p-5 shadow-sm"
                    >

                      <div className="flex items-center justify-between">

                        <div>

                          <p className="text-sm text-[#8B776C]">
                            {item.title}
                          </p>

                          <h3 className={`mt-3 text-3xl font-bold ${item.color}`}>
                            {item.value}
                          </h3>

                        </div>

                        <div className={`${item.bg} ${item.color} rounded-2xl p-4`}>
                          <Icon size={25} />
                        </div>

                      </div>

                    </motion.div>
                  );
                })}

              </div>

            </section>

            {/* Complaints Table */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="overflow-hidden rounded-3xl border border-[#E8DCC8] bg-[#FFFDF9] shadow-sm"
            >

              <div className="border-b border-[#E8DCC8] p-6">

                <h2 className="text-xl font-bold text-[#513B32]">
                  {t('allComplaintsTitle')}
                </h2>

                <p className="mt-1 text-sm text-[#8B776C]">
                  {t('searchViewUpdateComplaints')}
                </p>

              </div>

              {/* Search and Filter */}
              <div className="flex flex-col gap-4 p-6 md:flex-row">

                <div className="relative flex-1">

                  <Search
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A28D80]"
                  />

                  <input
                    type="text"
                    placeholder={t('searchComplaintsAdmin')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-[#E8DCC8] bg-[#FFF3E6] py-3 pl-12 pr-4 text-[#513B32] outline-none focus:ring-2 focus:ring-[#C8D9D0]"
                  />

                </div>

                <div className="relative md:w-64">

                  <Filter
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B776C]"
                  />

                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-[#E8DCC8] bg-[#FFF3E6] py-3 pl-11 pr-4 text-[#513B32] outline-none focus:ring-2 focus:ring-[#C8D9D0]"
                  >
                    <option value="All">{t('allComplaintsFilter')}</option>
                    <option value="Escalated">Escalated Alerts</option>
                    <option value="Pending">{t('pending')}</option>
                    <option value="In Progress">{t('inProgress')}</option>
                    <option value="Resolved">{t('resolved')}</option>
                    <option value="Rejected">{t('rejected')}</option>
                  </select>

                </div>

              </div>

              {/* Mobile Cards */}
              <div className="space-y-4 px-6 pb-6 md:hidden">

                {filteredComplaints.map((item) => (

                  <div
                    key={item._id}
                    className="rounded-2xl border border-[#E8DCC8] p-4"
                  >

                    <div className="mb-3 flex items-center justify-between gap-2">

                      <span className="text-sm font-bold text-[#355E4B]">
                        {item.trackingId}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.priority && (
                          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${getPriorityBadgeStyle(item.priority)}`}>
                            {item.priority}
                          </span>
                        )}

                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(item.status)}`}>
                          {getTranslatedStatus(item.status)}
                        </span>
                      </div>

                    </div>

                    <h3 className="font-bold text-[#513B32]">
                      {item.title}
                    </h3>

                    <div className="mt-4 space-y-3">

                      <p className="mb-1 text-xs font-semibold text-[#715D52]">
                        Before &amp; After Images
                      </p>

                      <ComplaintImage image={item.image} mobile />

                      {item.resolutionImage && (
                        <div>
                          <span className="mb-1 inline-block rounded-full bg-[#355E4B] px-2.5 py-0.5 text-[11px] font-bold text-white">
                            After (Resolved)
                          </span>
                          <ComplaintImage image={item.resolutionImage} mobile />
                        </div>
                      )}

                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#DCE8DF] px-3 py-1.5 text-xs font-semibold text-[#355E4B] hover:bg-[#C8D9CD]">
                        <Upload size={13} />
                        {uploadingResolutionId === item._id
                          ? 'Uploading...'
                          : item.resolutionImage
                            ? 'Replace After Photo'
                            : 'Upload After Photo'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingResolutionId === item._id}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (f) handleResolutionUpload(item._id, f);
                          }}
                          className="hidden"
                        />
                      </label>

                    </div>

                    <div className="mt-4 space-y-2 text-sm text-[#8B776C]">

                      <p className="flex items-center gap-2">
                        {item.isAnonymous ? (
                          <EyeOff size={15} className="text-[#355E4B]" />
                        ) : (
                          <UserRound size={15} />
                        )}

                        {item.isAnonymous
                          ? 'Anonymous Citizen'
                          : item.user?.name ||
                            item.user?.fullName ||
                            t('citizen')}
                      </p>

                      {item.coordinates?.lat != null && item.coordinates?.lng != null && (
                        <a
                          href={`https://www.google.com/maps?q=${item.coordinates.lat},${item.coordinates.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#355E4B] underline"
                        >
                          <MapPin size={14} />
                          View GPS Location
                        </a>
                      )}

                      <p className="flex items-center gap-2">
                        <Building2 size={15} />

                        {item.department || t('notAssigned')}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays size={15} />

                        {formatDate(item.createdAt)}
                      </p>

                    </div>

                    <div className="mt-4">

                      <label className="mb-2 block text-xs font-semibold text-[#715D52]">
                        {t('updateComplaintStatus')}
                      </label>

                      <StatusDropdown item={item} />

                    </div>

                  </div>

                ))}

              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto px-6 pb-6 md:block">

                <table className="w-full min-w-[950px] text-left">

                  <thead>
                    <tr className="border-b border-[#E8DCC8] text-sm text-[#8B776C]">

                      <th className="p-4">{t('complaintId')}</th>
                      <th className="p-4">{t('complaintImage')}</th>
                      <th className="p-4">{t('title')}</th>
                      <th className="p-4">Priority</th>
                      <th className="p-4">{t('user')}</th>
                      <th className="p-4">{t('department')}</th>
                      <th className="p-4">{t('date')}</th>
                      <th className="p-4">{t('status')}</th>
                      <th className="p-4">{t('update')}</th>

                    </tr>
                  </thead>

                  <tbody>

                    {filteredComplaints.map((item) => (

                      <tr
                        key={item._id}
                        className="border-b border-[#F0E8DE] transition hover:bg-[#FFF3E6]/60"
                      >

                        <td className="p-4 font-bold text-[#355E4B]">
                          {item.trackingId}
                        </td>

                        <td className="p-4">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1.5">
                              <ComplaintImage image={item.image} />
                              {item.resolutionImage && (
                                <ComplaintImage image={item.resolutionImage} />
                              )}
                            </div>
                            <label className="inline-flex w-fit cursor-pointer items-center gap-1 rounded-md bg-[#DCE8DF] px-2 py-1 text-[11px] font-semibold text-[#355E4B] hover:bg-[#C8D9CD]">
                              <Upload size={11} />
                              {uploadingResolutionId === item._id
                                ? 'Uploading...'
                                : item.resolutionImage
                                  ? 'Update After'
                                  : 'Add After'}
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                disabled={uploadingResolutionId === item._id}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  if (f) handleResolutionUpload(item._id, f);
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </td>

                        <td className="p-4 font-medium text-[#513B32]">
                          <div>{item.title}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {item.isEscalated && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">
                                <AlertTriangle size={11} />
                                Escalated
                              </span>
                            )}
                            {item.reopenCount > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                                <RotateCcw size={11} />
                                Reopened ({item.reopenCount})
                              </span>
                            )}
                            {item.rating && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-0.5 text-[11px] font-bold text-yellow-800">
                                <Star size={11} className="fill-amber-400 text-amber-500" />
                                {item.rating}/5
                              </span>
                            )}
                          </div>
                          {item.coordinates?.lat != null && item.coordinates?.lng != null && (
                            <a
                              href={`https://www.google.com/maps?q=${item.coordinates.lat},${item.coordinates.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#355E4B] hover:underline"
                            >
                              <MapPin size={12} />
                              GPS Map
                            </a>
                          )}
                        </td>

                        <td className="p-4">
                          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${getPriorityBadgeStyle(item.priority || 'Medium')}`}>
                            {item.priority || 'Medium'}
                          </span>
                        </td>

                        <td className="p-4 text-sm text-[#715D52]">
                          {item.isAnonymous ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE8DF] px-2.5 py-1 text-xs font-semibold text-[#355E4B]">
                              <EyeOff size={13} />
                              Anonymous
                            </span>
                          ) : (
                            item.user?.name ||
                            item.user?.fullName ||
                            t('citizen')
                          )}
                        </td>

                        <td className="p-4 text-sm text-[#715D52]">
                          {item.department || t('notAssigned')}
                        </td>

                        <td className="p-4 text-sm text-[#8B776C]">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="p-4">

                          <span className={`inline-block rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(item.status)}`}>
                            {getTranslatedStatus(item.status)}
                          </span>

                        </td>

                        <td className="w-44 p-4">
                          <StatusDropdown item={item} />
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              {/* No Results */}
              {filteredComplaints.length === 0 && (

                <div className="px-6 py-12 text-center">

                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F4B8A4]/30">
                    <Search size={28} className="text-[#513B32]" />
                  </div>

                  <h3 className="font-bold text-[#513B32]">
                    {complaints.length === 0
                      ? t('noComplaintsReceivedAdmin')
                      : t('noComplaintsFoundAdmin')}
                  </h3>

                  <p className="mt-2 text-sm text-[#8B776C]">
                    {complaints.length === 0
                      ? t('newComplaintsAppear')
                      : t('changeSearchFilter')}
                  </p>

                </div>

              )}

            </motion.section>

          </>
        )}

        {/* Back Button */}
        <div className="mt-8">

          <Link
            to="/admin-dashboard"
            className="inline-flex items-center gap-2 font-semibold text-[#355E4B] transition hover:text-[#513B32]"
          >
            <ArrowLeft size={18} />
            {t('backToAdminDashboard')}
          </Link>

        </div>

        <div className="mt-8 text-center text-sm text-[#A28D80]">
          CivicCare Admin Panel • {t('managingBetterCommunity')} 💚
        </div>

      </div>

      </main>

    </div>
  );
}

export default ManageComplaints;