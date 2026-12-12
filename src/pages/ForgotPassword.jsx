import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Send,
  RefreshCw
} from 'lucide-react';

import { API_URL as API_BASE } from '../config/api';

const API_URL = `${API_BASE}/auth`;

function ForgotPassword() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setError('');
    setSuccess('');
  };

  // SEND OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();

    const email = formData.email.trim().toLowerCase();

    if (!email) {
      setError(t('fpEnterEmail'));
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const response = await fetch(
        `${API_URL}/forgot-password/send-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('fpSendFailed'));
      }

      setFormData((prev) => ({
        ...prev,
        email
      }));

      setStep(2);

      setSuccess(t('fpOtpSent'));

    } catch (err) {
      setError(err.message || t('somethingWentWrong'));
    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP AND RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();

    const { email, otp, newPassword, confirmPassword } = formData;

    if (!otp || !newPassword || !confirmPassword) {
      setError(t('fpFillFields'));
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError(t('fpValidOtp'));
      return;
    }

    if (newPassword.length < 8) {
      setError(t('fpPasswordLength'));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t('fpPasswordMismatch'));
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const response = await fetch(
        `${API_URL}/forgot-password/reset`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            otp,
            newPassword
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('fpPasswordResetFailed'));
      }

      setSuccess(t('fpResetSuccess'));

      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      setError(err.message || t('fpResetFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF3E6] flex items-center justify-center px-4 py-12">

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#FFFDF9] rounded-3xl shadow-xl p-7 sm:p-9 border border-[#F4B8A4]/40"
      >

        {/* Header */}
        <div className="text-center mb-8">

          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#C8D9D0] flex items-center justify-center mb-4">
            <ShieldCheck size={35} className="text-[#355E4B]" />
          </div>

          <h1 className="text-3xl font-bold text-[#513B32]">
            {t('fpTitle')}
          </h1>

          <p className="text-[#806B60] mt-2 text-sm">
            {step === 1
              ? t('fpEmailDescription')
              : t('fpOtpDescription')}
          </p>

        </div>

        {/* STEP 1: SEND OTP */}
        {step === 1 ? (

          <form onSubmit={handleSendOtp} className="space-y-5">

            <div>

              <label className="block text-sm font-semibold text-[#513B32] mb-2">
                {t('fpRegisteredEmail')}
              </label>

              <div className="relative">

                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58D7F]"
                  size={19}
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t('fpEmailPlaceholder')}
                  required
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#E8D8CB] bg-white outline-none focus:border-[#355E4B]"
                />

              </div>

            </div>

            {error && (
              <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl">
                {error}
              </p>
            )}

            {success && (
              <p className="text-green-700 text-sm bg-green-50 p-3 rounded-xl">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#355E4B] hover:bg-[#294B3B] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            >

              {loading ? (

                <>
                  <RefreshCw size={18} className="animate-spin" />
                  {t('fpSendingOtp')}
                </>

              ) : (

                <>
                  <Send size={18} />
                  {t('fpSendOtp')}
                </>

              )}

            </button>

          </form>

        ) : (

          /* STEP 2: VERIFY OTP AND RESET PASSWORD */
          <form onSubmit={handleResetPassword} className="space-y-5">

            <div className="bg-[#EAF2ED] p-3 rounded-xl text-sm text-[#355E4B]">
              {t('fpOtpRequested')} <strong>{formData.email}</strong>
            </div>

            {/* OTP */}
            <div>

              <label className="block text-sm font-semibold text-[#513B32] mb-2">
                {t('fpOtpLabel')}
              </label>

              <div className="relative">

                <KeyRound
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58D7F]"
                  size={19}
                />

                <input
                  type="text"
                  name="otp"
                  value={formData.otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);

                    setFormData((prev) => ({
                      ...prev,
                      otp: value
                    }));

                    setError('');
                  }}
                  placeholder={t('fpOtpPlaceholder')}
                  maxLength={6}
                  required
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#E8D8CB] bg-white outline-none focus:border-[#355E4B] tracking-widest"
                />

              </div>

            </div>

            {/* New Password */}
            <div>

              <label className="block text-sm font-semibold text-[#513B32] mb-2">
                {t('fpNewPassword')}
              </label>

              <div className="relative">

                <LockKeyhole
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58D7F]"
                  size={19}
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder={t('fpNewPasswordPlaceholder')}
                  required
                  className="w-full pl-12 pr-12 py-3 rounded-xl border border-[#E8D8CB] bg-white outline-none focus:border-[#355E4B]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A58D7F]"
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>

              </div>

            </div>

            {/* Confirm Password */}
            <div>

              <label className="block text-sm font-semibold text-[#513B32] mb-2">
                {t('fpConfirmPassword')}
              </label>

              <div className="relative">

                <KeyRound
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58D7F]"
                  size={19}
                />

                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t('fpConfirmPasswordPlaceholder')}
                  required
                  className="w-full pl-12 pr-12 py-3 rounded-xl border border-[#E8D8CB] bg-white outline-none focus:border-[#355E4B]"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A58D7F]"
                >
                  {showConfirmPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>

              </div>

            </div>

            {/* Error */}
            {error && (
              <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl">
                {error}
              </p>
            )}

            {/* Success */}
            {success && (
              <p className="text-green-700 text-sm bg-green-50 p-3 rounded-xl flex items-center gap-2">
                <CheckCircle2 size={18} />
                {success}
              </p>
            )}

            {/* Reset Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#355E4B] hover:bg-[#294B3B] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            >

              {loading ? (

                <>
                  <RefreshCw size={18} className="animate-spin" />
                  {t('fpResetting')}
                </>

              ) : (

                t('fpVerifyReset')

              )}

            </button>

            {/* Change Email */}
            <button
              type="button"
              onClick={() => {
                setStep(1);

                setFormData((prev) => ({
                  ...prev,
                  otp: '',
                  newPassword: '',
                  confirmPassword: ''
                }));

                setError('');
                setSuccess('');
              }}
              className="w-full text-sm text-[#355E4B] font-semibold hover:underline"
            >
              <ArrowLeft size={15} className="inline mr-1" />
              {t('fpChangeEmail')}
            </button>

          </form>

        )}

        {/* Back to Login */}
        <div className="text-center mt-6">

          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-[#355E4B] font-semibold hover:underline"
          >
            <ArrowLeft size={17} />
            {t('fpBackToLogin')}
          </Link>

        </div>

      </motion.div>

    </div>
  );
}

export default ForgotPassword;