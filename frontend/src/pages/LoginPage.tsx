import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { hasSupabaseConfig, supabase } from '../services/supabaseClient';
import api from '../services/api';
import { isAdminRole } from '../utils/roles';
import AuthLayout from '../components/AuthLayout';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { continueAsGuest } = useAuth();

  const handleGuestMode = () => {
    continueAsGuest();
    navigate('/');
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!hasSupabaseConfig) {
      setError('Account sign-in is not configured. Add the Supabase values from frontend/.env.example.');
      return;
    }
    setIsLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password,
      });

      if (authError) {
        if (authError.message.includes('Email not confirmed')) {
          throw new Error('Email confirmation required. Check your inbox for the confirmation link.');
        }
        if (authError.status === 400) {
          throw new Error('Invalid email or password. Check your details and try again.');
        }
        throw authError;
      }

      if (data.user) {
        try {
          await api.post('/audit/log', { action: 'LOGIN', resource: 'USER_SESSION' });
        } catch (logError) {
          console.error('Could not record the sign-in event.', logError);
        }

        const trustedRole = data.user.app_metadata?.role;
        const role = typeof trustedRole === 'string' ? trustedRole : 'user';
        navigate(isAdminRole(role) ? '/admin/dashboard' : '/');
      }
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      kicker="ACCOUNT ACCESS"
      title="Welcome back."
      description="Sign in to manage your files and return to your workspace."
      footer={<><span>New to SecureVault?</span> <Link to="/signup">Create an account <ArrowRight size={14} /></Link></>}
    >
      {!hasSupabaseConfig && (
        <div className="auth-notice" role="status">
          <strong>Accounts are not configured.</strong>
          <span>Text and signature tools are available as a guest. Add the values in <code>frontend/.env.example</code> for accounts and file storage.</span>
        </div>
      )}
      {error && <div className="auth-error" role="alert"><AlertCircle size={17} /><span>{error}</span></div>}

      <form className="auth-form" onSubmit={handleLogin}>
        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>
          <div className="auth-field-wrap">
            <Mail size={16} aria-hidden="true" />
            <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          </div>
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <div className="auth-field-wrap">
            <LockKeyhole size={16} aria-hidden="true" />
            <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          </div>
        </div>
        <button className="auth-primary" type="submit" disabled={!hasSupabaseConfig || isLoading || !email || !password}>
          {isLoading ? <><Loader2 size={17} className="animate-spin" /> Signing in…</> : <>Sign in <ArrowRight size={16} /></>}
        </button>
      </form>

      <div className="auth-separator"><span />or<span /></div>
      <button className="auth-guest" type="button" onClick={handleGuestMode}>
        <UserRound size={17} /> Continue as guest
      </button>
      <p className="auth-guest-note">Guest mode includes text encryption, signatures, and integrity checks.</p>
    </AuthLayout>
  );
};

export default LoginPage;
