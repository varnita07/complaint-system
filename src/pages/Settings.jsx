import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Settings as SettingsIcon,
  Globe,
  Bell,
  ShieldCheck,
  User,
  Lock,
  Save,
  ArrowLeft,
  Mail,
  Smartphone,
  Eye,
  EyeOff,
  KeyRound,
  RotateCcw,
  LoaderCircle
} from 'lucide-react';

import { API_URL } from '../config/api';

const PROFILE_API = `${API_URL}/profile`;

const DEFAULT_NOTIFICATIONS = {
  email: true,
  complaintUpdates: true,
  announcements: false
};

export default function Settings() {
  const { i18n } = useTranslation();

  const [language, setLanguage] = useState(
    i18n.language?.startsWith('hi') ? 'hi' : 'en'
  );

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('civiccare_notifications');

      return saved
        ? { ...DEFAULT_NOTIFICATIONS, ...JSON.parse(saved) }
        : DEFAULT_NOTIFICATIONS;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  });

  const [userInfo, setUserInfo] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('civiccare_currentUser') || '{}') || {}
      );
    } catch {
      return {};
    }
  });

  const [savingSettings, setSavingSettings] = useState(false);
  const [message, setMessage] = useState('');
  const [settingsError, setSettingsError] = useState('');

  // Change Password State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const isHindi = language.startsWith('hi');
  const isAdmin = userInfo.role === 'admin';
  const dashboardPath = isAdmin ? '/admin-dashboard' : '/user-dashboard';

  // Fetch latest profile & settings from backend
  useEffect(() => {
    const fetchSettings = async () => {
      const token = localStorage.getItem('civiccare_token');
      if (!token) return;

      try {
        const response = await fetch(`${PROFILE_API}/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok || !data.user) return;

        const fetchedUser = data.user;
        setUserInfo((prevUser) => {
          const mergedUser = {
            ...prevUser,
            ...fetchedUser
          };

          localStorage.setItem(
            'civiccare_currentUser',
            JSON.stringify(mergedUser)
          );

          return mergedUser;
        });

        if (fetchedUser.settings) {
          const serverLang = fetchedUser.settings.language;
          if (serverLang === 'hi' || serverLang === 'en') {
            setLanguage(serverLang);
            await i18n.changeLanguage(serverLang);
            localStorage.setItem('civiccare_language', serverLang);
          }

          if (fetchedUser.settings.notifications) {
            const nextNotifications = {
              ...DEFAULT_NOTIFICATIONS,
              ...fetchedUser.settings.notifications
            };
            setNotifications(nextNotifications);
            localStorage.setItem(
              'civiccare_notifications',
              JSON.stringify(nextNotifications)
            );
          }
        }
      } catch {
        // Fallback silently to localStorage values when offline
      }
    };

    fetchSettings();
  }, [i18n]);

  const toggleNotification = (key) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key]
    }));

    setMessage('');
    setSettingsError('');
  };

  const changeLanguage = async (value) => {
    const normalized = value.startsWith('hi') ? 'hi' : 'en';
    setLanguage(normalized);
    await i18n.changeLanguage(normalized);
    localStorage.setItem('civiccare_language', normalized);
    setMessage('');
    setSettingsError('');
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    setMessage('');
    setSettingsError('');

    const normalizedLanguage = language.startsWith('hi') ? 'hi' : 'en';

    localStorage.setItem(
      'civiccare_notifications',
      JSON.stringify(notifications)
    );
    localStorage.setItem('civiccare_language', normalizedLanguage);

    const token = localStorage.getItem('civiccare_token');

    if (token) {
      try {
        const response = await fetch(`${PROFILE_API}/settings`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            language: normalizedLanguage,
            notifications
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to save settings');
        }
      } catch (err) {
        if (!(err instanceof TypeError)) {
          setSettingsError(
            err.message ||
              (isHindi
                ? 'सेटिंग्स सर्वर पर सेव नहीं हो सकीं।'
                : 'Unable to save settings on server.')
          );
          setSavingSettings(false);
          return;
        }
      }
    }

    setMessage(
      isHindi
        ? 'आपकी सेटिंग्स सफलतापूर्वक सेव हो गई हैं!'
        : 'Your settings have been saved successfully!'
    );
    setSavingSettings(false);
  };

  const resetDefaults = async () => {
    setNotifications(DEFAULT_NOTIFICATIONS);
    await changeLanguage('en');
    localStorage.setItem(
      'civiccare_notifications',
      JSON.stringify(DEFAULT_NOTIFICATIONS)
    );
    setMessage(
      'Settings reset to defaults. Click Save Settings to sync with your account.'
    );
    setSettingsError('');
  };

  const handlePasswordInput = (e) => {
    setPasswordForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setPasswordMessage('');
    setPasswordError('');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordError('');

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError(
        isHindi
          ? 'कृपया सभी पासवर्ड फ़ील्ड भरें।'
          : 'Please fill in all password fields.'
      );
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError(
        isHindi
          ? 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
          : 'New password must be at least 6 characters long.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        isHindi
          ? 'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते!'
          : 'New password and confirm password do not match!'
      );
      return;
    }

    const token = localStorage.getItem('civiccare_token');
    if (!token) {
      setPasswordError(
        isHindi ? 'कृपया दोबारा लॉगिन करें।' : 'Please login again.'
      );
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch(`${PROFILE_API}/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to change password');
      }

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      setPasswordMessage(
        isHindi
          ? 'पासवर्ड सफलतापूर्वक बदल दिया गया!'
          : 'Password changed successfully!'
      );
    } catch (err) {
      setPasswordError(
        err.message ||
          (isHindi
            ? 'पासवर्ड बदलने में त्रुटि हुई।'
            : 'Failed to change password.')
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const notificationOptions = [
    {
      key: 'email',
      title: isHindi ? 'ईमेल नोटिफिकेशन' : 'Email Notifications',
      description: isHindi
        ? 'ईमेल के माध्यम से अपडेट प्राप्त करें।'
        : 'Receive updates through email.',
      icon: Mail
    },
    {
      key: 'complaintUpdates',
      title: isHindi ? 'शिकायत अपडेट' : 'Complaint Updates',
      description: isHindi
        ? 'शिकायत के स्टेटस में बदलाव की जानकारी पाएं।'
        : 'Get notified about complaint status changes.',
      icon: Bell
    },
    {
      key: 'announcements',
      title: isHindi ? 'महत्वपूर्ण घोषणाएं' : 'Announcements',
      description: isHindi
        ? 'CivicCare की महत्वपूर्ण घोषणाएं प्राप्त करें।'
        : 'Receive important CivicCare announcements.',
      icon: Smartphone
    }
  ];

  const displayName = userInfo.name || userInfo.fullName || 'Not available';
  const displayEmail = userInfo.email || 'Not available';

  return (
    <div className="min-h-screen bg-[#FFF3E6] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Page Header */}
        <div className="mb-8">
          <Link
            to={dashboardPath}
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#355E4B] hover:underline"
          >
            <ArrowLeft size={18} />
            {isHindi ? 'डैशबोर्ड पर वापस जाएं' : 'Back to Dashboard'}
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#DCE8DF] p-3">
              <SettingsIcon size={28} className="text-[#355E4B]" />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-[#513B32]">
                {isHindi ? 'सेटिंग्स' : 'Settings'}
              </h1>

              <p className="mt-1 text-sm text-[#806B60]">
                {isHindi
                  ? 'अपने अकाउंट की सेटिंग्स मैनेज करें।'
                  : 'Manage your CivicCare account preferences.'}
              </p>
            </div>
          </div>
        </div>

        {/* Account Information */}
        <section className="mb-6 rounded-2xl border border-[#EADBCB] bg-[#FFFDF9] p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[#DCE8DF] p-3">
              <User size={23} className="text-[#355E4B]" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#513B32]">
                {isHindi ? 'अकाउंट जानकारी' : 'Account Information'}
              </h2>

              <p className="text-sm text-[#806B60]">
                {isHindi ? 'आपकी प्रोफाइल जानकारी' : 'Your profile information'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#FFF3E6] p-4">
              <p className="text-sm text-[#806B60]">
                {isHindi ? 'नाम' : 'Name'}
              </p>

              <p className="mt-1 font-semibold text-[#513B32]">
                {displayName}
              </p>
            </div>

            <div className="rounded-xl bg-[#FFF3E6] p-4">
              <p className="text-sm text-[#806B60]">
                {isHindi ? 'ईमेल' : 'Email'}
              </p>

              <p className="mt-1 break-all font-semibold text-[#513B32]">
                {displayEmail}
              </p>
            </div>

            <div className="rounded-xl bg-[#FFF3E6] p-4">
              <p className="text-sm text-[#806B60]">
                {isHindi ? 'भूमिका' : 'Role'}
              </p>

              <p className="mt-1 font-semibold capitalize text-[#355E4B]">
                {isAdmin
                  ? isHindi
                    ? 'एडमिन'
                    : 'Admin'
                  : isHindi
                    ? 'नागरिक (यूज़र)'
                    : 'Citizen (User)'}
              </p>
            </div>
          </div>

          <Link
            to="/profile"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#355E4B] px-5 py-2.5 font-semibold text-white transition hover:bg-[#294A3A]"
          >
            <User size={17} />
            {isHindi ? 'प्रोफाइल एडिट करें' : 'Edit Profile'}
          </Link>
        </section>

        {/* Language Settings */}
        <section className="mb-6 rounded-2xl border border-[#EADBCB] bg-[#FFFDF9] p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[#F8E6C9] p-3">
              <Globe size={23} className="text-[#9A6B32]" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#513B32]">
                {isHindi ? 'भाषा सेटिंग्स' : 'Language Settings'}
              </h2>

              <p className="text-sm text-[#806B60]">
                {isHindi
                  ? 'अपनी पसंदीदा भाषा चुनें।'
                  : 'Choose your preferred language.'}
              </p>
            </div>
          </div>

          <select
            value={language.startsWith('hi') ? 'hi' : 'en'}
            onChange={(event) => changeLanguage(event.target.value)}
            aria-label={isHindi ? 'भाषा चुनें' : 'Select language'}
            className="w-full max-w-sm rounded-xl border border-[#D8C8B8] bg-white px-4 py-3 text-[#513B32] outline-none focus:border-[#355E4B]"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
          </select>
        </section>

        {/* Notification Settings */}
        <section className="mb-6 rounded-2xl border border-[#EADBCB] bg-[#FFFDF9] p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#F5DFDA] p-3">
              <Bell size={23} className="text-[#A34D3D]" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#513B32]">
                {isHindi ? 'नोटिफिकेशन सेटिंग्स' : 'Notification Settings'}
              </h2>

              <p className="text-sm text-[#806B60]">
                {isHindi
                  ? 'अपने नोटिफिकेशन की प्राथमिकताएं चुनें।'
                  : 'Manage your notification preferences.'}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {notificationOptions.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 border-b border-[#EEE3D8] pb-5 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-[#F7EFE7] p-2">
                      <Icon size={20} className="text-[#355E4B]" />
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#513B32]">
                        {item.title}
                      </h3>

                      <p className="text-sm text-[#806B60]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications[item.key]}
                    aria-label={item.title}
                    onClick={() => toggleNotification(item.key)}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      notifications[item.key]
                        ? 'bg-[#355E4B]'
                        : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                        notifications[item.key]
                          ? 'left-6'
                          : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Save Preferences Bar */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={saveSettings}
            disabled={savingSettings}
            className="inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-7 py-3 font-semibold text-white shadow-md transition hover:bg-[#294A3A] disabled:opacity-60"
          >
            {savingSettings ? (
              <LoaderCircle size={19} className="animate-spin" />
            ) : (
              <Save size={19} />
            )}
            {savingSettings
              ? isHindi
                ? 'सेव हो रहा है...'
                : 'Saving...'
              : isHindi
                ? 'सेटिंग्स सेव करें'
                : 'Save Settings'}
          </button>

          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D8C8B8] bg-[#FFFDF9] px-5 py-3 font-semibold text-[#513B32] transition hover:bg-[#F7EFE7]"
          >
            <RotateCcw size={17} />
            {isHindi ? 'डिफ़ॉल्ट पर रीसेट करें' : 'Reset to Defaults'}
          </button>

          {message && (
            <p className="font-medium text-[#355E4B]" role="status">
              {message}
            </p>
          )}

          {settingsError && (
            <p className="font-medium text-red-600" role="alert">
              {settingsError}
            </p>
          )}
        </div>

        {/* Security & Change Password */}
        <section className="mb-6 rounded-2xl border border-[#EADBCB] bg-[#FFFDF9] p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#DCE8DF] p-3">
                <ShieldCheck size={23} className="text-[#355E4B]" />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#513B32]">
                  {isHindi ? 'सुरक्षा और पासवर्ड' : 'Security & Password'}
                </h2>

                <p className="text-sm text-[#806B60]">
                  {isHindi
                    ? 'अपना पासवर्ड अपडेट करें और अकाउंट सुरक्षित रखें।'
                    : 'Update your password and keep your account secure.'}
                </p>
              </div>
            </div>

            <Link
              to="/forgot-password"
              className="inline-flex items-center gap-2 rounded-lg border border-[#355E4B] px-4 py-2 text-sm font-semibold text-[#355E4B] transition hover:bg-[#DCE8DF]"
            >
              <Lock size={16} />
              {isHindi ? 'OTP से रीसेट करें' : 'Reset via OTP'}
            </Link>
          </div>

          <form onSubmit={handlePasswordChange} className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#513B32]">
                {isHindi ? 'वर्तमान पासवर्ड' : 'Current Password'}
              </label>

              <div className="relative">
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordInput}
                  placeholder={isHindi ? 'वर्तमान पासवर्ड दर्ज करें' : 'Enter current password'}
                  className="w-full rounded-xl border border-[#D8C8B8] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#513B32] outline-none focus:border-[#355E4B]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords((p) => ({ ...p, current: !p.current }))
                  }
                  aria-label="Toggle current password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#806B60]"
                >
                  {showPasswords.current ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#513B32]">
                {isHindi ? 'नया पासवर्ड' : 'New Password'}
              </label>

              <div className="relative">
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordInput}
                  placeholder={isHindi ? 'नया पासवर्ड दर्ज करें' : 'Enter new password'}
                  className="w-full rounded-xl border border-[#D8C8B8] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#513B32] outline-none focus:border-[#355E4B]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords((p) => ({ ...p, new: !p.new }))
                  }
                  aria-label="Toggle new password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#806B60]"
                >
                  {showPasswords.new ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#513B32]">
                {isHindi ? 'नए पासवर्ड की पुष्टि करें' : 'Confirm New Password'}
              </label>

              <div className="relative">
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordInput}
                  placeholder={isHindi ? 'पासवर्ड दोबारा दर्ज करें' : 'Re-enter new password'}
                  className="w-full rounded-xl border border-[#D8C8B8] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#513B32] outline-none focus:border-[#355E4B]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))
                  }
                  aria-label="Toggle confirm password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#806B60]"
                >
                  {showPasswords.confirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="sm:col-span-3 flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={changingPassword}
                className="inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#294A3A] disabled:opacity-60"
              >
                {changingPassword ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <KeyRound size={17} />
                )}
                {changingPassword
                  ? isHindi
                    ? 'अपडेट हो रहा है...'
                    : 'Updating Password...'
                  : isHindi
                    ? 'पासवर्ड बदलें'
                    : 'Change Password'}
              </button>

              {passwordMessage && (
                <p className="text-sm font-medium text-[#355E4B]" role="status">
                  {passwordMessage}
                </p>
              )}

              {passwordError && (
                <p className="text-sm font-medium text-red-600" role="alert">
                  {passwordError}
                </p>
              )}
            </div>
          </form>
        </section>

      </div>
    </div>
  );
}
