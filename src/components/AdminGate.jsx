import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function AdminGate({ children }) {
  const navigate = useNavigate();
  const started = useRef(false); // stops React StrictMode enrolling twice
  const [state, setState] = useState('loading'); // loading | enroll | verify | ok
  const [factorId, setFactorId] = useState(null);
  const [qr, setQr] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    (async () => {
      // 0. Must be logged in first
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) return navigate('/login', { replace: true });

      // 1. Already passed two-factor in this session?
      const { data: a } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (a?.currentLevel === 'aal2') return setState('ok');

      // 2. Has a verified authenticator? Ask for a code.
      const { data: f } = await supabase.auth.mfa.listFactors();
      const verified = f?.totp?.find((x) => x.status === 'verified');
      if (verified) {
        setFactorId(verified.id);
        return setState('verify');
      }

      // 3. Remove leftover unverified factors
      for (const x of f?.all || []) {
        if (x.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: x.id });
      }

      // 4. First time: show the QR code
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `Admin ${Date.now()}`,
      });
      if (error) { setMsg(error.message); return setState('verify'); }

      setFactorId(data.id);
      setQr(data.totp.qr_code);
      setState('enroll');
    })();
  }, [navigate]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!factorId) return setMsg('Setup is not ready. Refresh the page.');

    const { data: ch, error: e1 } = await supabase.auth.mfa.challenge({ factorId });
    if (e1) return setMsg(e1.message);

    const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: ch.id, code: code.trim() });
    if (error) return setMsg('Wrong code. Please try again.');

    setState('ok');
  };

  const switchAccount = async () => {
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  };

  if (state === 'ok') return children;

  if (state === 'loading') {
    return <div className="min-h-screen bg-cream flex items-center justify-center font-display text-xl">Checking security...</div>;
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-5">
      <form onSubmit={handleVerify} className="mx-auto w-full max-w-sm bg-white p-8 border border-espresso/10 shadow-sm">
        <h1 className="text-3xl font-display text-espresso mb-4">Admin Verification</h1>

        {state === 'enroll' && (
          <>
            <p className="text-sm text-stone mb-4">Scan this with Google Authenticator or Authy, then enter the 6-digit code.</p>
            {qr && <img src={qr} alt="Authenticator QR code" className="h-44 w-44 mx-auto border border-espresso/10 mb-4" />}
          </>
        )}

        {state === 'verify' && (
          <p className="text-sm text-stone mb-4">Enter the 6-digit code from your authenticator app.</p>
        )}

        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          aria-label="6-digit code"
          className="w-full border-b border-espresso/30 bg-transparent py-2 outline-none focus:border-espresso text-center text-2xl tracking-[0.5em] mb-4"
        />

        {msg && <p role="alert" className="text-sm text-red-600 text-center mb-4">{msg}</p>}

        <button type="submit" className="btn w-full py-3">Verify</button>
        <button type="button" onClick={switchAccount} className="mt-4 w-full text-center text-xs text-stone underline">Use a different account</button>
      </form>
    </div>
  );
}