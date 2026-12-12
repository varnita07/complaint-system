import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import {
  User,
  Mail,
  Phone,
  Pencil,
  Save,
  X,
  ArrowLeft,
  ShieldCheck,
  CalendarDays,
  Camera,
  Trash2,
  LoaderCircle
} from 'lucide-react';

import { API_URL, BACKEND_URL as SERVER_URL } from '../config/api';

const API_BASE = `${API_URL}/profile`;

function Profile() {
  const { t, i18n } = useTranslation();

  const currentUser = JSON.parse(
    localStorage.getItem('civiccare_currentUser') || 'null'
  );

  const isAdmin = currentUser?.role === 'admin';
  const token = localStorage.getItem('civiccare_token');
  const isHindi = i18n.language.startsWith('hi');

  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    mobile: '',
    createdAt: '',
    profilePhoto: ''
  });

  const [originalProfile, setOriginalProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [error, setError] = useState('');

  const photoUrl = profile.profilePhoto
    ? profile.profilePhoto.startsWith('http')
      ? profile.profilePhoto
      : `${SERVER_URL}${profile.profilePhoto}`
    : '';

  // Fetch Profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        setError(t('pleaseLoginProfile'));
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE}/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || t('unableToFetchComplaints'));
        }

        const userData = data.user || data.profile || data.data?.user || data.data;

        if (!userData || !userData.email) {
          throw new Error(t('invalidProfileResponse'));
        }

        const formattedProfile = {
          name: userData.name || '',
          email: userData.email || '',
          mobile: userData.phone || '',
          createdAt: userData.createdAt || '',
          profilePhoto: userData.profilePhoto || ''
        };

        setProfile(formattedProfile);
        setOriginalProfile(formattedProfile);

      } catch (err) {
        setError(err.message || t('profileFetchError'));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  // Handle Input Changes
  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });

    setError('');
  };

  // Update Profile
  const handleSave = async (e) => {
    e.preventDefault();

    if (!profile.name.trim()) {
      setError(t('enterFullNameProfile'));
      return;
    }

    if (profile.mobile && !/^[0-9]{10}$/.test(profile.mobile)) {
      setError(t('validMobileNumber'));
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profile.name.trim(),
          phone: profile.mobile.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('profileUpdateFailed'));
      }

      const userData = data.user || data.profile || data.data?.user || data.data;

      const updatedProfile = {
        name: userData?.name || profile.name.trim(),
        email: userData?.email || profile.email,
        mobile: userData?.phone || profile.mobile,
        createdAt: userData?.createdAt || profile.createdAt,
        profilePhoto: userData?.profilePhoto || profile.profilePhoto
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);

      const updatedCurrentUser = {
        ...currentUser,
        name: updatedProfile.name,
        fullName: updatedProfile.name,
        email: updatedProfile.email,
        phone: updatedProfile.mobile,
        mobile: updatedProfile.mobile,
        profilePhoto: updatedProfile.profilePhoto
      };

      localStorage.setItem(
        'civiccare_currentUser',
        JSON.stringify(updatedCurrentUser)
      );

      setEditing(false);
      alert(t('profileUpdatedSuccessfully'));

    } catch (err) {
      setError(err.message || t('unableToUpdateProfile'));
    } finally {
      setSaving(false);
    }
  };

  // Upload Profile Photo
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setError(
        isHindi
          ? 'केवल JPG, PNG और WEBP फोटो अपलोड कर सकते हैं।'
          : 'Only JPG, PNG and WEBP images are allowed.'
      );
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        isHindi
          ? 'फोटो का साइज 5 MB से कम होना चाहिए।'
          : 'Photo size must be less than 5 MB.'
      );
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('profilePhoto', file);

    setUploadingPhoto(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/photo`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Photo upload failed');
      }

      const updatedPhoto = data.user?.profilePhoto || '';

      setProfile(prev => ({
        ...prev,
        profilePhoto: updatedPhoto
      }));

      setOriginalProfile(prev => ({
        ...prev,
        profilePhoto: updatedPhoto
      }));

      const updatedCurrentUser = {
        ...currentUser,
        profilePhoto: updatedPhoto
      };

      localStorage.setItem(
        'civiccare_currentUser',
        JSON.stringify(updatedCurrentUser)
      );

      alert(
        isHindi
          ? 'प्रोफाइल फोटो सफलतापूर्वक अपलोड हो गई!'
          : 'Profile photo uploaded successfully!'
      );

    } catch (err) {
      setError(err.message || 'Photo upload failed');
    } finally {
      setUploadingPhoto(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Remove Profile Photo
  const handleRemovePhoto = async () => {
    if (!profile.profilePhoto) return;

    const confirmed = window.confirm(
      isHindi
        ? 'क्या आप अपनी प्रोफाइल फोटो हटाना चाहते हैं?'
        : 'Are you sure you want to remove your profile photo?'
    );

    if (!confirmed) return;

    setRemovingPhoto(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/photo`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Photo removal failed');
      }

      setProfile(prev => ({
        ...prev,
        profilePhoto: ''
      }));

      setOriginalProfile(prev => ({
        ...prev,
        profilePhoto: ''
      }));

      const updatedCurrentUser = {
        ...currentUser,
        profilePhoto: ''
      };

      localStorage.setItem(
        'civiccare_currentUser',
        JSON.stringify(updatedCurrentUser)
      );

      alert(
        isHindi
          ? 'प्रोफाइल फोटो हटा दी गई!'
          : 'Profile photo removed successfully!'
      );

    } catch (err) {
      setError(err.message || 'Photo removal failed');
    } finally {
      setRemovingPhoto(false);
    }
  };

  // Cancel Editing
  const handleCancel = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setEditing(false);
    setError('');
  };

  // Profile Fields
  const fields = [
    {
      label: t('fullName'),
      name: 'name',
      icon: <User size={19} />,
      type: 'text'
    },
    {
      label: t('email'),
      name: 'email',
      icon: <Mail size={19} />,
      type: 'email'
    },
    {
      label: t('mobile'),
      name: 'mobile',
      icon: <Phone size={19} />,
      type: 'tel'
    }
  ];

  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(
        i18n.language === 'hi' ? 'hi-IN' : 'en-IN',
        {
          month: 'long',
          year: 'numeric'
        }
      )
    : 'December 2026';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF3E6]">
        <p className="text-lg font-semibold text-[#355E4B]">
          {t('loadingProfile')}
        </p>
      </div>
    );
  }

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
            to={isAdmin ? '/admin-dashboard' : '/user-dashboard'}
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#355E4B] hover:underline"
          >
            <ArrowLeft size={17} />
            {t('backToDashboard')}
          </Link>

          <h1 className="text-3xl font-bold text-[#513B32] md:text-4xl">
            {t('myProfile')} 👤
          </h1>

          <p className="mt-2 text-[#806D62]">
            {t('managePersonalInformation')}
          </p>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] shadow-sm"
        >

          {/* Profile Banner */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#355E4B] to-[#789985] px-6 py-10 text-center text-white md:py-12">

            <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" />

            <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-white/10" />

            {/* Profile Photo */}
            <div className="relative mx-auto mb-4 h-28 w-28">

              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white/80 bg-[#F5D99B] text-4xl font-bold text-[#513B32] shadow-lg">

                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  profile.name?.charAt(0).toUpperCase() || 'U'
                )}

              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto || removingPhoto}
                title={isHindi ? 'फोटो बदलें' : 'Change photo'}
                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#F5D99B] text-[#513B32] shadow-md transition hover:scale-110 disabled:opacity-50"
              >
                {uploadingPhoto ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Camera size={18} />
                )}
              </button>

            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
            />

            <div className="relative mb-5 flex flex-wrap justify-center gap-3">

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto || removingPhoto}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#355E4B] transition hover:bg-[#F5F0E9] disabled:opacity-50"
              >
                <Camera size={16} />
                {uploadingPhoto
                  ? (isHindi ? 'अपलोड हो रहा है...' : 'Uploading...')
                  : photoUrl
                    ? (isHindi ? 'फोटो बदलें' : 'Change Photo')
                    : (isHindi ? 'फोटो अपलोड करें' : 'Upload Photo')}
              </button>

              {photoUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={uploadingPhoto || removingPhoto}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#A34D3D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#873D30] disabled:opacity-50"
                >
                  {removingPhoto ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                  {isHindi ? 'फोटो हटाएं' : 'Remove Photo'}
                </button>
              )}

            </div>

            <p className="relative mb-4 text-xs text-green-100">
              {isHindi
                ? 'JPG, PNG या WEBP | अधिकतम 5 MB'
                : 'JPG, PNG or WEBP | Maximum 5 MB'}
            </p>

            <h2 className="relative text-2xl font-bold">
              {profile.name}
            </h2>

            <p className="relative mt-2 text-sm text-green-100">
              {isAdmin ? t('administrator') : t('registeredCitizen')}
            </p>

            <div className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm">
              <ShieldCheck size={17} />
              {isAdmin ? t('civicCareAdmin') : t('civicCareMember')}
            </div>

          </div>

          {/* Profile Form */}
          <form onSubmit={handleSave} className="p-5 md:p-9">

            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

              <div>
                <h3 className="text-xl font-bold text-[#513B32]">
                  {t('personalInformation')}
                </h3>

                <p className="mt-1 text-sm text-[#9B887C]">
                  {t('keepContactDetailsUpdated')}
                </p>
              </div>

              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#355E4B] px-5 py-3 font-semibold text-white transition hover:-translate-y-1 hover:bg-[#294B3A]"
                >
                  <Pencil size={17} />
                  {t('editProfile')}
                </button>
              )}

            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

              {fields.map((field) => (
                <div key={field.name}>

                  <label className="mb-2 block text-sm font-semibold text-[#513B32]">
                    {field.label}
                  </label>

                  <div className="relative">

                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789985]">
                      {field.icon}
                    </span>

                    <input
                      type={field.type}
                      name={field.name}
                      value={profile[field.name]}
                      onChange={handleChange}
                      disabled={!editing || field.name === 'email'}
                      required={field.name !== 'mobile'}
                      pattern={field.name === 'mobile' ? '[0-9]{10}' : undefined}
                      maxLength={field.name === 'mobile' ? 10 : undefined}
                      className="w-full rounded-xl border border-[#E6D8CB] bg-[#FFF9F2] py-3 pl-12 pr-4 text-[#513B32] outline-none transition focus:border-[#355E4B] focus:ring-2 focus:ring-[#C8D9D0] disabled:cursor-not-allowed disabled:bg-[#F5F0E9]"
                    />

                  </div>

                  {field.name === 'email' && (
                    <p className="mt-1 text-xs text-[#9B887C]">
                      {t('emailCannotChange')}
                    </p>
                  )}

                </div>
              ))}

            </div>

            {/* Error Message */}
            {error && (
              <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Edit Buttons */}
            {editing && (
              <div className="mt-8 flex flex-wrap gap-3">

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#355E4B] px-6 py-3 font-semibold text-white transition hover:bg-[#294B3A] disabled:opacity-60"
                >
                  <Save size={18} />
                  {saving ? t('saving') : t('saveChanges')}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F4B8A4] px-6 py-3 font-semibold text-[#513B32] transition hover:bg-[#EBA995]"
                >
                  <X size={18} />
                  {t('cancel')}
                </button>

              </div>
            )}

          </form>
        </motion.div>

        {/* Account Information */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2"
        >

          <div className="flex items-center gap-4 rounded-2xl border border-[#EADCCF] bg-[#FFFDF9] p-5">

            <div className="rounded-xl bg-[#C8D9D0] p-3 text-[#355E4B]">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h3 className="font-bold text-[#513B32]">
                {t('accountStatus')}
              </h3>

              <p className="mt-1 text-sm text-green-700">
                {t('activeAccount')}
              </p>
            </div>

          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#EADCCF] bg-[#FFFDF9] p-5">

            <div className="rounded-xl bg-[#F5D99B] p-3 text-[#806D62]">
              <CalendarDays size={24} />
            </div>

            <div>
              <h3 className="font-bold text-[#513B32]">
                {t('memberSince')}
              </h3>

              <p className="mt-1 text-sm text-[#806D62]">
                {memberSince}
              </p>
            </div>

          </div>

        </motion.div>

        {/* Bottom Message */}
        <div className="mt-8 rounded-3xl border border-[#EADCCF] bg-[#F4B8A4]/30 p-5 text-center">
          <p className="font-semibold text-[#513B32]">
            💚 {t('profileBottomMessage')}
          </p>
        </div>

      </div>
    </div>
  );
}

export default Profile;