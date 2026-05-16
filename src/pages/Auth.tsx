import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { LogIn, UserPlus, Mail, Lock, ShieldCheck, AlertCircle, RefreshCw, KeyRound } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

type AuthMode = 'login' | 'signup' | 'forgot_password' | 'update_password';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    // Check if user is accessing this page with a recovery token
    const hashResponse = window.location.hash;
    if (hashResponse.includes('type=recovery')) {
      setMode('update_password');
    } else {
      // Listen for password recovery events
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setMode('update_password');
        }
      });
      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  // Redirect users who are already logged in and not trying to update their password
  useEffect(() => {
    if (user && mode !== 'update_password') {
      navigate('/');
    }
  }, [user, mode, navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    if ((mode === 'login' || mode === 'signup' || mode === 'forgot_password') && !email.toLowerCase().endsWith('@std.ewubd.edu')) {
      setError('ONLY @STD.EWUBD.EDU ALLOWED');
      setLoading(false);
      return;
    }

    try {
      if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        navigate('/');
      } else if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        
        if (data.session) {
          navigate('/onboarding');
        } else {
          setSuccess('VERIFICATION BYPASSED. PLEASE TURN OFF "CONFIRM EMAIL" IN SUPABASE AUTH SETTINGS, THEN REFRESH AND LOG IN.');
        }
      } else if (mode === 'forgot_password') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth`,
        });
        if (resetError) throw resetError;
        setSuccess('PASSWORD RESET LINK SENT TO YOUR EMAIL.');
      } else if (mode === 'update_password') {
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setSuccess('PASSWORD UPDATED SUCCESSFULLY.');
        setMode('login');
      }
    } catch (err: any) {
      setError(err.message || 'SYSTEM ERROR');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6 space-y-12">
      {/* Branding */}
      <div className="text-center space-y-4">
        <div className="w-24 h-24 bg-black brutalist-shadow-sm flex items-center justify-center mx-auto -rotate-6">
          <ShieldCheck size={56} className="text-primary stroke-[3]" />
        </div>
        <div>
          <h1 className="text-5xl font-black italic tracking-tighter text-black uppercase leading-none">EWU HIVE</h1>
          <p className="text-black font-black uppercase tracking-[0.4em] text-[10px] mt-2">Student Ecosystem Protocol</p>
        </div>
      </div>

      {/* Auth Card */}
      <div className="w-full max-w-sm bg-white border-4 border-black p-8 brutalist-shadow space-y-8">
        {mode !== 'update_password' && (
          <div className="flex border-4 border-black p-1 bg-black gap-1">
            <button 
              type="button"
              onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
              className={`flex-1 py-3 text-xs font-black uppercase transition-all ${mode === 'login' ? 'bg-primary text-black' : 'text-primary/40 hover:text-primary'}`}
            >
              ENTER
            </button>
            <button 
              type="button"
              onClick={() => { setMode('signup'); setError(null); setSuccess(null); }}
              className={`flex-1 py-3 text-xs font-black uppercase transition-all ${mode === 'signup' ? 'bg-primary text-black' : 'text-primary/40 hover:text-primary'}`}
            >
              JOIN
            </button>
          </div>
        )}

        {mode === 'update_password' && (
          <div className="text-center">
            <h2 className="text-xl font-black uppercase tracking-widest text-black">RESET PASSWORD</h2>
            <p className="text-xs font-bold text-black/60 mt-2">ENTER YOUR NEW PASSWORD</p>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-6">
          {error && (
            <div className="bg-black text-white p-4 border-l-8 border-red-500 flex items-start gap-3">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-500" strokeWidth={3} />
              <p className="text-[10px] font-black leading-tight uppercase tracking-widest">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-black text-white p-4 border-l-8 border-green-500 flex items-start gap-3">
              <ShieldCheck size={16} className="shrink-0 mt-0.5 text-green-500" strokeWidth={3} />
              <p className="text-[10px] font-black leading-tight uppercase tracking-widest">{success}</p>
            </div>
          )}

          <div className="space-y-4">
            {(mode === 'login' || mode === 'signup' || mode === 'forgot_password') && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">HIVE IDENTITY</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-black" strokeWidth={3} />
                  <input 
                    type="email" 
                    required
                    placeholder="ID@STD.EWUBD.EDU"
                    className="w-full bg-white border-4 border-black py-4 pl-12 pr-4 text-xs font-black uppercase focus:outline-none focus:bg-primary/10 tracking-widest"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'signup' || mode === 'update_password') && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">
                    {mode === 'update_password' ? 'NEW PASS KEY' : 'ECOSYSTEM PASS'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => { setMode('forgot_password'); setError(null); setSuccess(null); }}
                      className="text-[10px] font-black uppercase text-black hover:underline"
                    >
                      LOST KEY?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-black" strokeWidth={3} />
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    className="w-full bg-white border-4 border-black py-4 pl-12 pr-4 text-xs font-black uppercase focus:outline-none focus:bg-primary/10 tracking-widest"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {mode === 'forgot_password' && (
            <button 
              type="button"
              onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
              className="w-full text-xs font-black uppercase text-black hover:underline mb-2 block text-center"
            >
              BACK TO LOGIN
            </button>
          )}

          <button 
            disabled={loading}
            className="w-full bg-black text-primary border-4 border-black py-4 brutalist-shadow-primary font-black uppercase italic tracking-tighter flex items-center justify-center gap-2 hover:bg-white hover:text-black transition-all active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:opacity-50"
          >
            {loading ? (
              <div className="animate-spin h-5 w-5 border-4 border-primary border-b-transparent"></div>
            ) : (
              <>
                {mode === 'login' && <><LogIn size={20} className="text-primary stroke-[3]" /> ENTER HIVE</>}
                {mode === 'signup' && <><UserPlus size={20} className="text-primary stroke-[3]" /> JOIN THE SWARM</>}
                {mode === 'forgot_password' && <><RefreshCw size={20} className="text-primary stroke-[3]" /> RESET PASS KEY</>}
                {mode === 'update_password' && <><KeyRound size={20} className="text-primary stroke-[3]" /> UPDATE PASS KEY</>}
              </>
            )}
          </button>
        </form>
      </div>

      <div className="text-black font-black uppercase tracking-[0.6em] text-[8px] opacity-40">
        EAST WEST UNIVERSITY • DHAKA
      </div>
    </div>
  );
};
