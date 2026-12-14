import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { LoaderCircle } from 'lucide-react';
import { API_URL } from '../config/api';

const isValidClientId = (id) =>
  typeof id === 'string' &&
  id.trim().endsWith('.apps.googleusercontent.com') &&
  !id.includes('your_google_oauth_client_id');

const rawEnvClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
const ENV_GOOGLE_CLIENT_ID = isValidClientId(rawEnvClientId) ? rawEnvClientId : '';

export default function GoogleAuthButton({ onError }) {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isHindi = i18n.language.startsWith('hi');

  const buttonContainerRef = useRef(null);
  const [clientId, setClientId] = useState(ENV_GOOGLE_CLIENT_ID);
  const [loading, setLoading] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);

  const handleGoogleCredential = async (response) => {
    const credential = response?.credential;
    if (!credential) {
      onError?.(
        isHindi
          ? 'Google लॉगिन टोकन प्राप्त नहीं हुआ।'
          : 'Unable to get Google sign-in token.'
      );
      return;
    }

    try {
      setLoading(true);
      onError?.('');

      const payload = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ credential })
      };

      let apiResponse;
      try {
        apiResponse = await fetch(`${API_URL}/auth/google`, payload);
      } catch (firstErr) {
        if (firstErr instanceof TypeError) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          apiResponse = await fetch(`${API_URL}/auth/google`, payload);
        } else {
          throw firstErr;
        }
      }

      const data = await apiResponse.json();
      if (!apiResponse.ok || !data.token || !data.user) {
        throw new Error(data.message || 'Google authentication failed');
      }

      const actualRole = (data.user.role || 'user').toLowerCase();
      const currentUser = {
        id: data.user.id || data.user._id,
        name: data.user.name,
        fullName: data.user.name,
        email: data.user.email,
        mobile: data.user.phone || '',
        profilePhoto: data.user.profilePhoto || '',
        role: actualRole
      };

      localStorage.setItem('civiccare_token', data.token);
      localStorage.setItem('civiccare_currentUser', JSON.stringify(currentUser));
      window.dispatchEvent(new Event('profileUpdated'));

      navigate(actualRole === 'admin' ? '/admin-dashboard' : '/user-dashboard');
    } catch (err) {
      onError?.(
        err.message ||
          (isHindi
            ? 'Google से लॉगिन नहीं हो सका।'
            : 'Unable to sign in with Google.')
      );
    } finally {
      setLoading(false);
    }
  };

  // Fallback: fetch GOOGLE_CLIENT_ID from backend if VITE_GOOGLE_CLIENT_ID was not baked into build
  useEffect(() => {
    if (clientId) return;

    let active = true;
    fetch(`${API_URL}/auth/google-config`)
      .then((res) => res.json())
      .then((data) => {
        if (active && isValidClientId(data?.clientId)) {
          setClientId(data.clientId.trim());
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId) return;

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !buttonContainerRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleCredential
      });

      buttonContainerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: Math.min(340, buttonContainerRef.current.offsetWidth || 320)
      });
      setSdkReady(true);
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    if (existingScript) {
      existingScript.addEventListener('load', initializeGoogle);
      return () => existingScript.removeEventListener('load', initializeGoogle);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    document.body.appendChild(script);
  }, [clientId]);

  const handleFallbackClick = () => {
    if (!clientId) {
      onError?.(
        isHindi
          ? 'Google Sign-In चालू करने के लिए Vercel (VITE_GOOGLE_CLIENT_ID) या Render (GOOGLE_CLIENT_ID) में अपना Google OAuth Client ID जोड़ें।'
          : 'To enable Google Sign-In, add your Google OAuth Client ID to Vercel (VITE_GOOGLE_CLIENT_ID) or Render (GOOGLE_CLIENT_ID).'
      );
    }
  };

  return (
    <div className="mt-5">
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-full border-t border-[#E8DCC8]" />
        <span className="bg-[#FFFDF9] px-3 text-xs font-semibold uppercase tracking-wider text-[#9A8579]">
          {isHindi ? 'या' : 'or'}
        </span>
      </div>

      {loading && (
        <div className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold text-[#355E4B]">
          <LoaderCircle size={15} className="animate-spin" />
          {isHindi ? 'Google से लॉगिन हो रहा है...' : 'Signing in with Google...'}
        </div>
      )}

      {clientId ? (
        <div className="flex flex-col items-center">
          <div ref={buttonContainerRef} className="w-full flex justify-center min-h-[44px]" />
          {!sdkReady && (
            <p className="mt-1 text-xs text-[#9A8579]">
              {isHindi ? 'Google बटन लोड हो रहा है...' : 'Loading Google Sign-In...'}
            </p>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleFallbackClick}
          className="w-full flex items-center justify-center gap-3 rounded-full border border-[#D8C8B5] bg-white px-5 py-3 text-sm font-semibold text-[#513B32] shadow-sm transition hover:bg-[#FFF8EE]"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          {isHindi ? 'Google से जारी रखें' : 'Continue with Google'}
        </button>
      )}
    </div>
  );
}
