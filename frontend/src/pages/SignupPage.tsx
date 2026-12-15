import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { hasSupabaseConfig, supabase } from '../services/supabaseClient';
import AuthLayout from '../components/AuthLayout';

const SignupPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const { continueAsGuest } = useAuth();

  const handleSignup = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!hasSupabaseConfig) {
      setError('Account creation is not configured. Add the Supabase values from frontend/.env.example.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password,
      });
      if (signupError) throw signupError;
      if (data.user?.identities && data.user.identities.length === 0) {
        throw new Error('An account with this email already exists.');
      }
      setSuccess(true);
    } catch (signupError) {
      setError(signupError instanceof Error ? signupError.message : 'Account creation failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestMode = () => {
    continueAsGuest();
    navigate('/');
  };

  return (
    <AuthLayout
      kicker="CREATE YOUR ACCOUNT"
      title={success ? 'Check your inbox.' : 'Make it yours.'}
      description={success ? 'Follow the confirmation link from Supabase to finish setting up your account.' : 'Create an account to keep your encrypted files in your own workspace.'}
      footer={<><span>Already have an account?</span> <Link to="/login">Sign in <ArrowRight size={14} /></Link></>}
    >
      {!hasSupabaseConfig && (
        <div className="auth-notice" role="status">
          <strong>Accounts are not configured.</strong>
          <span>Add the values in <code>frontend/.env.example</code> to enable sign-up. You can still use guest tools.</span>
        </div>
      )}
      {error && <div className="auth-error" role="alert"><AlertCircle size={17} /><span>{error}</span></div>}

      {success ? (
        <div className="auth-success">
          <span className="auth-success-icon"><CheckCircle2 size={22} /></span>
          <p>We sent a confirmation email to <strong>{email}</strong>. Once confirmed, come back here to sign in.</p>
          <Link className="auth-primary" to="/login">Return to sign in <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <>
          <form className="auth-form" onSubmit={handleSignup}>
            <div className="auth-field">
              <label htmlFor="signup-email">Email address</label>
              <div className="auth-field-wrap">
                <Mail size={16} aria-hidden="true" />
                <input id="signup-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="signup-password">Password <span>8 characters minimum</span></label>
              <div className="auth-field-wrap">
                <LockKeyhole size={16} aria-hidden="true" />
                <input id="signup-password" type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a password" />
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="signup-confirm">Confirm password</label>
              <div className="auth-field-wrap">
                <LockKeyhole size={16} aria-hidden="true" />
                <input id="signup-confirm" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter it once more" />
              </div>
            </div>
            <button className="auth-primary" type="submit" disabled={!hasSupabaseConfig || isLoading || !email || !password || !confirmPassword}>
              {isLoading ? <><Loader2 size={17} className="animate-spin" /> Creating account…</> : <>Create account <ArrowRight size={16} /></>}
            </button>
          </form>
          <div className="auth-separator"><span />or<span /></div>
          <button className="auth-guest" type="button" onClick={handleGuestMode}><UserRound size={17} /> Continue as guest</button>
        </>
      )}
    </AuthLayout>
  );
};

export default SignupPage;
