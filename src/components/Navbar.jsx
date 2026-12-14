import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X, Languages, Settings } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslation } from 'react-i18next';

import civicCareLogo from '../assets/images/civiccare - logo.png';
import { BACKEND_URL } from '../config/api';

function getSavedUser() {
  try {
    const token = localStorage.getItem('civiccare_token');
    const savedUser = localStorage.getItem('civiccare_currentUser');

    if (!token || !savedUser) return null;

    return JSON.parse(savedUser);
  } catch (error) {
    console.error('Unable to read saved user:', error);
    return null;
  }
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(getSavedUser);

  const { t, i18n } = useTranslation();
  const location = useLocation();

  useEffect(() => {
    setCurrentUser(getSavedUser());
  }, [location.pathname]);

  useEffect(() => {
    const updateUser = () => {
      setCurrentUser(getSavedUser());
    };

    window.addEventListener('storage', updateUser);
    window.addEventListener('profileUpdated', updateUser);

    return () => {
      window.removeEventListener('storage', updateUser);
      window.removeEventListener('profileUpdated', updateUser);
    };
  }, []);

  const closeMenu = () => {
    setIsOpen(false);
  };

  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    localStorage.setItem('civiccare_language', language);
  };

  const getPhotoUrl = (photo) => {
    if (!photo) return '';

    if (photo.startsWith('http')) {
      return photo;
    }

    return `${BACKEND_URL}${photo.startsWith('/') ? '' : '/'}${photo}`;
  };

  const navLinks = [
    { name: t('home'), path: '/' },
    { name: t('about'), path: '/about' },
  ];

  const isHomePage = location.pathname === '/';
  const showPublicNav = !currentUser || isHomePage;

  return (
    <>
    <nav className="sticky top-0 z-50 bg-[#FFF3E6]/95 backdrop-blur-md shadow-md border-b border-[#E8DCC8]">

      <div className="max-w-7xl mx-auto flex justify-between items-center px-5 md:px-8 py-3">

        {/* CivicCare Logo */}

        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center min-w-0"
        >
          <img
            src={civicCareLogo}
            alt="CivicCare Community Logo"
            className="w-[120px] h-[120px] sm:w-[150px] sm:h-[150px] lg:w-[180px] lg:h-[180px] shrink-0 object-contain rounded-xl"
          />
        </Link>

        {/* Desktop Navigation */}

        <div className="hidden md:flex items-center gap-6">

          {showPublicNav ? (
            <>
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-[#513B32] font-semibold hover:text-[#355E4B] transition duration-300"
                >
                  {link.name}
                </Link>
              ))}

              <Link
                to="/login"
                className="text-[#513B32] font-semibold hover:text-[#355E4B] transition"
              >
                {t('login')}
              </Link>

              <Link
                to="/register"
                className="bg-[#355E4B] text-white px-5 py-3 rounded-full font-semibold shadow-md hover:bg-[#294938] hover:-translate-y-1 transition duration-300"
              >
                {t('register')}
              </Link>

              {/* Language Selector */}

              <div className="flex items-center gap-2 bg-white border border-[#D8C8B5] px-3 py-2 rounded-xl">

                <Languages size={19} className="text-[#355E4B]" />

                <select
                  value={i18n.resolvedLanguage || 'en'}
                  onChange={(e) => changeLanguage(e.target.value)}
                  aria-label="Select language"
                  className="bg-transparent text-[#513B32] font-semibold outline-none cursor-pointer"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी</option>
                </select>

              </div>
            </>
          ) : (
            /* Logged-in Desktop Navigation */

            <div className="flex items-center gap-3">

              <Link
                to="/settings"
                title={t('settings')}
                aria-label={t('settings')}
                className="flex items-center gap-2 px-3 py-2.5 rounded-full bg-white border border-[#D8C8B5] text-[#513B32] hover:text-[#355E4B] hover:border-[#355E4B] hover:shadow-md transition"
              >
                <Settings size={19} className="text-[#355E4B]" />

                <span className="text-sm font-semibold">
                  {t('settings')}
                </span>
              </Link>

            </div>
          )}

        </div>

        {/* Mobile Menu Button */}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden bg-[#C8D9D0] text-[#355E4B] p-3 rounded-xl"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

      </div>

    </nav>

      {/* Mobile Slide-In Side Drawer */}

      <AnimatePresence>
        {isOpen && (
          <div className="md:hidden fixed inset-0 z-[60] flex">
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25 }}
              className="w-72 max-w-[82vw] h-full bg-[#FFF3E6] border-r border-[#E8DCC8] shadow-2xl flex flex-col overflow-y-auto"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8DCC8]">
                <Link to="/" onClick={closeMenu} className="flex items-center gap-2.5">
                  <img
                    src={civicCareLogo}
                    alt="CivicCare Logo"
                    className="w-10 h-10 object-contain rounded-lg"
                  />
                  <span className="text-lg font-bold text-[#355E4B]">
                    CivicCare
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-[#513B32] hover:bg-[#E8DCC8]/50"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="flex flex-col px-5 py-5 gap-3">

              {showPublicNav ? (
                <>
                  {navLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={closeMenu}
                      className="text-[#513B32] font-semibold p-3 rounded-xl hover:bg-[#C8D9D0] transition"
                    >
                      {link.name}
                    </Link>
                  ))}

                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="text-[#513B32] font-semibold p-3 rounded-xl hover:bg-[#C8D9D0] transition"
                  >
                    {t('login')}
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="bg-[#355E4B] text-white text-center p-3 rounded-full font-semibold hover:bg-[#294938] transition"
                  >
                    {t('register')}
                  </Link>

                  {/* Mobile Language Selector */}

                  <div className="flex items-center gap-3 bg-white border border-[#D8C8B5] p-3 rounded-xl mt-2">

                    <Languages size={21} className="text-[#355E4B]" />

                    <select
                      value={i18n.resolvedLanguage || 'en'}
                      onChange={(e) => changeLanguage(e.target.value)}
                      aria-label="Select language"
                      className="flex-1 bg-transparent text-[#513B32] font-semibold outline-none"
                    >
                      <option value="en">English</option>
                      <option value="hi">हिंदी</option>
                    </select>

                  </div>
                </>
              ) : (
                /* Mobile Profile & Settings */

                <>
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#D8C8B5]"
                  >
                    {currentUser.profilePhoto ? (
                      <img
                        src={getPhotoUrl(currentUser.profilePhoto)}
                        alt="Profile"
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#355E4B]"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#DCE8DF] text-[#355E4B] flex items-center justify-center font-bold text-xl">
                        {(currentUser.name || currentUser.fullName || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-[#513B32]">
                        {currentUser.name || currentUser.fullName || 'User'}
                      </p>

                      <p className="text-sm text-[#6B554A]">
                        {i18n.language === 'hi'
                          ? 'मेरी प्रोफ़ाइल'
                          : 'My Profile'}
                      </p>
                    </div>
                  </Link>

                  <Link
                    to="/settings"
                    onClick={closeMenu}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#D8C8B5] text-[#513B32] font-semibold hover:bg-[#DCE8DF] transition"
                  >
                    <Settings size={20} className="text-[#355E4B]" />
                    <span>{t('settings')}</span>
                  </Link>
                </>
              )}

              </div>
            </motion.aside>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-black/35"
              onClick={closeMenu}
            />
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;