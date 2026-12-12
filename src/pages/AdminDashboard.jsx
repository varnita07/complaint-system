import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import Sidebar from '../components/Sidebar';

import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Building2,
  Bell,
  ArrowRight,
  Users,
  TrendingUp,
  UserRound,
  CalendarClock,
  Mail,
  BarChart3,
  Flame,
  AlertTriangle,
  BrainCircuit,
  Database
} from 'lucide-react';

function AdminDashboard() {
  const { t, i18n } = useTranslation();

  const [complaints, setComplaints] = useState([]);
  const [statsData, setStatsData] = useState({});
  const [loginActivities, setLoginActivities] = useState([]);
  const [totalLogins, setTotalLogins] = useState(0);
  const [escalatedComplaints, setEscalatedComplaints] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // FETCH DASHBOARD DATA
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('civiccare_token');

        if (!token) {
          throw new Error(t('pleaseLoginAdministrator'));
        }

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [
          statsResponse,
          complaintsResponse,
          loginResponse,
          escalationResponse
        ] = await Promise.all([
          fetch('http://localhost:5000/api/complaints/admin/dashboard-stats', {
            headers
          }),

          fetch('http://localhost:5000/api/complaints/admin/all', {
            headers
          }),

          fetch('http://localhost:5000/api/login-activities', {
            headers
          }),

          fetch('http://localhost:5000/api/complaints/admin/escalations', {
            headers
          })
        ]);

        const statsResult = await statsResponse.json();
        const complaintsResult = await complaintsResponse.json();
        const loginResult = await loginResponse.json();
        const escalationResult = await escalationResponse.json();

        if (escalationResponse.ok && Array.isArray(escalationResult.escalatedComplaints)) {
          setEscalatedComplaints(escalationResult.escalatedComplaints);
        }

        if (!statsResponse.ok) {
          throw new Error(
            statsResult.message || t('unableToFetchStatistics')
          );
        }

        if (!complaintsResponse.ok) {
          throw new Error(
            complaintsResult.message || t('unableToFetchComplaintsAdmin')
          );
        }

        if (!loginResponse.ok) {
          throw new Error(
            loginResult.message || t('unableToFetchLoginActivities')
          );
        }

        const complaintList =
          complaintsResult.complaints ||
          complaintsResult.data?.complaints ||
          [];

        const activityList =
          loginResult.activities ||
          loginResult.data?.activities ||
          [];

        setComplaints(
          Array.isArray(complaintList) ? complaintList : []
        );

        setLoginActivities(
          Array.isArray(activityList) ? activityList : []
        );

        setTotalLogins(
          loginResult.totalLogins ??
          loginResult.data?.totalLogins ??
          0
        );

        setStatsData(
          statsResult.stats ||
          statsResult.data?.stats ||
          statsResult.data ||
          statsResult
        );

      } catch (err) {
        setError(err.message || t('somethingWentWrong'));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // COMPLAINT STATISTICS
  const totalComplaints =
    statsData.totalComplaints ??
    statsData.total ??
    complaints.length;

  const pendingCount =
    statsData.pendingComplaints ??
    statsData.pending ??
    complaints.filter((c) => c.status === 'Pending').length;

  const inProgressCount =
    statsData.inProgressComplaints ??
    statsData.inProgress ??
    complaints.filter((c) => c.status === 'In Progress').length;

  const resolvedCount =
    statsData.resolvedComplaints ??
    statsData.resolved ??
    complaints.filter((c) => c.status === 'Resolved').length;

  // STATISTICS CARDS
  const stats = [
    {
      title: t('totalComplaints'),
      value: totalComplaints,
      subtitle: t('allRegisteredComplaints'),
      icon: <FileText size={24} />,
      color: 'bg-[#E2EDE6] text-[#355E4B]',
      border: 'border-[#A9C7B3]'
    },
    {
      title: t('pendingComplaints'),
      value: pendingCount,
      subtitle: t('waitingForAction'),
      icon: <Clock size={24} />,
      color: 'bg-[#FFF0D5] text-[#9A6B25]',
      border: 'border-[#E9CC91]'
    },
    {
      title: t('inProgress'),
      value: inProgressCount,
      subtitle: t('currentlyProcessing'),
      icon: <AlertCircle size={24} />,
      color: 'bg-[#E9E4F5] text-[#74619B]',
      border: 'border-[#C7B9E1]'
    },
    {
      title: t('resolvedComplaints'),
      value: resolvedCount,
      subtitle: t('successfullyResolved'),
      icon: <CheckCircle size={24} />,
      color: 'bg-[#DDF0E2] text-[#34764B]',
      border: 'border-[#A9D2B4]'
    }
  ];

  // QUICK ACTIONS
  const actions = [
    {
      title: t('manageComplaints'),
      description: t('manageComplaintsDescription'),
      icon: <FileText size={27} />,
      path: '/manage-complaints',
      color: 'bg-[#DCE8DF] text-[#355E4B]'
    },
    {
      title: t('manageDepartments'),
      description: t('manageDepartmentsDescription'),
      icon: <Building2 size={27} />,
      path: '/department-management',
      color: 'bg-[#FFF0D5] text-[#806D62]'
    },
    {
      title: t('notifications'),
      description: t('notificationsDescription'),
      icon: <Bell size={27} />,
      path: '/notifications',
      color: 'bg-[#F4D3C7] text-[#513B32]'
    },
    {
      title: i18n.language.startsWith('hi') ? 'मासिक रिपोर्ट' : 'Monthly Reports',
      description: i18n.language.startsWith('hi')
        ? 'मासिक शिकायत रिपोर्ट देखें और CSV डाउनलोड करें।'
        : 'Generate and export monthly complaint reports.',
      icon: <BarChart3 size={27} />,
      path: '/monthly-reports',
      color: 'bg-[#E9E4F5] text-[#513B32]'
    },
    {
      title: i18n.language.startsWith('hi') ? 'शिकायत हीटमैप' : 'Complaint Heatmap',
      description: i18n.language.startsWith('hi')
        ? 'अधिक शिकायत वाले क्षेत्रों और GPS हॉटस्पॉट्स को देखें।'
        : 'Visualize complaint density and GPS hotspots.',
      icon: <Flame size={27} />,
      path: '/complaint-heatmap',
      color: 'bg-[#F5DFDA] text-[#A34D3D]'
    },
    {
      title: 'AI Predictive Analytics',
      description: 'Forecast next-month complaint volume, category risks, and SLA alerts.',
      icon: <BrainCircuit size={27} />,
      path: '/ai-predictive-analytics',
      color: 'bg-[#E9E4F5] text-[#5A4785]'
    },
    {
      title: 'AI Civic Memory',
      description: 'Search recurring civic patterns and historical complaint resolutions.',
      icon: <Database size={27} />,
      path: '/ai-civic-memory',
      color: 'bg-[#DCE8DF] text-[#355E4B]'
    }
  ];

  // COMPLAINT STATUS TRANSLATION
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

  // COMPLAINT STATUS COLORS
  const getStatusStyle = (status) => {
    if (status === 'Pending') {
      return 'bg-[#FFF0D5] text-[#9A6B25]';
    }

    if (status === 'In Progress') {
      return 'bg-[#E5EAF8] text-[#526AAB]';
    }

    if (status === 'Resolved') {
      return 'bg-[#DDF0E2] text-[#34764B]';
    }

    if (status === 'Rejected') {
      return 'bg-[#F9E1DF] text-[#B34D45]';
    }

    return 'bg-gray-100 text-gray-700';
  };

  // DATE FORMAT
  const formatLoginDate = (date) => {
    if (!date) return t('dateUnavailable');

    return new Date(date).toLocaleString(
      i18n.language === 'hi' ? 'hi-IN' : 'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }
    );
  };

  // RECENT COMPLAINTS
  const recentComplaints = [...complaints]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-[#FFF3E6] md:flex">

      <Sidebar />

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-9">

        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >

          <div>
            <h1 className="text-2xl font-bold text-[#513B32] sm:text-3xl">
              {t('adminDashboardTitle')} 👋
            </h1>

            <p className="mt-2 text-sm text-[#806D62] sm:text-base">
              {t('monitorComplaints')}
            </p>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-2xl border border-[#EADCCF] bg-[#FFFDF9] px-5 py-3 shadow-sm">

            <div className="rounded-full bg-[#DCE8DF] p-2 text-[#355E4B]">
              <Users size={20} />
            </div>

            <div>
              <p className="text-xs text-[#9B887C]">
                {t('administratorLabel')}
              </p>

              <p className="font-bold text-[#513B32]">
                {t('adminLabel')}
              </p>
            </div>

          </div>

        </motion.div>

        {/* WELCOME BANNER */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative mb-8 overflow-hidden rounded-3xl border border-[#E9B8A7] bg-gradient-to-r from-[#F4B8A4] to-[#F8D8CA] p-6 text-[#513B32] shadow-sm sm:p-9"
        >

          <div className="absolute -right-10 -top-14 h-48 w-48 rounded-full bg-white/20" />

          <div className="absolute -bottom-20 right-32 h-48 w-48 rounded-full bg-white/20" />

          <div className="relative max-w-2xl">

            <span className="text-4xl">🌿</span>

            <h2 className="mt-4 text-2xl font-bold text-[#513B32] sm:text-3xl">
              {t('welcomeAdministrator')}
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#6B554A] sm:text-base">
              {t('adminWelcomeDescription')}
            </p>

            <Link
              to="/manage-complaints"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-5 py-3 font-bold text-white transition hover:-translate-y-1 hover:bg-[#284B3A]"
            >
              {t('manageComplaints')}
              <ArrowRight size={18} />
            </Link>

          </div>

        </motion.div>

        {/* LOADING */}
        {loading && (
          <div className="mb-8 rounded-2xl border border-[#EADCCF] bg-[#FFFDF9] p-8 text-center text-[#355E4B] shadow-sm">
            {t('loadingDashboardData')}
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="mb-8 rounded-2xl bg-red-50 p-6 text-center text-red-700">

            <p className="font-bold">
              {t('unableToLoadDashboard')}
            </p>

            <p className="mt-2 text-sm">
              {error}
            </p>

          </div>
        )}

        {!loading && !error && (
          <>

            {/* OVERVIEW */}
            <section className="mb-9">

              <div className="mb-5 flex items-center justify-between">

                <h2 className="text-xl font-bold text-[#513B32]">
                  {t('dashboardOverview')}
                </h2>

                <span className="text-sm text-[#806D62]">
                  {t('complaintStatistics')}
                </span>

              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {stats.map((stat, index) => (

                  <motion.div
                    key={stat.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`rounded-3xl border-l-4 ${stat.border} border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
                  >

                    <div className="flex items-center justify-between">

                      <div>

                        <p className="text-sm text-[#806D62]">
                          {stat.title}
                        </p>

                        <h3 className="mt-3 text-3xl font-bold text-[#513B32]">
                          {stat.value}
                        </h3>

                      </div>

                      <div className={`rounded-2xl p-3 ${stat.color}`}>
                        {stat.icon}
                      </div>

                    </div>

                    <p className="mt-4 text-xs text-[#9B887C]">
                      {stat.subtitle}
                    </p>

                  </motion.div>

                ))}

              </div>

            </section>

            {/* ESCALATION ALERTS */}
            {escalatedComplaints.length > 0 && (
              <section className="mb-9 rounded-3xl border border-red-200 bg-red-50/90 p-5 sm:p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-red-100 p-2.5 text-red-700">
                      <AlertTriangle size={22} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-red-900">
                        Escalation Alerts ({escalatedComplaints.length})
                      </h2>
                      <p className="text-xs text-red-700">
                        Overdue or reopened complaints requiring immediate administrative action.
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/manage-complaints"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800"
                  >
                    Review Escalations
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {escalatedComplaints.slice(0, 4).map((esc) => (
                    <div
                      key={esc._id}
                      className="rounded-2xl border border-red-200 bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#355E4B]">
                          {esc.trackingId}
                        </span>
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                          {esc.priority || 'Medium'}
                        </span>
                      </div>
                      <h3 className="mt-1 font-bold text-sm text-[#513B32]">
                        {esc.title}
                      </h3>
                      <p className="mt-1 text-xs text-red-700">
                        {esc.escalationReason || 'SLA threshold exceeded'}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* QUICK ACTIONS */}
            <section className="mb-9">

              <h2 className="mb-5 text-xl font-bold text-[#513B32]">
                {t('quickActionsTitle')} ⚡
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

                {actions.map((action, index) => (

                  <motion.div
                    key={action.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >

                    <Link
                      to={action.path}
                      className="block h-full rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >

                      <div className={`mb-4 w-fit rounded-2xl p-4 ${action.color}`}>
                        {action.icon}
                      </div>

                      <h3 className="text-lg font-bold text-[#513B32]">
                        {action.title}
                      </h3>

                      <p className="mt-2 text-sm text-[#806D62]">
                        {action.description}
                      </p>

                      <div className="mt-5 flex items-center gap-2 text-sm font-bold text-[#355E4B]">
                        {t('openSection')}
                        <ArrowRight size={17} />
                      </div>

                    </Link>

                  </motion.div>

                ))}

              </div>

            </section>

            {/* USER LOGIN ACTIVITY */}
            <section
              id="login-activity"
              className="mb-9 scroll-mt-6 overflow-hidden rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] shadow-sm"
            >

              <div className="flex flex-col justify-between gap-4 border-b border-[#EFE4D9] p-5 sm:flex-row sm:items-center sm:p-6">

                <div className="flex items-center gap-3">

                  <div className="rounded-xl bg-[#DCE8DF] p-3 text-[#355E4B]">
                    <Users size={23} />
                  </div>

                  <div>

                    <h2 className="text-xl font-bold text-[#513B32]">
                      {t('userLoginActivity')} 🔐
                    </h2>

                    <p className="mt-1 text-sm text-[#806D62]">
                      {t('monitorLoggedInUsers')}
                    </p>

                  </div>

                </div>

                <div className="w-fit rounded-2xl border border-[#C8D9D0] bg-[#EAF2ED] px-5 py-3">

                  <p className="text-xs font-medium text-[#806D62]">
                    {t('totalLoginRecords')}
                  </p>

                  <p className="mt-1 text-2xl font-bold text-[#355E4B]">
                    {totalLogins}
                  </p>

                </div>

              </div>

              <div className="overflow-x-auto">

                <table className="w-full min-w-[650px] text-left">

                  <thead className="bg-[#F5F0E9] text-sm text-[#806D62]">

                    <tr>
                      <th className="px-5 py-4">{t('user')}</th>
                      <th className="px-5 py-4">{t('email')}</th>
                      <th className="px-5 py-4">{t('loginDateTime')}</th>
                      <th className="px-5 py-4">{t('activity')}</th>
                    </tr>

                  </thead>

                  <tbody>

                    {loginActivities.map((activity, index) => (

                      <tr
                        key={activity._id || index}
                        className="border-b border-[#EFE4D9] transition hover:bg-[#FFF9F2]"
                      >

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            <div className="rounded-full bg-[#DCE8DF] p-2 text-[#355E4B]">
                              <UserRound size={19} />
                            </div>

                            <span className="font-semibold text-[#513B32]">
                              {activity.name || t('unknownUser')}
                            </span>

                          </div>

                        </td>

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-2 text-sm text-[#806D62]">
                            <Mail size={16} />
                            {activity.email || t('emailUnavailable')}
                          </div>

                        </td>

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-2 text-sm text-[#513B32]">
                            <CalendarClock size={17} className="text-[#355E4B]" />
                            {formatLoginDate(activity.loggedInAt)}
                          </div>

                        </td>

                        <td className="px-5 py-4">

                          <span className="rounded-full bg-[#DDF0E2] px-3 py-2 text-xs font-bold text-[#34764B]">
                            {t('successfulLogin')}
                          </span>

                        </td>

                      </tr>

                    ))}

                    {loginActivities.length === 0 && (

                      <tr>

                        <td colSpan="4" className="px-5 py-12 text-center">

                          <div className="text-4xl">👤</div>

                          <p className="mt-3 font-bold text-[#513B32]">
                            {t('noLoginActivityFound')}
                          </p>

                          <p className="mt-1 text-sm text-[#806D62]">
                            {t('loginRecordsAppear')}
                          </p>

                        </td>

                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

              <div className="border-t border-[#EFE4D9] px-5 py-3">

                <p className="text-xs text-[#9B887C]">
                  {t('showingLatest')} {loginActivities.length} {t('loginRecords')}
                  {' '}{t('maximumRecords')}
                </p>

              </div>

            </section>

            {/* RECENT COMPLAINTS */}
            <section className="overflow-hidden rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] shadow-sm">

              <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center sm:p-6">

                <div>

                  <h2 className="text-xl font-bold text-[#513B32]">
                    {t('recentComplaintsTitle')} 📋
                  </h2>

                  <p className="mt-1 text-sm text-[#806D62]">
                    {t('latestComplaintsCitizens')}
                  </p>

                </div>

                <Link
                  to="/manage-complaints"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#355E4B] hover:underline"
                >
                  {t('viewAll')}
                  <ArrowRight size={17} />
                </Link>

              </div>

              <div className="overflow-x-auto">

                <table className="w-full min-w-[700px] text-left">

                  <thead className="bg-[#F5F0E9] text-sm text-[#806D62]">

                    <tr>
                      <th className="px-5 py-4">{t('complaintId')}</th>
                      <th className="px-5 py-4">{t('citizen')}</th>
                      <th className="px-5 py-4">{t('complaint')}</th>
                      <th className="px-5 py-4">{t('department')}</th>
                      <th className="px-5 py-4">{t('status')}</th>
                    </tr>

                  </thead>

                  <tbody>

                    {recentComplaints.map((item) => (

                      <tr
                        key={item._id}
                        className="border-b border-[#EFE4D9] transition hover:bg-[#FFF9F2]"
                      >

                        <td className="px-5 py-4 font-bold text-[#355E4B]">
                          {item.trackingId}
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-[#513B32]">
                          {item.isAnonymous
                            ? 'Anonymous Citizen'
                            : item.user?.name ||
                              item.user?.fullName ||
                              item.userName ||
                              t('citizen')}
                        </td>

                        <td className="px-5 py-4 text-sm text-[#513B32]">
                          {item.title}
                        </td>

                        <td className="px-5 py-4 text-sm text-[#806D62]">
                          {item.department || t('notAssigned')}
                        </td>

                        <td className="px-5 py-4">

                          <span className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold ${getStatusStyle(item.status)}`}>
                            {getTranslatedStatus(item.status)}
                          </span>

                        </td>

                      </tr>

                    ))}

                    {recentComplaints.length === 0 && (

                      <tr>

                        <td colSpan="5" className="px-5 py-12 text-center">

                          <div className="text-4xl">📭</div>

                          <p className="mt-3 font-bold text-[#513B32]">
                            {t('noComplaintsReceived')}
                          </p>

                          <p className="mt-1 text-sm text-[#806D62]">
                            {t('submittedComplaintsAppear')}
                          </p>

                        </td>

                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

            </section>

            {/* FOOTER MESSAGE */}
            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-[#C8D9D0] bg-[#EAF2ED] p-5">

              <TrendingUp
                className="shrink-0 text-[#355E4B]"
                size={24}
              />

              <p className="text-sm font-medium text-[#355E4B]">
                {t('everyComplaintMatters')} 💚
              </p>

            </div>

          </>
        )}

      </main>

    </div>
  );
}

export default AdminDashboard;