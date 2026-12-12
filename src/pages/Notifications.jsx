import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import {
  Bell,
  CheckCheck,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Trash2
} from 'lucide-react';

import { API_URL as API_BASE } from '../config/api';

const API_URL = `${API_BASE}/notifications`;

function Notifications() {
  const { t, i18n } = useTranslation();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState('');

  const currentUser = JSON.parse(
    localStorage.getItem('civiccare_currentUser') || 'null'
  );

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('civiccare_token');

      if (!token || !currentUser) {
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

      setNotifications(data.notifications || []);
      setError('');

    } catch (err) {
      console.error('Notifications error:', err);
      setError(err.message || t('somethingWentWrong'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark all notifications as read
  const markAllRead = async () => {
    try {
      setActionLoading('all');

      const token = localStorage.getItem('civiccare_token');

      const response = await fetch(`${API_URL}/read-all`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('unableToMarkAllRead'));
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true
        }))
      );

    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading('');
    }
  };

  // Mark single notification as read
  const markAsRead = async (id) => {
    try {
      setActionLoading(String(id));

      const token = localStorage.getItem('civiccare_token');

      const response = await fetch(`${API_URL}/${id}/read`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('unableToMarkRead'));
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading('');
    }
  };

  // Delete notification
  const deleteNotification = async (id) => {
    const confirmDelete = window.confirm(
      t('deleteNotificationConfirm')
    );

    if (!confirmDelete) return;

    try {
      setActionLoading(String(id));

      const token = localStorage.getItem('civiccare_token');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('unableToDeleteNotification'));
      }

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading('');
    }
  };

  // Notification icons
  const getIcon = (type) => {
    if (type === 'Complaint Submitted') {
      return <CheckCircle size={22} />;
    }

    if (type === 'Status Updated') {
      return <Clock size={22} />;
    }

    return <AlertCircle size={22} />;
  };

  const getIconStyle = (type) => {
    if (type === 'Complaint Submitted') {
      return 'bg-green-100 text-green-700';
    }

    if (type === 'Status Updated') {
      return 'bg-blue-100 text-blue-700';
    }

    return 'bg-yellow-100 text-yellow-700';
  };

  // Format date based on selected language
  const formatDate = (date) => {
    if (!date) return t('recently');

    return new Date(date).toLocaleString(
      i18n.language === 'hi' ? 'hi-IN' : 'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#FFF3E6] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link
            to={
              currentUser?.role === 'admin'
                ? '/admin-dashboard'
                : '/user-dashboard'
            }
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#355E4B] hover:underline"
          >
            <ArrowLeft size={17} />
            {t('backToDashboard')}
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-[#C8D9D0] p-3 text-[#355E4B]">
              <Bell size={28} />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-[#513B32] md:text-4xl">
                {t('notifications')}
              </h1>

              <p className="mt-1 text-sm text-[#806D62]">
                {t('stayUpdatedActivities')}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="rounded-3xl bg-[#FFFDF9] p-12 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#E5EEE8] border-t-[#355E4B]"></div>

            <p className="font-semibold text-[#513B32]">
              {t('loadingNotifications')}
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center">
            <AlertCircle size={40} className="mx-auto mb-3 text-red-500" />

            <h3 className="text-xl font-bold text-[#513B32]">
              {t('unableToLoadNotifications')}
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={() => {
                setLoading(true);
                fetchNotifications();
              }}
              className="mt-5 rounded-xl bg-[#355E4B] px-5 py-2 font-semibold text-white"
            >
              {t('tryAgain')}
            </button>
          </div>
        )}

        {!loading && !error && (
          <>

            {/* Summary Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-8 rounded-3xl bg-gradient-to-r from-[#355E4B] to-[#6D927D] p-6 text-white shadow-md md:p-8"
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-green-100">
                    {t('yourUpdates')}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold">
                    {notifications.length} {t('notifications')} 🔔
                  </h2>

                  <p className="mt-2 text-sm text-green-100">
                    {t('youHaveUnread')} {unreadCount} {t('unreadNotifications')}
                  </p>
                </div>

                <div className="w-fit rounded-2xl bg-white/15 p-4">
                  <Bell size={42} />
                </div>
              </div>
            </motion.div>

            {/* Notification List */}
            <div className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm md:p-7">

              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-[#513B32]">
                    {t('recentNotifications')}
                  </h2>

                  <p className="mt-1 text-sm text-[#806D62]">
                    {t('latestComplaintUpdates')}
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    disabled={actionLoading === 'all'}
                    className="inline-flex items-center gap-2 self-start rounded-xl bg-[#C8D9D0] px-4 py-2 text-sm font-bold text-[#355E4B] transition hover:bg-[#B5CFC1] disabled:opacity-50"
                  >
                    <CheckCheck size={17} />

                    {actionLoading === 'all'
                      ? t('updating')
                      : t('markAllAsRead')}
                  </button>
                )}
              </div>

              <div className="space-y-4">

                {notifications.map((item, index) => {
                  const complaintId =
                    typeof item.complaint === 'object'
                      ? item.complaint?._id
                      : item.complaint;

                  return (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className={`flex flex-col gap-4 rounded-2xl border p-4 transition hover:shadow-sm sm:flex-row sm:items-start md:p-5 ${
                        item.isRead
                          ? 'border-[#EFE4D9] bg-white'
                          : 'border-[#C8D9D0] bg-[#F0F6F1]'
                      }`}
                    >

                      <div className={`w-fit rounded-2xl p-3 ${getIconStyle(item.type)}`}>
                        {getIcon(item.type)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-[#513B32]">
                            {item.title}
                          </h3>

                          {!item.isRead && (
                            <span className="rounded-full bg-[#F4B8A4] px-2 py-1 text-xs font-bold text-[#513B32]">
                              {t('new')}
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm leading-6 text-[#806D62]">
                          {item.message}
                        </p>

                        <p className="mt-3 text-xs text-[#9B887C]">
                          {formatDate(item.createdAt)}
                        </p>

                        {complaintId && (
                          <Link
                            to={`/complaint-details/${complaintId}`}
                            className="mt-3 inline-block text-sm font-bold text-[#355E4B] hover:underline"
                          >
                            {t('viewComplaint')} →
                          </Link>
                        )}
                      </div>

                      <div className="flex items-center gap-2 sm:flex-col">

                        {!item.isRead && (
                          <button
                            onClick={() => markAsRead(item._id)}
                            disabled={actionLoading === String(item._id)}
                            title={t('markAsRead')}
                            className="rounded-xl bg-[#E5EEE8] p-2 text-[#355E4B] transition hover:bg-[#C8D9D0] disabled:opacity-50"
                          >
                            <CheckCheck size={18} />
                          </button>
                        )}

                        <button
                          onClick={() => deleteNotification(item._id)}
                          disabled={actionLoading === String(item._id)}
                          title={t('deleteNotification')}
                          className="rounded-xl bg-red-50 p-2 text-red-500 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>

                    </motion.div>
                  );
                })}

              </div>

              {/* Empty State */}
              {notifications.length === 0 && (
                <div className="py-16 text-center">
                  <div className="mb-4 flex justify-center text-[#B9C9D8]">
                    <Bell size={55} />
                  </div>

                  <h3 className="text-xl font-bold text-[#513B32]">
                    {t('noNotifications')}
                  </h3>

                  <p className="mt-2 text-sm text-[#806D62]">
                    {t('allCaughtUp')}
                  </p>
                </div>
              )}

            </div>

            {/* Bottom Message */}
            <div className="mt-8 rounded-3xl border border-[#EADCCF] bg-[#F4B8A4]/30 p-5 text-center">
              <p className="font-semibold text-[#513B32]">
                💚 {t('stayInformed')}
              </p>
            </div>

          </>
        )}

      </div>
    </div>
  );
}

export default Notifications;