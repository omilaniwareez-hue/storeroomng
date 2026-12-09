import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role: 'customer' } }
    });

    if (error) {
      setError(error.message);
    } else {
      alert("Account created successfully! Welcome to StoreroomNG.");
      navigate('/'); 
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-5 font-sans py-20">
      <div className="w-full max-w-md">
        <h1 className="text-5xl font-display text-espresso mb-10 text-center tracking-[-0.04em]">Join the Storeroom</h1>
        
        {error && <p className="text-clay text-sm mb-6 text-center font-medium">{error}</p>}

        <form onSubmit={handleSignUp} className="space-y-6">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Full Name</label>
            <input required type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full border-b border-espresso/30 bg-transparent py-2 text-base text-espresso outline-none focus:border-espresso" />
          </div>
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
            <p className="text-[10px] text-stone mt-2 tracking-wide">Must be at least 8 characters.</p>
          </div>
          
          <button disabled={loading} type="submit" className="btn w-full py-4 mt-4">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-stone mt-10">
          Already have an account? <Link to="/customer-login" className="text-clay hover:text-espresso transition-colors ml-1">Log in</Link>
        </p>
      </div>
    </div>
  );
}