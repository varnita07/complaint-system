import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { API_URL } from '../config/api';

import {
  Search,
  FileText,
  Clock,
  CheckCircle,
  MapPin,
  Calendar,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';

function TrackComplaint() {
  const { t, i18n } = useTranslation();

  const [complaintId, setComplaintId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();

    setLoading(true);
    setComplaint(null);
    setError('');
    setSearched(false);

    try {
      const token = localStorage.getItem('civiccare_token');

      if (!token) {
        throw new Error(t('pleaseLoginTrack'));
      }

      const response = await fetch(
        `${API_URL}/complaints/track/${encodeURIComponent(complaintId.trim())}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('unableToFindComplaint'));
      }

      setComplaint(data.complaint || data.data?.complaint || null);
      setSearched(true);

    } catch (err) {
      setError(err.message || t('somethingWentWrong'));
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  // Complaint progress steps
  const steps = [
    t('complaintRegistered'),
    t('assignedToDepartment'),
    t('inProgressStep'),
    t('resolvedStep')
  ];

  // Backend status values remain unchanged
  const statusIndex = {
    Pending: 0,
    'In Progress': 2,
    Resolved: 3,
    Rejected: 0
  };

  const currentStatusIndex = complaint
    ? statusIndex[complaint.status] ?? 0
    : 0;

  // Translate status for display
  const getTranslatedStatus = (status) => {
    const statusKeys = {
      Pending: 'pending',
      'In Progress': 'inProgress',
      Resolved: 'resolved',
      Rejected: 'rejected'
    };

    return statusKeys[status]
      ? t(statusKeys[status])
      : status;
  };

  // Localized date
  const formatDate = (date) => {
    if (!date) return t('dateUnavailable');

    return new Date(date).toLocaleDateString(
      i18n.language === 'hi' ? 'hi-IN' : 'en-IN'
    );
  };

  return (
    <div className="min-h-screen bg-[#FFF3E6] px-4 py-12">

      <div className="mx-auto max-w-4xl">

        {/* Back Button */}
        <Link
          to="/user-dashboard"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-[#355E4B]"
        >
          <ArrowLeft size={20} />
          {t('backToDashboardTrack')}
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[30px] bg-[#FFFDF9] p-7 shadow-xl md:p-12"
        >

          {/* Header */}
          <div className="text-center">

            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#C8D9D0] text-[#355E4B]">
              <ShieldCheck size={42} />
            </div>

            <h1 className="text-3xl font-extrabold text-[#355E4B] md:text-4xl">
              {t('trackYourComplaint')}
            </h1>

            <p className="mt-3 text-[#927F73]">
              {t('trackComplaintDescription')}
            </p>

          </div>

          {/* Search Form */}
          <form
            onSubmit={handleSearch}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >

            <input
              type="text"
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              placeholder={t('enterComplaintIdPlaceholder')}
              required
              className="min-w-0 flex-1 rounded-2xl border border-[#E9E3D9] bg-[#FFF3E6]/60 px-5 py-4 outline-none focus:border-[#355E4B]"
            />

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#355E4B] px-7 py-4 font-bold text-white transition hover:bg-[#294938] disabled:cursor-not-allowed disabled:opacity-60"
            >

              <Search size={20} />

              {loading
                ? t('searchingComplaint')
                : t('trackNowButton')}

            </button>

          </form>

          {/* Error */}
          {searched && error && (

            <div className="mt-8 rounded-2xl bg-[#F4B8A4]/30 p-6 text-center text-[#513B32]">

              <p className="font-bold">
                {t('complaintNotFoundTitle')}
              </p>

              <p className="mt-2 text-sm">
                {error}
              </p>

            </div>

          )}

          {/* Complaint Not Found */}
          {searched && !error && !complaint && (

            <div className="mt-8 rounded-2xl bg-[#F4B8A4]/30 p-6 text-center text-[#513B32]">

              <p className="font-bold">
                {t('complaintNotFoundTitle')}
              </p>

              <p className="mt-2 text-sm">
                {t('checkComplaintId')}
              </p>

            </div>

          )}

          {/* Complaint Details */}
          {complaint && (

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10"
            >

              {/* Complaint Information */}
              <div className="rounded-2xl bg-[#C8D9D0]/40 p-6">

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div>

                    <p className="text-sm text-[#78665D]">
                      {t('complaintIdLabel')}
                    </p>

                    <h2 className="text-2xl font-extrabold text-[#355E4B]">
                      {complaint.trackingId}
                    </h2>

                  </div>

                  <span className="rounded-full bg-white px-5 py-2 text-sm font-bold text-[#355E4B]">
                    {getTranslatedStatus(complaint.status)}
                  </span>

                </div>

                <h3 className="mt-6 text-xl font-bold text-[#513B32]">
                  {complaint.title}
                </h3>

                <div className="mt-5 space-y-3 text-sm text-[#78665D]">

                  <p className="flex items-center gap-2">
                    <FileText size={18} />
                    {complaint.department || t('departmentNotAssigned')}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={18} />
                    {complaint.location || t('locationNotAvailable')}
                  </p>

                  <p className="flex items-center gap-2">
                    <Calendar size={18} />
                    {formatDate(complaint.createdAt)}
                  </p>

                </div>

              </div>

              {/* Complaint Progress */}
              <h3 className="mb-7 mt-10 text-2xl font-extrabold text-[#355E4B]">
                {t('complaintProgress')}
              </h3>

              <div className="space-y-7">

                {steps.map((step, index) => {

                  const completed = index <= currentStatusIndex;

                  return (

                    <div key={step} className="flex items-start gap-4">

                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                          completed
                            ? 'bg-[#355E4B] text-white'
                            : 'bg-[#E9E3D9] text-[#927F73]'
                        }`}
                      >

                        {completed
                          ? <CheckCircle size={22} />
                          : <Clock size={22} />
                        }

                      </div>

                      <div>

                        <h4
                          className={`font-bold ${
                            completed
                              ? 'text-[#355E4B]'
                              : 'text-[#927F73]'
                          }`}
                        >
                          {step}
                        </h4>

                        <p className="mt-1 text-sm text-[#927F73]">
                          {completed
                            ? t('completedStep')
                            : t('waitingForUpdate')}
                        </p>

                      </div>

                    </div>

                  );

                })}

              </div>

              {/* Rejected Status */}
              {complaint.status === 'Rejected' && (

                <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
                  {t('complaintRejectedMessage')}
                </div>

              )}

              {/* Full Details Button */}
              <div className="mt-8 text-center">

                <Link
                  to={`/complaint-details/${complaint._id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-6 py-3 font-bold text-white transition hover:bg-[#294938]"
                >
                  {t('viewFullComplaintDetails')}
                </Link>

              </div>

            </motion.div>

          )}

          {/* Tip */}
          <div className="mt-10 rounded-2xl bg-[#F5D99B]/40 p-5 text-sm text-[#78665D]">
            💡 {t('trackComplaintTip')}
          </div>

        </motion.div>

      </div>

    </div>
  );
}

export default TrackComplaint;