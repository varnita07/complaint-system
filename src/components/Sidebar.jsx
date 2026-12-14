import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

import {
  Menu,
  X,
  LayoutDashboard,
  ClipboardList,
  Building2,
  Activity,
  Bell,
  UserRound,
  Settings,
  BarChart3,
  Flame,
  BrainCircuit,
  Database,
  LogOut
} from 'lucide-react';
import civicCareLogo from '../assets/images/civiccare - logo.png';

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const { t, i18n } = useTranslation();

  const navigate = useNavigate();
  const location = useLocation();

  const isHindi = i18n.language.startsWith('hi');

  const closeMenu = () => {
    setIsOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('civiccare_currentUser');
    localStorage.removeItem('civiccare_token');

    alert(
      isHindi
        ? 'सफलतापूर्वक लॉगआउट हो गया!'
        : 'Logged out successfully!'
    );

    navigate('/login');
  };

  const handleLoginActivity = () => {
    closeMenu();

    if (location.pathname !== '/admin-dashboard') {
      navigate('/admin-dashboard');

      setTimeout(() => {
        document.getElementById('login-activity')?.scrollIntoView({
          behavior: 'smooth'
        });
      }, 500);
    } else {
      document.getElementById('login-activity')?.scrollIntoView({
        behavior: 'smooth'
      });
    }
  };

  const navItems = [
    {
      name: t('dashboard'),
      path: '/admin-dashboard',
      icon: LayoutDashboard
    },
    {
      name: t('manageComplaints'),
      path: '/manage-complaints',
      icon: ClipboardList
    },
    {
      name: t('manageDepartments'),
      path: '/department-management',
      icon: Building2
    },
    {
      name: isHindi ? 'मासिक रिपोर्ट' : 'Monthly Reports',
      path: '/monthly-reports',
      icon: BarChart3
    },
    {
      name: isHindi ? 'शिकायत हीटमैप' : 'Complaint Heatmap',
      path: '/complaint-heatmap',
      icon: Flame
    },
    {
      name: isHindi ? 'AI भविष्यवाणी विश्लेषण' : 'AI Predictive Analytics',
      path: '/ai-predictive-analytics',
      icon: BrainCircuit
    },
    {
      name: isHindi ? 'AI सिविक मेमोरी' : 'AI Civic Memory',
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

  const SidebarLinks = () => (
    <>
      {/* Sidebar Branding */}

      <div className="px-5 pt-7 pb-5">

        <div className="flex items-center gap-3">

          <div className="bg-white p-1.5 rounded-xl shadow-sm">
            <img
              src={civicCareLogo}
              alt="CivicCare Logo"
              className="w-9 h-9 object-contain rounded-lg"
            />
          </div>

          <div>

            <h2 className="text-xl font-bold text-[#355E4B]">
              CivicCare
            </h2>

            <p className="text-xs text-[#78665B]">
              {isHindi ? 'एडमिन पैनल' : 'Admin Panel'}
            </p>

          </div>

        </div>

      </div>

      {/* Main Menu */}

      <div className="px-4 mt-5">

        <p className="text-xs font-semibold uppercase tracking-wider text-[#8B9B8D] px-3 mb-3">
          {isHindi ? 'मुख्य मेनू' : 'Main Menu'}
        </p>

        <div className="space-y-2">

          {navItems.slice(0, 3).map((item) => {

            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMenu}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  active
                    ? 'bg-[#355E4B] text-white shadow-md'
                    : 'text-[#513B32] hover:bg-[#C8D9CD]'
                }`}
              >

                <Icon size={19} />

                <span className="text-sm font-medium">
                  {item.name}
                </span>

              </Link>
            );
          })}

          {/* User Login Activity */}

          <button
            onClick={handleLoginActivity}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#513B32] hover:bg-[#C8D9CD] transition-all duration-200"
          >

            <Activity size={19} />

            <span className="text-sm font-medium">
              {t('loginActivity')}
            </span>

          </button>

          {/* Notifications and Profile */}

          {navItems.slice(3).map((item) => {

            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMenu}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  active
                    ? 'bg-[#355E4B] text-white shadow-md'
                    : 'text-[#513B32] hover:bg-[#C8D9CD]'
                }`}
              >

                <Icon size={19} />

                <span className="text-sm font-medium">
                  {item.name}
                </span>

              </Link>
            );
          })}

        </div>

      </div>

      {/* Logout */}

      <div className="mt-auto px-4 pb-7 pt-6 border-t border-[#C8D9CD]">

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F5DDD5]/60 text-[#A34D3D] hover:bg-[#F5DDD5] transition-all duration-200 cursor-pointer"
        >

          <LogOut size={19} />

          <span className="text-sm font-semibold">
            {t('logout')}
          </span>

        </button>

      </div>
    </>
  );

  return (
    <>
      {/* Mobile Header */}

      <div className="md:hidden flex items-center justify-between bg-[#DCE8DF] px-5 py-4 shadow-sm">

        <div className="flex items-center gap-2.5">

          <img
            src={civicCareLogo}
            alt="CivicCare Logo"
            className="w-8 h-8 object-contain rounded-lg bg-white p-0.5"
          />

          <span className="text-xl font-bold text-[#355E4B]">
            CivicCare
          </span>

        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-[#355E4B]"
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

      </div>

      {/* Mobile Sidebar */}

      {isOpen && (

        <div className="md:hidden fixed inset-0 z-50 flex">

          <div className="w-72 bg-[#DCE8DF] flex flex-col shadow-xl">

            <div className="flex justify-end p-3">

              <button onClick={closeMenu}>
                <X
                  size={24}
                  className="text-[#355E4B]"
                />
              </button>

            </div>

            <SidebarLinks />

          </div>

          <div
            className="flex-1 bg-black/30"
            onClick={closeMenu}
          />

        </div>
      )}

      {/* Desktop Sidebar */}

      <aside className="hidden md:flex flex-col w-72 min-h-screen bg-[#DCE8DF] shadow-sm border-r border-[#C8D9CD]">

        <SidebarLinks />

      </aside>

    </>
  );
}

export default Sidebar;