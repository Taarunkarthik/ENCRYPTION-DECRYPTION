import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2, LockKeyhole, Mail } from 'lucide-react';
import { hasSupabaseConfig, supabase } from '../services/supabaseClient';
import { isAdminRole } from '../utils/roles';
import AuthLayout from '../components/AuthLayout';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!hasSupabaseConfig) {
      setError('Admin sign-in is not configured. Add the Supabase values from frontend/.env.example.');
      return;
    }
    setIsLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password,
      });
      if (authError) throw authError;
      if (!data.user) throw new Error('Could not verify the signed-in account.');

      const role = data.user.app_metadata?.role;
      if (!isAdminRole(role)) {
        await supabase.auth.signOut();
        throw new Error('This account does not have administrator access.');
      }
      navigate('/admin/dashboard');
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Admin sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      kicker="ADMINISTRATOR ACCESS"
      title="Admin sign-in."
      description="Use an account that has been explicitly granted administrator access."
      footer={<><span>Back to regular access?</span> <Link to="/login">Sign in <ArrowRight size={14} /></Link></>}
    >
      {!hasSupabaseConfig && (
        <div className="auth-notice" role="status">
          <strong>Accounts are not configured.</strong>
          <span>Add the Supabase values in <code>frontend/.env.example</code> to enable admin sign-in.</span>
        </div>
      )}
      {error && <div className="auth-error" role="alert"><AlertCircle size={17} /><span>{error}</span></div>}
      <form className="auth-form" onSubmit={handleLogin}>
        <div className="auth-field">
          <label htmlFor="admin-email">Email address</label>
          <div className="auth-field-wrap">
            <Mail size={16} aria-hidden="true" />
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          </div>
        </div>
        <div className="auth-field">
          <label htmlFor="admin-password">Password</label>
          <div className="auth-field-wrap">
            <LockKeyhole size={16} aria-hidden="true" />
            <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          </div>
        </div>
        <button className="auth-primary" type="submit" disabled={!hasSupabaseConfig || isLoading || !email || !password}>
          {isLoading ? <><Loader2 size={17} className="animate-spin" /> Checking access…</> : <>Continue to admin <ArrowRight size={16} /></>}
        </button>
      </form>
    </AuthLayout>
  );
};

export default AdminLogin;
