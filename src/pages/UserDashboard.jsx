import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import {
  LayoutDashboard,
  FilePlus2,
  Bell,
  UserRound,
  Settings,
  LogOut,
  ClipboardList,
  Clock3,
  CheckCircle2,
  LoaderCircle,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Search,
  AlertCircle,
  MapPin,
  LocateFixed,
  Radio,
  ExternalLink,
  Database,
  Menu,
  X
} from 'lucide-react';
import { getPriorityBadgeStyle } from '../utils/complaintHelpers';

import { API_URL as API_BASE, BACKEND_URL } from '../config/api';
import civicCareLogo from '../assets/images/civiccare - logo.png';

const API_URL = `${API_BASE}/complaints/my-complaints`;
const PROFILE_API = `${API_BASE}/profile/me`;

function UserDashboard() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Nearby Complaint Alerts State
  const [nearbyRadius, setNearbyRadius] = useState(5);
  const [nearbyComplaints, setNearbyComplaints] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState('');
  const [nearbyChecked, setNearbyChecked] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('civiccare_currentUser') || 'null'
      );
    } catch {
      return null;
    }
  });

  const [profilePhoto, setProfilePhoto] = useState(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem('civiccare_currentUser') || 'null'
      );

      return user?.profilePhoto || '';
    } catch {
      return '';
    }
  });

  const profilePhotoUrl = profilePhoto
    ? profilePhoto.startsWith('http')
      ? profilePhoto
      : `${BACKEND_URL}${profilePhoto.startsWith('/') ? '' : '/'}${profilePhoto}`
    : '';

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('civiccare_token');

        if (!token) {
          setError(t('pleaseLoginUser'));
          setLoading(false);
          navigate('/login');
          return;
        }

        // Fetch Latest User Profile
        const profileResponse = await fetch(PROFILE_API, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const profileData = await profileResponse.json();

        if (!profileResponse.ok || !profileData.user) {
          throw new Error(
            profileData.message || 'Unable to fetch profile'
          );
        }

        const updatedUser = {
          ...(currentUser || {}),
          ...profileData.user
        };

        setCurrentUser(updatedUser);
        setProfilePhoto(profileData.user.profilePhoto || '');

        localStorage.setItem(
          'civiccare_currentUser',
          JSON.stringify(updatedUser)
        );

        // Check User Role
        if (updatedUser.role !== 'user') {
          setError(t('pleaseLoginUser'));
          setLoading(false);
          return;
        }

        // Fetch User Complaints
        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || t('unableToFetchComplaints')
          );
        }

        setComplaints(data.complaints || []);

      } catch (err) {
        console.error('Dashboard error:', err);
        setError(err.message || t('somethingWentWrong'));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statistics = [
    {
      title: t('totalComplaints'),
      value: complaints.length,
      description: t('allRegisteredComplaints'),
      icon: ClipboardList,
      bg: 'bg-[#C8D9D0]',
      iconColor: 'text-[#355E4B]'
    },
    {
      title: t('pending'),
      value: complaints.filter((c) => c.status === 'Pending').length,
      description: t('awaitingAction'),
      icon: Clock3,
      bg: 'bg-[#F5D99B]',
      iconColor: 'text-[#8A641E]'
    },
    {
      title: t('resolved'),
      value: complaints.filter((c) => c.status === 'Resolved').length,
      description: t('successfullyResolved'),
      icon: CheckCircle2,
      bg: 'bg-[#C8D9D0]',
      iconColor: 'text-[#355E4B]'
    },
    {
      title: t('inProgress'),
      value: complaints.filter((c) => c.status === 'In Progress').length,
      description: t('currentlyProcessing'),
      icon: LoaderCircle,
      bg: 'bg-[#B9C9D8]',
      iconColor: 'text-[#405D78]'
    }
  ];

  const recentComplaints = [...complaints]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 3);

  const sidebarLinks = [
    {
      name: t('dashboard'),
      path: '/user-dashboard',
      icon: LayoutDashboard
    },
    {
      name: t('submitComplaint'),
      path: '/submit-complaint',
      icon: FilePlus2
    },
    {
      name: i18n.language.startsWith('hi') ? 'AI सिविक मेमोरी' : 'AI Civic Memory',
      path: '/ai-civic-memory',
      icon: Database
    },
    {
      name: t('notifications'),
      path: '/notifications',
      icon: Bell
    },
    {
      name: t('profile'),
      path: '/profile',
      icon: UserRound
    },
    {
      name: t('settings'),
      path: '/settings',
      icon: Settings
    }
  ];

  const getStatusLabel = (status) => {
    if (status === 'Pending') return t('pending');
    if (status === 'In Progress') return t('inProgress');
    if (status === 'Resolved') return t('resolved');

    return status;
  };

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

    return 'bg-red-100 text-red-700';
  };

  const formatDate = (date) => {
    if (!date) return t('dateNotAvailable');

    return new Date(date).toLocaleDateString(
      i18n.language === 'hi' ? 'hi-IN' : 'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('civiccare_token');
    localStorage.removeItem('civiccare_currentUser');
    navigate('/login');
  };

  const handleCheckNearbyAlerts = () => {
    if (!navigator.geolocation) {
      setNearbyError(
        i18n.language.startsWith('hi')
          ? 'आपका ब्राउज़र लोकेशन सपोर्ट नहीं करता।'
          : 'Your browser does not support geolocation.'
      );
      return;
    }

    const token = localStorage.getItem('civiccare_token');
    if (!token) {
      setNearbyError(t('pleaseLoginUser'));
      return;
    }

    setNearbyLoading(true);
    setNearbyError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          const response = await fetch(
            `${BACKEND_URL}/api/complaints/nearby?lat=${lat}&lng=${lng}&radiusKm=${nearbyRadius}`,
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || 'Unable to fetch nearby alerts');
          }

          setNearbyComplaints(Array.isArray(data.complaints) ? data.complaints : []);
          setNearbyChecked(true);
        } catch (err) {
          setNearbyError(err.message || 'Unable to fetch nearby alerts');
        } finally {
          setNearbyLoading(false);
        }
      },
      () => {
        setNearbyLoading(false);
        setNearbyError(
          i18n.language.startsWith('hi')
            ? 'लोकेशन अनुमति अस्वीकार की गई या उपलब्ध नहीं है।'
            : 'Location access denied or unavailable. Please enable GPS permissions.'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#FFF3E6] md:flex">

      {/* Mobile Drawer Toggle Bar */}
      <div className="md:hidden flex items-center justify-between bg-[#FFFDF9] border-b border-[#E8DCC8] px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src={civicCareLogo}
            alt="CivicCare Logo"
            className="w-9 h-9 object-contain rounded-xl"
          />
          <span className="font-bold text-[#513B32] text-base">
            CivicCare
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open side menu"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5EEE8] px-3 py-2 text-xs font-bold text-[#355E4B]"
        >
          <Menu size={18} />
          <span>{t('mainMenu')}</span>
        </button>
      </div>

      {/* Mobile Slide-In Left Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <aside className="w-72 max-w-[82vw] bg-[#FFFDF9] border-r border-[#E8DCC8] p-5 flex flex-col h-full overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5">
                <img
                  src={civicCareLogo}
                  alt="CivicCare Logo"
                  className="w-10 h-10 object-contain rounded-xl"
                />
                <div>
                  <h2 className="text-lg font-bold text-[#513B32]">CivicCare</h2>
                  <p className="text-[11px] text-[#8B776C]">{t('citizenServicePortal')}</p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close side menu"
                className="rounded-lg p-1.5 text-[#513B32] hover:bg-[#F4E8DC]"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-xs font-bold uppercase tracking-widest text-[#A28D80] mb-3">
              {t('mainMenu')}
            </p>

            <nav className="flex flex-col gap-2">
              {sidebarLinks.map((item, index) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                      index === 0
                        ? 'bg-[#E5EEE8] text-[#355E4B]'
                        : 'text-[#715D52] hover:bg-[#F4E8DC]'
                    }`}
                  >
                    <Icon size={19} />
                    <span className="text-sm font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="mt-auto flex items-center gap-3 px-4 py-3 text-[#A34D3D] bg-[#F5DDD5]/50 hover:bg-[#F5DDD5] rounded-xl transition w-full font-semibold"
            >
              <LogOut size={19} />
              <span className="text-sm">{t('logout')}</span>
            </button>
          </aside>

          <div
            className="flex-1 bg-black/35"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-[#FFFDF9] border-r border-[#E8DCC8] p-6 min-h-screen">

        <Link to="/" className="flex items-center gap-3 mb-8">
          <img
            src={civicCareLogo}
            alt="CivicCare Logo"
            className="w-12 h-12 object-contain rounded-xl"
          />

          <div>
            <h2 className="text-xl font-bold text-[#513B32]">
              CivicCare
            </h2>

            <p className="text-xs text-[#8B776C]">
              {t('citizenServicePortal')}
            </p>
          </div>
        </Link>

        <p className="text-xs font-bold uppercase tracking-widest text-[#A28D80] mb-4">
          {t('mainMenu')}
        </p>

        <nav className="flex flex-col gap-2">
          {sidebarLinks.map((item, index) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition whitespace-nowrap ${
                  index === 0
                    ? 'bg-[#E5EEE8] text-[#355E4B]'
                    : 'text-[#715D52] hover:bg-[#F4E8DC]'
                }`}
              >
                <Icon size={19} />

                <span className="text-sm font-medium">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-10 bg-[#F4B8A4]/30 rounded-2xl p-4">
          <div className="text-3xl mb-2">🌷</div>

          <h3 className="font-bold text-[#513B32] text-sm">
            {t('yourVoiceMatters')}
          </h3>

          <p className="text-xs text-[#806D61] mt-2 leading-relaxed">
            {t('everyComplaintHelps')}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 mt-auto pt-6 text-[#715D52] hover:bg-[#F4E8DC] rounded-xl transition w-full"
        >
          <LogOut size={19} />
          <span className="text-sm">{t('logout')}</span>
        </button>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-7 lg:p-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8"
        >
          <div>
            <p className="text-sm text-[#8B776C] mb-2">
              {t('home')} / {t('userDashboard')}
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#513B32]">
              {t('myDashboard')}
            </h1>

            <p className="text-[#8B776C] mt-2">
              {t('manageTrackComplaints')}
            </p>
          </div>

          <Link
            to="/submit-complaint"
            className="inline-flex items-center justify-center gap-2 bg-[#355E4B] hover:bg-[#294B3B] text-white px-6 py-3 rounded-xl shadow-md transition"
          >
            <FilePlus2 size={19} />
            {t('submitComplaint')}
          </Link>
        </motion.div>

        {/* Welcome Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden bg-[#C8D9D0] rounded-3xl p-6 sm:p-9 mb-9"
        >
          <div className="relative z-10 max-w-xl">

            {/* User Profile Photo */}
            <Link
              to="/profile"
              className="inline-flex items-center gap-3 mb-5 bg-white/70 hover:bg-white p-2 pr-5 rounded-full shadow-sm transition"
            >
              {profilePhotoUrl ? (
                <img
                  src={profilePhotoUrl}
                  alt="User Profile"
                  onError={(e) => {
                    console.error(
                      'Profile photo could not load:',
                      profilePhotoUrl
                    );
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#355E4B] text-white flex items-center justify-center text-2xl font-bold border-4 border-white shadow-md">
                  {(currentUser?.name || currentUser?.fullName || 'U')
                    .charAt(0)
                    .toUpperCase()}
                </div>
              )}

              <div>
                <p className="text-xs text-[#8B776C]">
                  {i18n.language === 'hi' ? 'आपकी प्रोफ़ाइल' : 'Your Profile'}
                </p>

                <p className="font-bold text-[#355E4B]">
                  {currentUser?.name || currentUser?.fullName || 'User'}
                </p>

                <p className="text-xs text-[#8B776C]">
                  {i18n.language === 'hi' ? 'प्रोफ़ाइल देखें' : 'View Profile'}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2 text-[#355E4B] mb-3">
              <Sparkles size={18} />

              <span className="text-sm font-semibold">
                {t('welcomeToCivicCare')}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-[#355E4B] mb-3">
              {i18n.language === 'hi' ? 'नमस्ते' : 'Hello'},
              {' '}{(currentUser?.name || currentUser?.fullName || '').split(' ')[0] || t('welcomeBack')}! 👋
            </h2>

            <p className="text-[#456858] leading-relaxed mb-6">
              {t('dashboardWelcomeMessage')}
            </p>

            <div className="flex flex-wrap gap-3">

              <Link
                to="/my-complaints"
                className="inline-flex items-center gap-2 bg-[#FFFDF9] text-[#355E4B] font-semibold px-5 py-3 rounded-xl hover:shadow-md transition"
              >
                {t('trackMyComplaints')}
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/track-complaint"
                className="inline-flex items-center gap-2 bg-[#355E4B] text-white font-semibold px-5 py-3 rounded-xl hover:bg-[#294938] transition"
              >
                {t('trackComplaint')}
                <Search size={18} />
              </Link>

            </div>
          </div>

          <div className="hidden sm:flex absolute right-10 bottom-0 text-8xl">
            👩🏻‍💻
          </div>

          <div className="absolute -right-10 -top-12 w-48 h-48 bg-white/20 rounded-full" />

          <div className="absolute right-32 -bottom-16 w-40 h-40 bg-[#F5D99B]/40 rounded-full" />

        </motion.section>

        {/* Loading */}
        {loading && (
          <div className="mb-8 rounded-2xl bg-[#FFFDF9] p-8 text-center shadow-sm">
            <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[#E5EEE8] border-t-[#355E4B]"></div>

            <p className="text-[#513B32] font-semibold">
              {t('loadingDashboard')}
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mb-8 rounded-2xl border border-red-200 bg-white p-6 text-center">
            <AlertCircle size={35} className="mx-auto mb-3 text-red-500" />

            <p className="font-semibold text-[#513B32]">
              {t('unableToLoadDashboard')}
            </p>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Statistics */}
            <section className="mb-10">

              <div className="mb-5">
                <h2 className="text-xl font-bold text-[#513B32]">
                  {t('complaintOverview')}
                </h2>

                <p className="text-sm text-[#8B776C] mt-1">
                  {t('complaintSummary')}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {statistics.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -5 }}
                      className="bg-[#FFFDF9] rounded-2xl p-5 shadow-sm border border-[#E8DCC8]/70"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm text-[#8B776C]">
                            {item.title}
                          </p>

                          <h3 className="text-3xl font-bold text-[#513B32] mt-3">
                            {item.value}
                          </h3>
                        </div>

                        <div className={`${item.bg} ${item.iconColor} p-4 rounded-2xl`}>
                          <Icon size={25} />
                        </div>
                      </div>

                      <p className="text-xs text-[#A28D80] mt-4">
                        {item.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* Nearby Complaint Alerts */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-10 bg-[#FFFDF9] rounded-2xl shadow-sm border border-[#E8DCC8]/70 p-5 sm:p-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div className="flex items-start gap-3">
                  <div className="bg-[#F5DFDA] text-[#A34D3D] p-3 rounded-2xl">
                    <Radio size={23} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#513B32]">
                      {i18n.language.startsWith('hi')
                        ? 'आस-पास की शिकायत अलर्ट'
                        : 'Nearby Complaint Alerts'}
                    </h2>
                    <p className="text-sm text-[#8B776C] mt-0.5">
                      {i18n.language.startsWith('hi')
                        ? 'अपनी लाइव लोकेशन के पास सक्रिय नागरिक समस्याएं देखें।'
                        : 'Check active civic issues reported near your current GPS location.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={nearbyRadius}
                    onChange={(e) => setNearbyRadius(Number(e.target.value))}
                    aria-label="Nearby search radius"
                    className="rounded-xl border border-[#E8DCC8] bg-[#FFF3E6] px-3 py-2.5 text-sm font-semibold text-[#513B32] outline-none"
                  >
                    <option value={2}>2 km</option>
                    <option value={5}>5 km</option>
                    <option value={10}>10 km</option>
                    <option value={25}>25 km</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleCheckNearbyAlerts}
                    disabled={nearbyLoading}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#294B3B] disabled:opacity-60"
                  >
                    {nearbyLoading ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <LocateFixed size={16} />
                    )}
                    {nearbyLoading
                      ? (i18n.language.startsWith('hi') ? 'खोज रहे हैं...' : 'Scanning...')
                      : (i18n.language.startsWith('hi') ? 'आस-पास जांचें' : 'Check Nearby Alerts')}
                  </button>
                </div>
              </div>

              {nearbyError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {nearbyError}
                </div>
              )}

              {!nearbyLoading && !nearbyError && nearbyChecked && nearbyComplaints.length === 0 && (
                <div className="rounded-xl border border-[#E8DCC8] bg-[#FFF8EE] px-4 py-5 text-center text-sm text-[#806D62]">
                  {i18n.language.startsWith('hi')
                    ? `आपके ${nearbyRadius} km दायरे में कोई सक्रिय शिकायत नहीं मिली।`
                    : `No active GPS-tagged complaints found within ${nearbyRadius} km of your location.`}
                </div>
              )}

              {!nearbyLoading && nearbyComplaints.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {nearbyComplaints.map((alertItem) => (
                    <div
                      key={alertItem._id}
                      className="rounded-xl border border-[#E8DCC8] bg-[#FFF8EE] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold text-[#355E4B]">
                            {alertItem.trackingId}
                          </span>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${getPriorityBadgeStyle(alertItem.priority)}`}>
                              {alertItem.priority}
                            </span>
                            <span className="rounded-full bg-[#DCE8DF] px-2.5 py-0.5 text-xs font-semibold text-[#355E4B]">
                              {alertItem.distanceKm < 1
                                ? `${alertItem.distanceMeters} m away`
                                : `${alertItem.distanceKm} km away`}
                            </span>
                          </div>
                        </div>

                        <h3 className="font-bold text-[#513B32] text-sm">
                          {alertItem.title}
                        </h3>

                        <p className="mt-1 text-xs text-[#8B776C] flex items-center gap-1">
                          <MapPin size={13} className="shrink-0" />
                          <span className="truncate">{alertItem.location}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#E8DCC8]/70 text-xs">
                        <span className="font-semibold text-[#715D52]">
                          {alertItem.category} • {getStatusLabel(alertItem.status)}
                        </span>

                        {alertItem.coordinates?.lat != null && alertItem.coordinates?.lng != null && (
                          <a
                            href={`https://www.google.com/maps?q=${alertItem.coordinates.lat},${alertItem.coordinates.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#355E4B] hover:underline"
                          >
                            Map <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.section>

            {/* Recent Complaints */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-[#FFFDF9] rounded-2xl shadow-sm border border-[#E8DCC8]/70 p-5 sm:p-7"
            >

              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-[#513B32]">
                    {t('recentComplaints')}
                  </h2>

                  <p className="text-sm text-[#8B776C] mt-1">
                    {t('latestComplaintUpdates')}
                  </p>
                </div>

                <Link
                  to="/my-complaints"
                  className="text-sm font-semibold text-[#355E4B] hover:underline flex items-center gap-1"
                >
                  {t('viewAll')}
                  <ArrowRight size={16} />
                </Link>
              </div>

              {recentComplaints.length > 0 ? (
                <>
                  {/* Mobile Cards */}
                  <div className="space-y-4 md:hidden">
                    {recentComplaints.map((complaint) => (
                      <div
                        key={complaint._id}
                        className="border border-[#E8DCC8] rounded-xl p-4"
                      >
                        <div className="flex justify-between items-center mb-3 gap-2">
                          <span className="font-bold text-[#355E4B] text-sm">
                            {complaint.trackingId}
                          </span>

                          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusStyle(complaint.status)}`}>
                            {getStatusLabel(complaint.status)}
                          </span>
                        </div>

                        <h3 className="font-semibold text-[#513B32]">
                          {complaint.title}
                        </h3>

                        <p className="text-xs text-[#8B776C] mt-2">
                          {formatDate(complaint.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-[#E8DCC8] text-[#8B776C] text-sm">
                          <th className="py-4 font-semibold">{t('complaintId')}</th>
                          <th className="py-4 font-semibold">{t('subject')}</th>
                          <th className="py-4 font-semibold">{t('date')}</th>
                          <th className="py-4 font-semibold">{t('status')}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentComplaints.map((complaint) => (
                          <tr
                            key={complaint._id}
                            className="border-b border-[#F0E8DE] last:border-0 hover:bg-[#FFF3E6]/60 transition"
                          >
                            <td className="py-5 font-semibold text-[#355E4B]">
                              {complaint.trackingId}
                            </td>

                            <td className="py-5 text-[#513B32] font-medium">
                              {complaint.title}
                            </td>

                            <td className="py-5 text-sm text-[#8B776C]">
                              {formatDate(complaint.createdAt)}
                            </td>

                            <td className="py-5">
                              <span className={`inline-block text-xs font-semibold px-3 py-2 rounded-full ${getStatusStyle(complaint.status)}`}>
                                {getStatusLabel(complaint.status)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center">
                  <ClipboardList
                    size={45}
                    className="mx-auto mb-4 text-[#B9C9D8]"
                  />

                  <h3 className="text-lg font-bold text-[#513B32]">
                    {t('noComplaintsYet')}
                  </h3>

                  <p className="mt-2 text-sm text-[#8B776C]">
                    {t('firstComplaintMessage')}
                  </p>

                  <Link
                    to="/submit-complaint"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-5 py-3 font-semibold text-white"
                  >
                    <FilePlus2 size={18} />
                    {t('submitComplaint')}
                  </Link>
                </div>
              )}
            </motion.section>
          </>
        )}

        {/* Bottom Note */}
        <div className="mt-7 text-center text-sm text-[#A28D80]">
          {t('madeForCommunity')}
        </div>

      </main>
    </div>
  );
}

export default UserDashboard;