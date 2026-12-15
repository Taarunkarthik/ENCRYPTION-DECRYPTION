import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, HelpCircle, LogOut, Menu, Moon, Sun, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface TopNavProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const pageTitles: Record<string, string> = {
  '/': 'Overview',
  '/file-encrypt': 'Encrypt a file',
  '/file-decrypt': 'Decrypt a file',
  '/text-encrypt': 'Encrypt text',
  '/text-decrypt': 'Decrypt text',
  '/sign-file': 'Sign a file',
  '/verify-signature': 'Verify signature',
  '/check-integrity': 'Check integrity',
  '/audit-log': 'Activity log',
  '/support': 'Help & feedback',
  '/admin/dashboard': 'System metrics',
  '/admin/users': 'User directory',
  '/admin/feedback': 'Feedback inbox',
};

const TopNav = ({ isSidebarOpen, toggleSidebar }: TopNavProps) => {
  const { user, signOut, isGuest } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const title = pageTitles[location.pathname] || 'SecureVault';
  const displayName = isGuest ? 'Guest workspace' : user?.email || 'Account';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setIsOpen(false);
    await signOut();
    navigate('/login');
  };

  return (
    <header className="workspace-topbar">
      <div className="topbar-left">
        <button
          className="topbar-icon-button"
          type="button"
          onClick={toggleSidebar}
          aria-label={isSidebarOpen ? 'Collapse navigation' : 'Open navigation'}
          title="Toggle navigation (Ctrl+B)"
        >
          <Menu size={17} strokeWidth={1.8} />
        </button>
        <span className="topbar-crumb">Workspace</span>
        <span className="topbar-divider" />
        <span className="topbar-title">{title}</span>
      </div>

      <div className="topbar-actions">
        <button
          className="topbar-icon-button"
          type="button"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        >
          {theme === 'light' ? <Moon size={16} strokeWidth={1.8} /> : <Sun size={16} strokeWidth={1.8} />}
        </button>

        <div className="topbar-menu-wrap" ref={dropdownRef}>
          <button
            className="topbar-identity"
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-label="Open account menu"
          >
            <span className="topbar-avatar"><UserRound size={15} /></span>
            <span className="topbar-user">{displayName}</span>
            <ChevronDown size={14} className="text-muted" />
          </button>
          {isOpen && (
            <div className="topbar-menu">
              <Link to="/support" onClick={() => setIsOpen(false)}>
                <HelpCircle size={15} /> Help & feedback
              </Link>
              {isGuest ? (
                <>
                  <Link to="/login" onClick={() => setIsOpen(false)}>
                    <UserRound size={15} /> Sign in
                  </Link>
                  <button type="button" onClick={handleSignOut}>
                    <LogOut size={15} /> Exit guest session
                  </button>
                </>
              ) : (
                <button type="button" onClick={handleSignOut}>
                  <LogOut size={15} /> Sign out
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNav;
