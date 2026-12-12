import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import {
  ArrowLeft,
  FileText,
  Calendar,
  MapPin,
  Building2,
  Clock,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
  Image as ImageIcon,
  EyeOff,
  ExternalLink,
  Star,
  RotateCcw,
  AlertTriangle,
  LoaderCircle,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { getPriorityBadgeStyle } from '../utils/complaintHelpers';

const API_URL = 'http://localhost:5000/api';
const BACKEND_URL = 'http://localhost:5000';

function ComplaintDetails() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);
  const [afterImageError, setAfterImageError] = useState(false);

  // Rating & Feedback state
  const [ratingValue, setRatingValue] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState('');
  const [feedbackError, setFeedbackError] = useState('');

  // Reopen Complaint state
  const [showReopenForm, setShowReopenForm] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [reopening, setReopening] = useState(false);
  const [reopenError, setReopenError] = useState('');
  const [reopenSuccess, setReopenSuccess] = useState('');

  // AI Resolution Truth Checker state
  const [truthResult, setTruthResult] = useState(null);
  const [checkingTruth, setCheckingTruth] = useState(false);
  const [truthError, setTruthError] = useState('');

  useEffect(() => {
    const fetchComplaintDetails = async () => {
      try {
        setLoading(true);
        setError('');

        const token = localStorage.getItem('civiccare_token');

        if (!token) {
          setError(t('cdPleaseLogin'));
          return;
        }

        const response = await fetch(
          `${API_URL}/complaints/${id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || t('cdUnableToFetch')
          );
        }

        setComplaint(data.complaint);
        setImageError(false);
        setAfterImageError(false);
        if (data.complaint?.rating) {
          setRatingValue(data.complaint.rating);
          setFeedbackText(data.complaint.feedback || '');
        }

      } catch (err) {
        setError(err.message || t('somethingWentWrong'));
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchComplaintDetails();
    }
  }, [id]);

  // Localized date
  const formatDate = (date, options) => {
    if (!date) return t('cdNotAvailable');

    return new Date(date).toLocaleDateString(
      i18n.language === 'hi' ? 'hi-IN' : 'en-IN',
      options
    );
  };

  // Translated complaint status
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF3E6] flex items-center justify-center">

        <div className="text-center">

          <div className="w-12 h-12 border-4 border-[#C8D9D0] border-t-[#355E4B] rounded-full animate-spin mx-auto mb-4"></div>

          <p className="text-[#513B32] font-semibold">
            {t('cdLoading')}
          </p>

        </div>

      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen bg-[#FFF3E6] flex items-center justify-center p-5">

        <div className="bg-[#FFFDF9] rounded-3xl p-8 text-center shadow-sm max-w-md w-full">

          <div className="text-5xl mb-4">🔍</div>

          <h2 className="text-2xl font-bold text-[#513B32]">
            {t('cdNotFound')}
          </h2>

          <p className="text-[#8B776C] mt-2">
            {error || t('cdNotFoundDescription')}
          </p>

          <Link
            to="/my-complaints"
            className="inline-flex items-center gap-2 mt-6 bg-[#355E4B] text-white px-5 py-3 rounded-xl"
          >
            <ArrowLeft size={18} />
            {t('cdBackButton')}
          </Link>

        </div>

      </div>
    );
  }

  // Complaint progress steps
  const statusSteps = [
    t('cdComplaintRegistered'),
    t('cdAssignedDepartment'),
    t('cdInProgress'),
    t('cdResolved')
  ];

  const isAssigned =
    complaint.department &&
    complaint.department !== 'General Department';

  const statusIndex = {
    Pending: isAssigned ? 1 : 0,
    'In Progress': 2,
    Resolved: 3,
    Rejected: isAssigned ? 1 : 0
  };

  const currentStatusIndex =
    statusIndex[complaint.status] ?? 0;

  const formattedDate = formatDate(
    complaint.createdAt,
    {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }
  );

  const imageUrl = complaint.image
    ? complaint.image.startsWith('http')
      ? complaint.image
      : `${BACKEND_URL}${complaint.image.startsWith('/') ? '' : '/'}${complaint.image}`
    : '';

  const resolutionImageUrl = complaint.resolutionImage
    ? complaint.resolutionImage.startsWith('http')
      ? complaint.resolutionImage
      : `${BACKEND_URL}${complaint.resolutionImage.startsWith('/') ? '' : '/'}${complaint.resolutionImage}`
    : '';

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setFeedbackError('');
    setFeedbackSuccess('');

    if (ratingValue < 1 || ratingValue > 5) {
      setFeedbackError('Please select a star rating between 1 and 5.');
      return;
    }

    const token = localStorage.getItem('civiccare_token');
    if (!token) return;

    try {
      setSubmittingFeedback(true);
      const response = await fetch(`${API_URL}/complaints/${id}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          rating: ratingValue,
          feedback: feedbackText.trim()
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit feedback');
      }

      setComplaint(data.complaint);
      setFeedbackSuccess('Thank you! Your rating and feedback have been saved.');
    } catch (err) {
      setFeedbackError(err.message || 'Unable to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleRunTruthCheck = async () => {
    const token = localStorage.getItem('civiccare_token');
    if (!token) return;

    try {
      setCheckingTruth(true);
      setTruthError('');
      const response = await fetch(`${API_URL}/ai/truth-checker/${id}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to run AI Truth Check');
      }

      setTruthResult(data.truthCheck);
    } catch (err) {
      setTruthError(err.message || 'Unable to run AI Truth Check');
    } finally {
      setCheckingTruth(false);
    }
  };

  const handleReopenComplaint = async (e) => {
    e.preventDefault();
    setReopenError('');
    setReopenSuccess('');

    if (reopenReason.trim().length < 5) {
      setReopenError('Please enter a reason of at least 5 characters.');
      return;
    }

    const token = localStorage.getItem('civiccare_token');
    if (!token) return;

    try {
      setReopening(true);
      const response = await fetch(`${API_URL}/complaints/${id}/reopen`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          reason: reopenReason.trim()
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to reopen complaint');
      }

      setComplaint(data.complaint);
      setShowReopenForm(false);
      setReopenReason('');
      setReopenSuccess('Complaint reopened and escalated to administrators.');
    } catch (err) {
      setReopenError(err.message || 'Unable to reopen complaint');
    } finally {
      setReopening(false);
    }
  };

  // Complaint information cards
  const information = [
    {
      icon: FileText,
      title: t('cdCategory'),
      value: complaint.category || t('cdNotAvailable'),
      bg: 'bg-[#F4B8A4]/40'
    },
    {
      icon: Building2,
      title: t('cdDepartment'),
      value: complaint.department || t('cdNotAssigned'),
      bg: 'bg-[#C8D9D0]'
    },
    {
      icon: Calendar,
      title: t('cdSubmissionDate'),
      value: formattedDate,
      bg: 'bg-[#F5D99B]/60'
    },
    {
      icon: MapPin,
      title: t('cdLocation'),
      value: complaint.location || t('cdNotAvailable'),
      bg: 'bg-[#B9C9D8]/60'
    },
    {
      icon: Clock,
      title: t('cdLastUpdated'),
      value: formatDate(complaint.updatedAt),
      bg: 'bg-[#C8D9D0]'
    },
    {
      icon: ShieldCheck,
      title: t('cdTrackingId'),
      value: complaint.trackingId || t('cdNotAvailable'),
      bg: 'bg-[#F4B8A4]/40'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FFF3E6] p-5 sm:p-8">

      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >

          <Link
            to="/my-complaints"
            className="inline-flex items-center gap-2 text-[#355E4B] font-semibold mb-6 hover:underline"
          >
            <ArrowLeft size={19} />
            {t('cdBackToMyComplaints')}
          </Link>

          <p className="text-sm text-[#8B776C] mb-2">
            {t('cdBreadcrumb')}
          </p>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#513B32]">
            {t('cdTitle')}
          </h1>

          <p className="text-[#8B776C] mt-2">
            {t('cdDescription')}
          </p>

        </motion.div>

        {/* Main Complaint Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#FFFDF9] rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E8DCC8] mb-7"
        >

          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-7">

            <div>

              <span className="text-sm font-semibold text-[#8B776C]">
                {t('cdTrackingId')}
              </span>

              <h2 className="text-2xl font-bold text-[#355E4B] mt-1 break-all">
                {complaint.trackingId}
              </h2>

            </div>

            <div className="flex flex-wrap items-center gap-2 self-start">
              {complaint.isEscalated && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3.5 py-2 text-xs font-bold text-red-700 border border-red-200">
                  <AlertTriangle size={14} />
                  Escalated
                </span>
              )}

              {complaint.isAnonymous && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE8DF] px-3.5 py-2 text-xs font-bold text-[#355E4B]">
                  <EyeOff size={14} />
                  Anonymous
                </span>
              )}

              {complaint.priority && (
                <span className={`rounded-full px-3.5 py-2 text-xs font-bold ${getPriorityBadgeStyle(complaint.priority)}`}>
                  {complaint.priority} Priority
                </span>
              )}

              <span
                className={`px-4 py-2 rounded-full text-sm font-bold ${
                  complaint.status === 'Resolved'
                    ? 'bg-[#C8D9D0] text-[#355E4B]'
                    : complaint.status === 'In Progress'
                    ? 'bg-[#B9C9D8] text-[#405D78]'
                    : complaint.status === 'Rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-[#F5D99B] text-[#8A641E]'
                }`}
              >
                {getTranslatedStatus(complaint.status)}
              </span>
            </div>

          </div>

          <div className="border-t border-[#E8DCC8] pt-6">

            <h2 className="text-2xl font-bold text-[#513B32] mb-3">
              {complaint.title}
            </h2>

            <p className="text-[#806D61] leading-relaxed whitespace-pre-wrap">
              {complaint.description || t('cdNoDescription')}
            </p>

            {complaint.coordinates?.lat != null && complaint.coordinates?.lng != null && (
              <a
                href={`https://www.google.com/maps?q=${complaint.coordinates.lat},${complaint.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#EAF2ED] px-3.5 py-2 text-xs font-semibold text-[#355E4B] hover:bg-[#DCE8DF] transition"
              >
                <MapPin size={14} />
                GPS: {complaint.coordinates.lat}, {complaint.coordinates.lng}
                <ExternalLink size={12} />
              </a>
            )}

          </div>

          {/* Escalation Alert Banner */}
          {complaint.isEscalated && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <AlertTriangle size={19} className="mt-0.5 shrink-0 text-red-600" />
              <div>
                <p className="font-bold">Complaint Escalated</p>
                <p className="mt-0.5 text-xs">
                  {complaint.escalationReason || 'This complaint has been escalated for priority review.'}
                </p>
              </div>
            </div>
          )}

          {/* Before & After Images */}
          {(complaint.image || complaint.resolutionImage) && (
            <div className="mt-6 border-t border-[#E8DCC8] pt-6">
              <div className="flex items-center gap-2 mb-4 text-[#355E4B]">
                <ImageIcon size={20} />
                <h3 className="font-bold">
                  {complaint.resolutionImage ? 'Before & After Evidence' : t('cdUploadedImage')}
                </h3>
              </div>

              <div className={`grid gap-5 ${complaint.image && complaint.resolutionImage ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                {complaint.image && (
                  <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFF8EE] p-3">
                    <span className="mb-2 inline-block rounded-full bg-[#F5D99B] px-3 py-1 text-xs font-bold text-[#8A641E]">
                      Before (Reported)
                    </span>
                    {!imageError ? (
                      <img
                        src={imageUrl}
                        alt={t('cdImageAlt')}
                        onError={() => setImageError(true)}
                        className="max-h-80 w-full rounded-xl object-contain bg-white"
                      />
                    ) : (
                      <p className="text-sm text-red-600 bg-red-50 p-4 rounded-xl">
                        {t('cdImageLoadError')}
                      </p>
                    )}
                  </div>
                )}

                {complaint.resolutionImage && (
                  <div className="rounded-2xl border border-[#C8D9D0] bg-[#EAF2ED]/60 p-3">
                    <span className="mb-2 inline-block rounded-full bg-[#355E4B] px-3 py-1 text-xs font-bold text-white">
                      After (Resolved)
                    </span>
                    {!afterImageError ? (
                      <img
                        src={resolutionImageUrl}
                        alt="After resolution"
                        onError={() => setAfterImageError(true)}
                        className="max-h-80 w-full rounded-xl object-contain bg-white"
                      />
                    ) : (
                      <p className="text-sm text-red-600 bg-red-50 p-4 rounded-xl">
                        Unable to load after-resolution image.
                      </p>
                    )}
                    {complaint.resolutionNote && (
                      <p className="mt-2 text-xs text-[#355E4B] font-medium">
                        Note: {complaint.resolutionNote}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

        </motion.section>

        {/* Information Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-7">

          {information.map((item, index) => {

            const Icon = item.icon;

            return (

              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="bg-[#FFFDF9] rounded-2xl p-5 border border-[#E8DCC8] flex items-center gap-4"
              >

                <div className={`${item.bg} p-4 rounded-xl`}>
                  <Icon size={23} className="text-[#355E4B}" />
                </div>

                <div className="min-w-0">

                  <p className="text-sm text-[#8B776C]">
                    {item.title}
                  </p>

                  <h3 className="font-bold text-[#513B32] mt-1 break-words">
                    {item.value}
                  </h3>

                </div>

              </motion.div>

            );

          })}

        </div>

        {/* Complaint Progress */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#FFFDF9] rounded-3xl p-6 sm:p-8 border border-[#E8DCC8] mb-7"
        >

          <div className="flex items-center gap-3 mb-7">

            <div className="bg-[#C8D9D0] p-3 rounded-xl">
              <ShieldCheck className="text-[#355E4B]" size={23} />
            </div>

            <div>

              <h2 className="text-xl font-bold text-[#513B32]">
                {t('cdComplaintProgress')}
              </h2>

              <p className="text-sm text-[#8B776C]">
                {t('cdCurrentStatus')}
              </p>

            </div>

          </div>

          <div className="space-y-5">

            {statusSteps.map((step, index) => {

              const completed = index <= currentStatusIndex;

              return (

                <div key={step} className="flex items-center gap-4">

                  <div
                    className={`rounded-full p-2 ${
                      completed
                        ? 'bg-[#C8D9D0] text-[#355E4B]'
                        : 'bg-[#F0E8DE] text-[#A28D80]'
                    }`}
                  >
                    <CheckCircle2 size={22} />
                  </div>

                  <div>

                    <h3
                      className={`font-semibold ${
                        completed
                          ? 'text-[#355E4B]'
                          : 'text-[#A28D80]'
                      }`}
                    >
                      {step}
                    </h3>

                    <p className="text-xs text-[#8B776C] mt-1">
                      {completed
                        ? t('cdCompleted')
                        : t('cdWaiting')}
                    </p>

                  </div>

                </div>

              );

            })}

          </div>

          {/* Rejected Complaint */}
          {complaint.status === 'Rejected' && (

            <div className="mt-5 p-4 rounded-xl bg-red-50 text-red-700 text-sm">
              {t('cdRejectedMessage')}
            </div>

          )}

          {reopenSuccess && (
            <div className="mt-5 rounded-xl border border-[#C8D9D0] bg-[#EAF2ED] p-4 text-sm font-semibold text-[#355E4B]">
              {reopenSuccess}
            </div>
          )}

        </motion.section>

        {/* AI Resolution Truth Checker */}
        {complaint.status === 'Resolved' && (
          <section className="mb-7 rounded-3xl border border-[#C8D9D0] bg-[#FFFDF9] p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#DCE8DF] p-3 text-[#355E4B]">
                  <Sparkles size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#513B32]">
                    AI Resolution Truth Checker
                  </h3>
                  <p className="text-xs text-[#8B776C]">
                    Automatically verifies after-resolution photo proof, timeline plausibility, and citizen trust signals.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunTruthCheck}
                disabled={checkingTruth}
                className="inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#294B3B] disabled:opacity-60"
              >
                {checkingTruth ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <ShieldCheck size={16} />
                )}
                {checkingTruth ? 'Verifying...' : 'Run AI Truth Check'}
              </button>
            </div>

            {truthError && (
              <p className="mt-3 text-xs font-medium text-red-600">{truthError}</p>
            )}

            {truthResult && (
              <div className="mt-5 rounded-2xl border border-[#E8DCC8] bg-[#FFF8EE] p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#513B32]">
                    Verdict: <span className="text-[#355E4B]">{truthResult.verdict}</span>
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      truthResult.score >= 75
                        ? 'bg-[#DDF0E2] text-[#34764B]'
                        : truthResult.score >= 45
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-700'
                    }`}
                  >
                    Truth Score: {truthResult.score}%
                  </span>
                </div>

                <div className="space-y-2">
                  {truthResult.checks.map((chk) => (
                    <div
                      key={chk.label}
                      className="flex items-start gap-2.5 rounded-xl bg-white p-3 text-xs border border-[#EFE4D9]"
                    >
                      {chk.passed ? (
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#34764B]" />
                      ) : (
                        <ShieldAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
                      )}
                      <div>
                        <p className="font-bold text-[#513B32]">{chk.label}</p>
                        <p className="text-[#806D62]">{chk.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Rating, Feedback & Reopen Resolved Complaint */}
        {complaint.status === 'Resolved' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 mb-7">
            {/* Rating & Feedback */}
            <section className="rounded-3xl border border-[#E8DCC8] bg-[#FFFDF9] p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#513B32]">
                Rate Resolution &amp; Feedback
              </h3>
              <p className="mt-1 text-xs text-[#8B776C]">
                How satisfied are you with how this complaint was resolved?
              </p>

              <form onSubmit={handleSubmitFeedback} className="mt-4 space-y-4">
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingValue(star)}
                      aria-label={`Rate ${star} stars`}
                      className="transition hover:scale-110"
                    >
                      <Star
                        size={28}
                        className={
                          star <= ratingValue
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-gray-300'
                        }
                      />
                    </button>
                  ))}
                  {ratingValue > 0 && (
                    <span className="ml-2 text-sm font-bold text-[#513B32]">
                      {ratingValue}/5
                    </span>
                  )}
                </div>

                <textarea
                  rows={3}
                  maxLength={500}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Share your feedback about the resolution (optional)..."
                  className="w-full rounded-xl border border-[#E8DCC8] bg-[#FFF8EE] p-3 text-sm text-[#513B32] outline-none focus:border-[#355E4B]"
                />

                {feedbackError && (
                  <p className="text-xs font-medium text-red-600">{feedbackError}</p>
                )}
                {feedbackSuccess && (
                  <p className="text-xs font-medium text-[#355E4B]">{feedbackSuccess}</p>
                )}

                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#294B3B] disabled:opacity-60"
                >
                  {submittingFeedback && <LoaderCircle size={15} className="animate-spin" />}
                  {complaint.rating ? 'Update Feedback' : 'Submit Feedback'}
                </button>
              </form>
            </section>

            {/* Reopen Resolved Complaint */}
            <section className="rounded-3xl border border-[#E8DCC8] bg-[#FFFDF9] p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#513B32]">
                  Issue Not Fixed? Reopen Complaint
                </h3>
                <p className="mt-1 text-xs text-[#8B776C]">
                  If the problem persists or was marked resolved prematurely, you can reopen it for immediate escalation.
                </p>

                {complaint.reopenCount > 0 && (
                  <p className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                    Previously reopened {complaint.reopenCount} time(s)
                  </p>
                )}
              </div>

              {!showReopenForm ? (
                <button
                  type="button"
                  onClick={() => setShowReopenForm(true)}
                  className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl border border-[#A34D3D] px-5 py-2.5 text-sm font-semibold text-[#A34D3D] transition hover:bg-[#F5DFDA]"
                >
                  <RotateCcw size={16} />
                  Reopen Resolved Complaint
                </button>
              ) : (
                <form onSubmit={handleReopenComplaint} className="mt-4 space-y-3">
                  <textarea
                    rows={3}
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                    placeholder="Explain why you are reopening this complaint..."
                    required
                    minLength={5}
                    className="w-full rounded-xl border border-[#E8DCC8] bg-[#FFF8EE] p-3 text-sm text-[#513B32] outline-none focus:border-[#A34D3D]"
                  />
                  {reopenError && (
                    <p className="text-xs font-medium text-red-600">{reopenError}</p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={reopening}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#A34D3D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#873D30] disabled:opacity-60"
                    >
                      {reopening && <LoaderCircle size={15} className="animate-spin" />}
                      Confirm Reopen
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowReopenForm(false);
                        setReopenError('');
                      }}
                      className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-[#513B32]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}

        {/* Support Note */}
        <div className="bg-[#F4B8A4]/30 rounded-2xl p-5 flex gap-4 items-start">

          <MessageSquare
            className="text-[#8A5949] shrink-0"
            size={24}
          />

          <div>

            <h3 className="font-bold text-[#513B32]">
              {t('cdNeedHelp')}
            </h3>

            <p className="text-sm text-[#806D61] mt-1">
              {t('cdSupportMessage')}
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ComplaintDetails;