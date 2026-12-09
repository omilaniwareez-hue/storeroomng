import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // If a customer is logged in and goes to admin login, log them out silently
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && session.user.user_metadata.role !== 'admin') {
        supabase.auth.signOut();
      }
    });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError('Invalid email or password.');
    } else {
      const role = data.user?.user_metadata?.role;
      if (role === 'admin') {
        navigate('/admin');
      } else {
        // If a customer tries to log in here, show generic error and log them out
        await supabase.auth.signOut(); 
        setError('Invalid email or password.');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-5 font-sans py-20">
      <div className="w-full max-w-md">
        <h1 className="text-5xl font-display text-espresso mb-10 text-center tracking-[-0.04em]">Admin</h1>
        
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
          <button disabled={loading} type="submit" className="btn w-full py-4 mt-4">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}