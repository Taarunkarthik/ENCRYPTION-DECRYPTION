import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  FileDown,
  FileKey,
  FileSignature,
  FileUp,
  History,
  LockKeyhole,
  ShieldCheck,
  Type,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const tools = [
  { to: '/file-encrypt', icon: FileUp, title: 'Encrypt a file', description: 'Lock a file with a passphrase and download the encrypted copy.' },
  { to: '/file-decrypt', icon: FileDown, title: 'Decrypt a file', description: 'Restore a file using its ID and the passphrase used to protect it.' },
  { to: '/text-encrypt', icon: Type, title: 'Encrypt text', description: 'Turn a private note into a portable Base64 ciphertext.' },
  { to: '/text-decrypt', icon: FileKey, title: 'Decrypt text', description: 'Read an encrypted message with its original passphrase.' },
  { to: '/sign-file', icon: FileSignature, title: 'Sign a file', description: 'Create a digital signature to verify a file’s origin.' },
  { to: '/verify-signature', icon: ShieldCheck, title: 'Verify a signature', description: 'Check that a signed file has not changed.' },
  { to: '/check-integrity', icon: Activity, title: 'Check integrity', description: 'Compare a file against its SHA-256 fingerprint.' },
  { to: '/audit-log', icon: History, title: 'Activity log', description: 'Review recorded encryption and verification activity.' },
];

const DashboardPage = () => {
  const { user, isGuest } = useAuth();
  const visualRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const firstName = user?.email?.split('@')[0];

  useEffect(() => {
    let frame = 0;
    const updateScrollState = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);
        visualRef.current?.style.setProperty('--parallax-y', `${Math.min(window.scrollY * 0.11, 72)}px`);
      });
    };

    window.scrollTo({ top: 0, behavior: 'auto' });
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <div className="dashboard-story">
        <section className="story-hero" aria-labelledby="welcome-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> SecureVault / your private workspace</p>
            <h1 className="hero-title" id="welcome-title">
              {firstName ? <>Good to have<br />you here, <em>{firstName}.</em></> : <>Privacy should<br /><em>feel effortless.</em></>}
            </h1>
            <p className="hero-description">
              Encrypt files and messages, sign documents, and check their integrity from one calm, straightforward workspace.
            </p>
            <div className="hero-actions">
              <Link className="hero-button hero-button-primary" to="/file-encrypt">
                Encrypt a file <ArrowUpRight size={15} />
              </Link>
              <Link className="hero-button hero-button-secondary" to="/text-encrypt">
                Encrypt a message <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <div className="hero-visual" ref={visualRef} aria-hidden="true">
            <div className="vault-plate">
              <div className="vault-core"><LockKeyhole size={35} strokeWidth={1.25} /></div>
              <span className="vault-caption">Protected by design</span>
            </div>
          </div>
          <span className="hero-spec">AES-256-GCM&nbsp;&nbsp;·&nbsp;&nbsp;PBKDF2-SHA256</span>
        </section>

        <section id="tools" aria-labelledby="tools-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">The workspace</p>
              <h2 id="tools-title">The right tool, right here.</h2>
            </div>
            <p className="section-intro">Choose a task to get started. Your encrypted file ID and passphrase are needed when you come back to decrypt.</p>
          </div>
          <div className="tool-list">
            {tools.map(({ to, icon: Icon, title, description }) => (
              <Link key={to} to={to} className="tool-card">
                <span className="tool-icon"><Icon size={17} strokeWidth={1.8} /></span>
                <span className="tool-copy">
                  <h3>{title}</h3>
                  <p>{description}</p>
                </span>
                <ArrowUpRight className="tool-arrow" size={15} />
              </Link>
            ))}
          </div>
        </section>

        <section className="workflow-panel" aria-labelledby="workflow-title">
          <div className="workflow-copy">
            <p className="section-kicker">A simple flow</p>
            <h2 id="workflow-title">Keep the key. Keep the file.</h2>
            <p>Encrypted files are stored separately from your passphrase. Save the downloaded file ID and remember the passphrase you chose.</p>
          </div>
          <div className="workflow-steps">
            <article className="workflow-step">
              <span className="workflow-step-number">01</span>
              <h3>Choose</h3>
              <p>Select the file or text you want to protect.</p>
            </article>
            <article className="workflow-step">
              <span className="workflow-step-number">02</span>
              <h3>Protect</h3>
              <p>Set a passphrase and start encryption.</p>
            </article>
            <article className="workflow-step">
              <span className="workflow-step-number">03</span>
              <h3>Store safely</h3>
              <p>Keep the file ID and passphrase somewhere secure.</p>
            </article>
          </div>
        </section>

        {isGuest ? (
          <section className="support-panel" aria-label="Guest workspace information">
            <div className="support-copy">
              <h2>Working in guest mode</h2>
              <p>Text encryption and signature tools are available. Sign in to store and retrieve encrypted files in your own account.</p>
            </div>
            <Link className="support-link" to="/login">Sign in <ArrowRight size={15} /></Link>
          </section>
        ) : (
          <section className="support-panel" aria-label="Support">
            <div className="support-copy">
              <h2>Need a hand?</h2>
              <p>Send a question or share feedback with the project team.</p>
            </div>
            <Link className="support-link" to="/support">Get support <ArrowRight size={15} /></Link>
          </section>
        )}
      </div>
    </>
  );
};

export default DashboardPage;
