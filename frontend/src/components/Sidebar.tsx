import { NavLink, Link } from 'react-router-dom';
import {
  Activity,
  Archive,
  FileDown,
  FileKey,
  FileSignature,
  FileUp,
  Gauge,
  History,
  LayoutDashboard,
  LockKeyhole,
  MessageSquareText,
  Settings,
  ShieldCheck,
  Type,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { isAdminRole } from '../utils/roles';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user, role, isGuest } = useAuth();
  const isAdmin = isAdminRole(role);
  const accountLabel = isGuest ? 'Guest workspace' : user?.email || 'Signed in';

  const tools = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/file-encrypt', label: 'Encrypt a file', icon: FileUp },
    { to: '/file-decrypt', label: 'Decrypt a file', icon: FileDown },
    { to: '/text-encrypt', label: 'Encrypt text', icon: Type },
    { to: '/text-decrypt', label: 'Decrypt text', icon: FileKey },
  ];
  const verification = [
    { to: '/sign-file', label: 'Sign a file', icon: FileSignature },
    { to: '/verify-signature', label: 'Verify signature', icon: ShieldCheck },
    { to: '/check-integrity', label: 'Check integrity', icon: Activity },
    { to: '/audit-log', label: 'Activity log', icon: History },
  ];

  const links = (items: typeof tools) => items.map(({ to, label, icon: Icon, ...props }) => (
    <NavLink
      key={to}
      to={to}
      end={props.end}
      onClick={onClose}
      className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}
    >
      <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  ));

  return (
    <aside className={`workspace-sidebar ${isOpen ? 'is-open' : 'is-closed'}`} aria-label="Main navigation">
      <div className="sidebar-brand">
        <Link to="/" onClick={onClose}>
          <span className="brand-mark"><LockKeyhole size={17} strokeWidth={1.8} /></span>
          <span>
            <span className="brand-name">SecureVault</span>
            <span className="brand-caption">Private workspace</span>
          </span>
        </Link>
        <button className="sidebar-close" type="button" onClick={(event) => { event.preventDefault(); onClose(); }} aria-label="Close navigation">
          <X size={18} />
        </button>
      </div>

      <nav className="sidebar-nav">
        <p className="sidebar-label">Workspace</p>
        {links(tools)}
        <p className="sidebar-label">Verification</p>
        {links(verification)}
        <p className="sidebar-label">More</p>
        <NavLink to="/support" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}>
          <MessageSquareText size={16} strokeWidth={1.8} /><span>Help & feedback</span>
        </NavLink>
        {isAdmin && (
          <>
            <p className="sidebar-label">Administration</p>
            <NavLink to="/admin/dashboard" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}>
              <Gauge size={16} strokeWidth={1.8} /><span>System metrics</span>
            </NavLink>
            <NavLink to="/admin/users" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}>
              <Settings size={16} strokeWidth={1.8} /><span>User directory</span>
            </NavLink>
            <NavLink to="/admin/feedback" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}>
              <Archive size={16} strokeWidth={1.8} /><span>Feedback inbox</span>
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-account" title={accountLabel}>
        <span className="sidebar-account-dot" />
        <span className="truncate">{accountLabel}</span>
      </div>
    </aside>
  );
};

export default Sidebar;
