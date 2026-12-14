import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import {
  User,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

import civicCareLogo from '../assets/images/civiccare - logo.png';
import registerCharacter from '../assets/images/register-character.jpg';
import { API_URL } from '../config/api';
import GoogleAuthButton from '../components/GoogleAuthButton';

function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: ''
  });

  // Wake up Render backend while user fills registration form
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

    if (formData.password !== formData.confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.mobile)) {
      setError(t('invalidMobile'));
      return;
    }

    if (formData.password.length < 6) {
      setError(t('passwordLength'));
      return;
    }

    try {
      setLoading(true);

      const payload = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.mobile,
          password: formData.password
        })
      };

      let response;
      try {
        response = await fetch(`${API_URL}/auth/register`, payload);
      } catch (firstErr) {
        if (firstErr instanceof TypeError) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          response = await fetch(`${API_URL}/auth/register`, payload);
        } else {
          throw firstErr;
        }
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('registrationFailed'));
      }

      alert(t('registrationSuccess'));
      navigate('/login');

    } catch (err) {
      console.error('Registration Error:', err);

      if (err instanceof TypeError) {
        setError(t('serverError'));
      } else {
        setError(err.message || t('registrationError'));
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FFF3E6] px-4 py-12">

      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-[#C8D9D0]/60 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-[#F4B8A4]/40 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative grid w-full max-w-6xl overflow-hidden rounded-[35px] bg-[#FFFDF9] shadow-2xl md:grid-cols-2"
      >

        {/* LEFT SECTION */}

        <div className="relative flex flex-col justify-center overflow-hidden bg-[#C8D9D0] p-8 md:p-12">

          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/30" />

          <div className="relative z-10">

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

            <div className="my-12 text-center">

              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="mx-auto flex h-44 w-44 items-center justify-center overflow-hidden rounded-full border-4 border-[#FFFDF9] bg-[#FFFDF9] shadow-xl"
              >
                <img
                  src={registerCharacter}
                  alt="CivicCare Register Character"
                  className="h-full w-full object-cover"
                />
              </motion.div>

              <h1 className="mt-9 text-3xl font-extrabold leading-tight text-[#355E4B] md:text-4xl">
                {t('positiveChangeTitle')}
              </h1>

              <p className="mt-5 leading-8 text-[#513B32]">
                {t('registerIntro')}
              </p>

            </div>

            <div className="space-y-4 rounded-2xl bg-white/60 p-5">

              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-[#355E4B]" size={21} />
                <p className="text-sm font-semibold text-[#513B32]">
                  {t('easyComplaint')}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-[#355E4B]" size={21} />
                <p className="text-sm font-semibold text-[#513B32]">
                  {t('trackComplaints')}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-[#355E4B]" size={21} />
                <p className="text-sm font-semibold text-[#513B32]">
                  {t('stayUpdated')}
                </p>
              </div>

            </div>

          </div>
        </div>

        {/* RIGHT SECTION */}

        <div className="p-7 md:p-12">

          <div className="mb-8">

            <div className="mb-5 inline-flex rounded-2xl bg-[#F4B8A4]/40 p-4 text-[#A96550]">
              <Sparkles size={30} />
            </div>

            <h2 className="text-3xl font-extrabold text-[#355E4B]">
              {t('createAccount')}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#927F73]">
              {t('registerDescription')}
            </p>

          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* FULL NAME */}

            <div>
              <label className="mb-2 block text-sm font-bold text-[#513B32]">
                {t('fullName')}
              </label>

              <div className="relative">
                <User
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9D8F]"
                />

                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder={t('enterFullName')}
                  required
                  maxLength="80"
                  className="w-full rounded-2xl border border-[#E9E3D9] bg-[#FFF3E6]/60 py-4 pl-12 pr-4 text-[#513B32] outline-none transition focus:border-[#6F9A7D] focus:ring-2 focus:ring-[#C8D9D0]"
                />
              </div>
            </div>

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

            {/* MOBILE */}

            <div>
              <label className="mb-2 block text-sm font-bold text-[#513B32]">
                {t('mobile')}
              </label>

              <div className="relative">
                <Phone
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9D8F]"
                />

                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder={t('enterMobile')}
                  pattern="[0-9]{10}"
                  maxLength="10"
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
                  placeholder={t('createPassword')}
                  minLength="6"
                  required
                  className="w-full rounded-2xl border border-[#E9E3D9] bg-[#FFF3E6]/60 py-4 pl-12 pr-14 text-[#513B32] outline-none transition focus:border-[#6F9A7D] focus:ring-2 focus:ring-[#C8D9D0]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t('hidePassword') : t('showPassword')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6F9A7D]"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}

            <div>
              <label className="mb-2 block text-sm font-bold text-[#513B32]">
                {t('confirmPassword')}
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9D8F]"
                />

                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t('confirmYourPassword')}
                  required
                  className="w-full rounded-2xl border border-[#E9E3D9] bg-[#FFF3E6]/60 py-4 pl-12 pr-14 text-[#513B32] outline-none transition focus:border-[#6F9A7D] focus:ring-2 focus:ring-[#C8D9D0]"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? t('hidePassword') : t('showPassword')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6F9A7D]"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* CREATE ACCOUNT BUTTON */}

            <motion.button
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.97 }}
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-[#355E4B] py-4 font-bold text-white shadow-lg transition hover:bg-[#294938] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? t('creatingAccount') : t('createAccount')}

              {!loading && <ArrowRight size={20} />}
            </motion.button>

          </form>

          <GoogleAuthButton onError={setError} />

          {/* LOGIN LINK */}

          <div className="mt-8 border-t border-[#E9E3D9] pt-7 text-center">

            <p className="text-sm text-[#927F73]">
              {t('alreadyHaveAccount')}
            </p>

            <Link
              to="/login"
              className="mt-3 inline-block font-extrabold text-[#355E4B] hover:text-[#A96550] hover:underline"
            >
              {t('loginToYourAccount')} →
            </Link>

          </div>

        </div>

      </motion.div>
    </div>
  );
}

export default Register;