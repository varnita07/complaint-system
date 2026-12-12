import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-slate-950 text-white px-4 sm:px-8 pt-12 pb-6">

      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-10">

        {/* Brand Information */}
        <div>

          <h2 className="text-2xl font-bold text-blue-400 mb-4">
            🛡️ CivicCare
          </h2>

          <p className="text-gray-400 leading-7">
            {t('footerDescription')}
          </p>

        </div>

        {/* Quick Links */}
        <div>

          <h3 className="text-lg font-bold mb-4">
            {t('quickLinks')}
          </h3>

          <div className="flex flex-col gap-3 text-gray-400">

            <Link to="/" className="hover:text-blue-400">
              {t('home')}
            </Link>

            <Link to="/about" className="hover:text-blue-400">
              {t('about')}
            </Link>

            <Link to="/login" className="hover:text-blue-400">
              {t('login')}
            </Link>

            <Link to="/register" className="hover:text-blue-400">
              {t('register')}
            </Link>

          </div>

        </div>

        {/* Contact Information */}
        <div>

          <h3 className="text-lg font-bold mb-4">
            {t('contactInformation')}
          </h3>

          <p className="text-gray-400 mb-3 break-all">
            📧 support@complaintportal.com
          </p>

          <p className="text-gray-400 mb-3">
            📞 +91 9876543210
          </p>

          <p className="text-gray-400">
            📍 India
          </p>

        </div>

      </div>

      {/* Copyright */}
      <div className="border-t border-gray-700 mt-10 pt-6 text-center">

        <p className="text-gray-400 text-sm">
          © 2026 CivicCare. {t('allRightsReserved')}
        </p>

      </div>

    </footer>
  );
}

export default Footer;