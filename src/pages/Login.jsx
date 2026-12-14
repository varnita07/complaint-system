import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  User,
  Sparkles
} from 'lucide-react';

import civicCareLogo from '../assets/images/civiccare - logo.png';
import loginCharacter from '../assets/images/login-character.jpg';
import { API_URL } from '../config/api';
import GoogleAuthButton from '../components/GoogleAuthButton';

function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'User'
  });

  // Wake up Render backend while user enters credentials
  useEffect(() => {
    fetch(`${API_URL}/health`).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);

      const payload = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password
        })
      };

      let response;
      try {
        response = await fetch(`${API_URL}/auth/login`, payload);
      } catch (firstErr) {
        if (firstErr instanceof TypeError) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          response = await fetch(`${API_URL}/auth/login`, payload);
        } else {
          throw firstErr;
        }
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid Email or Password.');
      }

      const token = data.token || data.data?.token;
      const loggedInUser = data.user || data.data?.user;

      if (!token || !loggedInUser) {
        throw new Error(
          'Invalid login response from server. Please check backend login API.'
        );
      }

      const actualRole = loggedInUser.role?.toLowerCase();

      if (formData.role === 'Admin' && actualRole !== 'admin') {
        throw new Error('This account does not have Admin permission.');
      }

      if (formData.role === 'User' && actualRole !== 'user') {
        throw new Error('Please select Admin to login with this account.');
      }

      const currentUser = {
        id: loggedInUser._id || loggedInUser.id,
        fullName: loggedInUser.name || loggedInUser.fullName,
        email: loggedInUser.email,
        mobile: loggedInUser.phone || loggedInUser.mobile || '',
        role: actualRole
      };

      localStorage.setItem('civiccare_token', token);

      localStorage.setItem(
        'civiccare_currentUser',
        JSON.stringify(currentUser)
      );

      alert(
        actualRole === 'admin'
          ? t('adminLoginSuccess')
          : t('loginSuccess')
      );

      if (actualRole === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/user-dashboard');
      }

    } catch (err) {
      console.error('Login Error:', err);

      if (err instanceof TypeError) {
        setError(t('serverError'));
      } else {
        setError(err.message || t('loginError'));
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FFF3E6] px-4 py-14">

      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#C8D9D0]/60 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-[#F4B8A4]/40 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative grid w-full max-w-5xl overflow-hidden rounded-[35px] bg-[#FFFDF9] shadow-2xl md:grid-cols-2"
      >

        {/* LEFT SIDE */}

        <div className="relative flex flex-col justify-center overflow-hidden bg-[#C8D9D0] p-8 md:p-12">

          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/30" />

          <div className="relative z-10">

            {/* CIVICCARE LOGO */}

            <div className="inline-flex items-center gap-4 rounded-2xl bg-white/80 p-4 shadow-md">

              <img
                src={civicCareLogo}
                alt="CivicCare Logo"
                className="h-24 w-24 object-contain"
              />

              <div>
                <h2 className="text-2xl font-extrabold text-[#355E4B]">
                  CivicCare
                </h2>

                <p className="mt-1 text-xs font-medium text-[#78665D]">
                  Your Voice, Our Responsibility
                </p>

                <p className="mt-2 text-xs font-semibold text-[#A96550]">
                  A Better Community Together
                </p>
              </div>

            </div>

            {/* WELCOME CONTENT */}

            <div className="my-12 text-center">

              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="mx-auto flex h-44 w-44 items-center justify-center overflow-hidden rounded-full border-4 border-[#FFFDF9] bg-[#FFFDF9] shadow-xl"
              >
                <img
                  src={loginCharacter}
                  alt="CivicCare Welcome Character"
                  className="h-full w-full object-cover"
                />
              </motion.div>

              <h1 className="mt-9 text-3xl font-extrabold leading-tight text-[#355E4B] md:text-4xl">
                {t('welcomeCommunity')}
              </h1>

              <p className="mt-5 leading-8 text-[#513B32]">
                {t('loginIntro')}
              </p>

            </div>

            {/* BOTTOM MESSAGE */}

            <div className="rounded-2xl bg-white/60 p-5">

              <div className="flex items-center gap-3">

                <Sparkles className="text-[#A96550]" size={23} />

                <p className="text-sm font-semibold text-[#513B32]">
                  {t('positiveChange')}
                </p>

              </div>

            </div>

          </div>
        </div>

        {/* RIGHT SIDE LOGIN FORM */}

        <div className="p-7 md:p-12">

          <div className="mb-9">

            <div className="mb-5 inline-flex rounded-2xl bg-[#F4B8A4]/40 p-4 text-[#A96550]">
              <LockKeyhole size={30} />
            </div>

            <h2 className="text-3xl font-extrabold text-[#355E4B]">
              {t('welcomeBack')}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#927F73]">
              {t('loginDescription')}
            </p>

          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* EMAIL */}

            <div>
              <label className="mb-2 block text-sm font-bold text-[#513B32]">
                {t('email')}
              </label>

              <div className="relative">

                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9D8F]"
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t('enterEmail')}
                  required
                  className="w-full rounded-2xl border border-[#E9E3D9] bg-[#FFF3E6]/60 py-4 pl-12 pr-4 text-[#513B32] outline-none transition focus:border-[#6F9A7D] focus:ring-2 focus:ring-[#C8D9D0]"
                />

              </div>
            </div>

            {/* PASSWORD */}

            <div>
              <label className="mb-2 block text-sm font-bold text-[#513B32]">
                {t('password')}
              </label>

              <div className="relative">

                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9D8F]"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t('enterPassword')}
                  required
                  className="w-full rounded-2xl border border-[#E9E3D9] bg-[#FFF3E6]/60 py-4 pl-12 pr-14 text-[#513B32] outline-none transition focus:border-[#6F9A7D] focus:ring-2 focus:ring-[#C8D9D0]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? t('hidePassword')
                      : t('showPassword')
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6F9A7D]"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>

              </div>
            </div>

            {/* ROLE */}

            <div>
              <label className="mb-2 block text-sm font-bold text-[#513B32]">
                {t('loginAs')}
              </label>

              <div className="relative">

                <User
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9D8F]"
                />

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full appearance-none rounded-2xl border border-[#E9E3D9] bg-[#FFF3E6]/60 py-4 pl-12 pr-4 text-[#513B32] outline-none focus:border-[#6F9A7D] focus:ring-2 focus:ring-[#C8D9D0]"
                >
                  <option value="User">{t('user')}</option>
                  <option value="Admin">{t('admin')}</option>
                </select>

              </div>
            </div>

            {/* REMEMBER AND FORGOT PASSWORD */}

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">

              <label className="flex items-center gap-2 text-[#78665D]">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#355E4B]"
                />
                {t('rememberMe')}
              </label>

              <Link
                to="/forgot-password"
                className="font-semibold text-[#355E4B] hover:underline"
              >
                {t('forgotPassword')}
              </Link>

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* LOGIN BUTTON */}

            <motion.button
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.97 }}
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-[#355E4B] py-4 font-bold text-white shadow-lg transition hover:bg-[#294938] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? t('loggingIn') : t('loginAccount')}

              {!loading && <ArrowRight size={20} />}

            </motion.button>

          </form>

          <GoogleAuthButton onError={setError} />

          {/* REGISTER LINK */}

          <div className="mt-8 border-t border-[#E9E3D9] pt-7 text-center">

            <p className="text-sm text-[#927F73]">
              {t('noAccount')}
            </p>

            <Link
              to="/register"
              className="mt-3 inline-block font-extrabold text-[#355E4B] hover:text-[#A96550] hover:underline"
            >
              {t('createAccount')} →
            </Link>

          </div>

        </div>

      </motion.div>
    </div>
  );
}

export default Login;