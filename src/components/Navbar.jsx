import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  FiHome, FiCamera, FiClipboard, FiBookOpen, FiVideo,
  FiUsers, FiUser, FiLogOut, FiMenu, FiX, FiBell,
  FiChevronDown
} from 'react-icons/fi';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  
  const userRole = localStorage.getItem('userRole') || 'student';
  const userName = localStorage.getItem('userName') || 'John Doe';

  // Check screen size on resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) {
        setIsOpen(false);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Navigation items
  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: FiHome, roles: ['admin', 'teacher', 'student'] },
    { path: '/live-attendance', label: 'Live', icon: FiCamera, roles: ['admin', 'teacher'] },
    { path: '/attendance-records', label: 'Records', icon: FiClipboard, roles: ['admin', 'teacher', 'student'] },
    { path: '/class-material', label: 'Material', icon: FiBookOpen, roles: ['admin', 'teacher', 'student'] },
    { path: '/previous-videos', label: 'Videos', icon: FiVideo, roles: ['admin', 'teacher', 'student'] },
    { path: '/user-management', label: 'Users', icon: FiUsers, roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(userRole));

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowProfileMenu(false);
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const styles = {
    navbar: {
      backgroundColor: 'white',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
    },
    navContainer: {
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '0 20px',
      height: '70px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    logo: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      textDecoration: 'none',
    },
    logoIcon: {
      width: '40px',
      height: '40px',
      background: 'linear-gradient(135deg, #6366f1, #10b981)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontWeight: 'bold',
      fontSize: '20px',
    },
    logoText: {
      fontWeight: 'bold',
      fontSize: '20px',
      background: 'linear-gradient(135deg, #6366f1, #10b981)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    navLinks: {
      display: 'flex',
      gap: '5px',
    },
    navLink: {
      padding: '8px 16px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      color: '#6b7280',
      textDecoration: 'none',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.2s',
      cursor: 'pointer',
    },
    activeNavLink: {
      backgroundColor: '#eef2ff',
      color: '#6366f1',
    },
    navRight: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
    },
    notificationBtn: {
      position: 'relative',
      padding: '8px',
      backgroundColor: 'transparent',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      color: '#6b7280',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '40px',
      height: '40px',
    },
    notificationBadge: {
      position: 'absolute',
      top: '5px',
      right: '5px',
      width: '8px',
      height: '8px',
      backgroundColor: '#ef4444',
      borderRadius: '50%',
    },
    profileContainer: {
      position: 'relative',
    },
    profileBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '5px 10px',
      backgroundColor: 'transparent',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      height: '50px',
    },
    profileAvatar: {
      width: '35px',
      height: '35px',
      background: 'linear-gradient(135deg, #6366f1, #10b981)',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontWeight: '500',
      fontSize: '14px',
    },
    profileName: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
    },
    profileMenu: {
      position: 'absolute',
      top: '55px',
      right: '0',
      width: '200px',
      backgroundColor: 'white',
      borderRadius: '10px',
      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
      border: '1px solid #f3f4f6',
      overflow: 'hidden',
      zIndex: 1000,
    },
    menuItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '12px 16px',
      color: '#374151',
      textDecoration: 'none',
      fontSize: '14px',
      border: 'none',
      background: 'none',
      width: '100%',
      textAlign: 'left',
      cursor: 'pointer',
      transition: 'background 0.2s',
    },
    logoutItem: {
      color: '#dc2626',
      borderTop: '1px solid #f3f4f6',
    },
    mobileMenuBtn: {
      display: 'none',
      padding: '8px',
      backgroundColor: 'transparent',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      color: '#6b7280',
      width: '44px',
      height: '44px',
      alignItems: 'center',
      justifyContent: 'center',
    },
    mobileMenu: {
      position: 'fixed',
      top: '70px',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'white',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '5px',
      zIndex: 999,
      overflowY: 'auto',
    },
    mobileNavLink: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
      padding: '15px',
      borderRadius: '10px',
      color: '#374151',
      textDecoration: 'none',
      fontSize: '16px',
      fontWeight: '500',
      transition: 'background 0.2s',
    },
    activeMobileNavLink: {
      backgroundColor: '#eef2ff',
      color: '#6366f1',
    },
    mobileLogoutBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
      padding: '15px',
      borderRadius: '10px',
      border: 'none',
      background: 'none',
      color: '#dc2626',
      fontSize: '16px',
      fontWeight: '500',
      marginTop: '20px',
      cursor: 'pointer',
      width: '100%',
      textAlign: 'left',
      borderTop: '1px solid #f3f4f6',
    },
  };

  // Responsive adjustments
  if (isMobile) {
    styles.navLinks.display = 'none';
    styles.mobileMenuBtn.display = 'flex';
    if (window.innerWidth <= 480) {
      styles.logoText.display = 'none';
    }
  }

  return (
    <nav style={styles.navbar}>
      <div style={styles.navContainer}>
        {/* Logo */}
        <Link to="/dashboard" style={styles.logo}>
          <div style={styles.logoIcon}>A</div>
          <span style={styles.logoText}>AttendAI</span>
        </Link>

        {/* Desktop Navigation */}
        {!isMobile && (
          <div style={styles.navLinks}>
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    ...styles.navLink,
                    ...(isActive(item.path) ? styles.activeNavLink : {})
                  }}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}

        {/* Right Side */}
        <div style={styles.navRight}>
          <button style={styles.notificationBtn}>
            <FiBell size={20} />
            <span style={styles.notificationBadge}></span>
          </button>

          {/* Profile Dropdown */}
          <div style={styles.profileContainer}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowProfileMenu(!showProfileMenu);
              }}
              style={styles.profileBtn}
            >
              <div style={styles.profileAvatar}>{userName.charAt(0).toUpperCase()}</div>
              {!isMobile && (
                <>
                  <span style={styles.profileName}>{userName}</span>
                  <FiChevronDown size={16} color="#6b7280" />
                </>
              )}
            </button>

            {showProfileMenu && (
              <div style={styles.profileMenu}>
                <Link
                  to="/profile"
                  style={styles.menuItem}
                  onClick={() => setShowProfileMenu(false)}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <FiUser size={14} />
                  <span>Profile</span>
                </Link>
                <button
                  onClick={handleLogout}
                  style={{...styles.menuItem, ...styles.logoutItem}}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <FiLogOut size={14} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          {isMobile && (
            <button
              onClick={() => setIsOpen(!isOpen)}
              style={styles.mobileMenuBtn}
            >
              {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobile && isOpen && (
        <div style={styles.mobileMenu}>
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  ...styles.mobileNavLink,
                  ...(isActive(item.path) ? styles.activeMobileNavLink : {})
                }}
                onClick={() => setIsOpen(false)}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            style={styles.mobileLogoutBtn}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <FiLogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;