import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

export default function CustomerLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.user_metadata?.role === 'admin') {
        supabase.auth.signOut(); // Silently log admin out
      }
    });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      // Generic error for wrong email/password
      setError('Invalid email or password.');
    } else {
      const role = data.user?.user_metadata?.role;
      if (role === 'admin') {
        // If an admin tries to log in here, log them out and show a generic error.
        // Do NOT tell them they are an admin.
        await supabase.auth.signOut();
        setError('Invalid email or password.'); 
      } else {
        navigate('/'); 
      }
    }
    setLoading(false);
  };

  const handleReset = async () => {
    if (!email) return alert("Please type your email address first.");
    // Supabase handles this securely. It will always show "If an account exists, an email has been sent."
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/update-password', 
    });
    
    // Show generic success message regardless of whether the email exists
    alert("If an account with that email exists, a password reset link has been sent.");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-5 font-sans py-20">
      <div className="w-full max-w-md">
        <h1 className="text-5xl font-display text-espresso mb-10 text-center tracking-[-0.04em]">Welcome Back</h1>
        
        {error && <p className="text-clay text-sm mb-6 text-center font-medium">{error}</p>}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Email</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border-b border-espresso/30 bg-transparent py-2 text-base text-espresso outline-none focus:border-espresso" />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Password</label>
            <div className="relative">
              <input required type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} className="w-full border-b border-espresso/30 bg-transparent py-2 text-base text-espresso outline-none focus:border-espresso pr-10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-0 top-2 text-stone hover:text-espresso">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          
          <div className="flex justify-end pt-1">
            <button type="button" onClick={handleReset} className="link-u text-[10px] font-semibold uppercase tracking-[0.16em] text-clay">Forgot Password?</button>
          </div>

          <button disabled={loading} type="submit" className="btn w-full py-4 mt-4">
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>
        
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-stone mt-10">
          Don't have an account? <Link to="/signup" className="text-clay hover:text-espresso transition-colors ml-1">Sign up</Link>
        </p>
      </div>
    </div>
  );
}