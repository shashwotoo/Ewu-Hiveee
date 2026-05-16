import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertCircle } from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [dept, setDept] = useState('');
  const [semester, setSemester] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Pre-fill from email or existing profile
  React.useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setStudentId(profile.student_id || '');
      setDept(profile.dept || '');
      setSemester(profile.semester || '');
    } else if (user?.email) {
      // Fallback for new users
      const possibleId = user.email.split('@')[0];
      setStudentId(possibleId);
    }
  }, [user, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setError(null);
    setLoading(true);

    try {
      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          name,
          student_id: studentId,
          dept,
          semester,
          fame_score: 0,
          rating: 0
        });

      if (upsertError) throw upsertError;

      await refreshProfile();
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'FAILED TO UPDATE PROFILE');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6 space-y-8">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-black brutalist-shadow-sm flex items-center justify-center mx-auto">
          <ShieldCheck size={32} className="text-primary stroke-[3]" />
        </div>
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-black uppercase leading-none">INITIALIZE PROTOCOL</h1>
          <p className="text-black font-black uppercase tracking-[0.2em] text-[10px] mt-2">Complete your Hive Identity</p>
        </div>
      </div>

      <div className="w-full max-w-sm bg-white border-4 border-black p-8 brutalist-shadow space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-black text-white p-4 border-l-8 border-red-500 flex items-start gap-3">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-500" strokeWidth={3} />
              <p className="text-[10px] font-black leading-tight uppercase tracking-widest">{error}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">FULL NAME</label>
            <input 
              type="text" 
              required
              className="w-full bg-white border-4 border-black p-3 text-xs font-black uppercase focus:outline-none focus:bg-primary/10 tracking-widest"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">STUDENT ID</label>
            <input 
              type="text" 
              required
              className="w-full bg-white border-4 border-black p-3 text-xs font-black uppercase focus:outline-none focus:bg-primary/10 tracking-widest"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">DEPARTMENT</label>
            <input 
              type="text" 
              required
              placeholder="E.G. CSE, EEE, BBA"
              className="w-full bg-white border-4 border-black p-3 text-xs font-black uppercase focus:outline-none focus:bg-primary/10 tracking-widest"
              value={dept}
              onChange={(e) => setDept(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">CURRENT SEMESTER</label>
            <input 
              type="text" 
              required
              placeholder="E.G. FALL 2026"
              className="w-full bg-white border-4 border-black p-3 text-xs font-black uppercase focus:outline-none focus:bg-primary/10 tracking-widest"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            />
          </div>

          <button 
            disabled={loading}
            className="w-full bg-black text-white py-4 brutalist-shadow-primary font-black uppercase italic tracking-tighter hover:bg-primary hover:text-black hover:border-4 hover:border-black transition-all active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:opacity-50 mt-6"
          >
            {loading ? 'SYNCING...' : 'SYNC IDENTITY'}
          </button>
        </form>
      </div>
    </div>
  );
};
