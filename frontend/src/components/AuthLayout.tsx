import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface AuthLayoutProps {
  kicker: string;
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}

const AuthLayout = ({ kicker, title, description, footer, children }: AuthLayoutProps) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <main className="auth-page">
      <button
        className="auth-theme-toggle"
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
      >
        {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        <span>{theme === 'light' ? 'Light' : 'Dark'} theme</span>
      </button>

      <div className="auth-shell">
        <aside className="auth-story">
          <Link to="/login" className="auth-brand">
            <span className="auth-brand-mark"><LockKeyhole size={18} strokeWidth={1.8} /></span>
            <span><strong>SecureVault</strong><small>Private workspace</small></span>
          </Link>

          <div className="auth-story-copy">
            <p className="auth-story-kicker"><span /> SECURITY, WITHOUT THE NOISE</p>
            <h1>Keep sensitive<br />work <em>private.</em></h1>
            <p>Encryption, signatures, and integrity checks in one place. Straightforward tools, with the important details kept clear.</p>
            <div className="auth-security-note">
              <ShieldCheck size={17} strokeWidth={1.7} />
              <span>AES-256-GCM <i /> PBKDF2-SHA256</span>
            </div>
          </div>

          <p className="auth-story-footer">A practical workspace for protecting your files and messages.</p>
        </aside>

        <section className="auth-panel" aria-labelledby="auth-title">
          <div className="auth-panel-inner">
            <p className="auth-kicker">{kicker}</p>
            <h2 id="auth-title">{title}</h2>
            <p className="auth-description">{description}</p>
            {children}
            <div className="auth-footer">{footer}</div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AuthLayout;
