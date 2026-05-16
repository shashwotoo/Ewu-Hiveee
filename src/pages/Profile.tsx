import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { User, LogOut, Settings, ChevronRight, ShieldCheck, ShieldAlert, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabaseClient';

export const ProfilePage: React.FC = () => {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();
  
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  if (!user) return null;

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  const isVerified = user.user_metadata?.is_verified === true;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    setVerifying(true);

    // Mock verification: allow any 4-digit or more code for demo purposes
    if (verifyCode.length < 4) {
      setVerifyError('INVALID CODE. ENTER 1234 TO VERIFY.');
      setVerifying(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        data: { is_verified: true }
      });

      if (error) throw error;
      
      // Auto close and refresh after a tiny delay
      setTimeout(() => {
        setShowVerifyModal(false);
        setVerifying(false);
        window.location.reload(); // Simple way to refresh user session data
      }, 500);

    } catch (err: any) {
      setVerifyError(err.message || 'VERIFICATION FAILED');
      setVerifying(false);
    }
  };

  return (
    <div className="p-6 space-y-10">
      {/* Profile Card */}
      <div className="bg-white brutalist-border p-8 brutalist-shadow space-y-8 relative overflow-hidden">
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-24 h-24 bg-black brutalist-border flex items-center justify-center shrink-0">
             <User size={64} className="text-primary stroke-[3]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-black uppercase italic tracking-tighter leading-none truncate">{profile?.name || 'HIVE MEMBER'}</h2>
              {isVerified ? (
                <ShieldCheck size={20} className="text-green-600 stroke-[3] shrink-0" />
              ) : (
                <ShieldAlert size={20} className="text-red-500 stroke-[3] shrink-0" />
              )}
            </div>
            
            <p className="text-[10px] font-black uppercase bg-black text-primary px-2 inline-block mb-3 tracking-widest">{profile?.dept || 'DEPT_PENDING'}</p>
            
            <div className="flex flex-col gap-2 mt-1">
              {isVerified ? (
                <span className="text-[8px] font-black uppercase tracking-widest text-green-600 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-600 rounded-full inline-block animate-pulse"></span>
                  VERIFIED MEMBER
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-[8px] font-black uppercase tracking-widest text-red-500 bg-red-100 px-1 border border-red-500">
                    NON-VERIFIED
                  </span>
                  <button 
                    onClick={() => setShowVerifyModal(true)}
                    className="text-[8px] font-black uppercase tracking-widest bg-yellow-300 border border-black hover:bg-black hover:text-white px-2 py-0.5 transition-colors"
                  >
                    VERIFY NOW
                  </button>
                </div>
              )}
              
              <div className="flex items-center gap-2 text-[8px] font-black uppercase opacity-40 mt-1">
                <span className="bg-black text-white px-1">ID: {profile?.student_id || 'UNKNOWN'}</span>
                <span>•</span>
                <span>MEMBER SINCE 2026</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t-4 border-black pt-8">
           <div className="bg-primary brutalist-border-thin p-4 flex flex-col items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-3xl font-black italic">{profile?.fame_score || 0}</span>
              <span className="text-[9px] font-black uppercase tracking-widest mt-1">Fame Points</span>
           </div>
           <div className="bg-white brutalist-border-thin p-4 flex flex-col items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-3xl font-black italic">{profile?.rating?.toFixed(1) || '0.0'}</span>
              <span className="text-[9px] font-black uppercase tracking-widest mt-1">Trust Skill</span>
           </div>
        </div>

        <div className="absolute top-4 right-4 opacity-10 rotate-12">
           <Settings size={80} strokeWidth={4} />
        </div>
      </div>

      {/* Menu Options */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-[0.3em] opacity-40 mb-2">Protocol Controls</h3>
        
        <button 
          onClick={() => navigate('/onboarding')}
          className="w-full bg-white border-4 border-black p-5 flex items-center justify-between hover:bg-primary transition-all group"
        >
          <span className="font-black uppercase tracking-widest text-xs">Edit Hive Identity</span>
          <ChevronRight size={20} className="group-hover:translate-x-2 transition-transform stroke-[3]" />
        </button>

        <button className="w-full bg-white border-4 border-black p-5 flex items-center justify-between hover:bg-primary transition-all group">
          <span className="font-black uppercase tracking-widest text-xs">Privacy Settings</span>
          <ChevronRight size={20} className="group-hover:translate-x-2 transition-transform stroke-[3]" />
        </button>

        <button 
          onClick={handleLogout}
          className="w-full bg-red-500 border-4 border-black p-5 flex items-center justify-between brutalist-shadow hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all group"
        >
          <span className="font-black uppercase tracking-widest text-xs text-white">Sever Hive Connection</span>
          <LogOut size={20} className="text-white stroke-[3]" />
        </button>
      </div>

      <div className="text-center">
        <p className="text-[8px] font-black uppercase tracking-widest opacity-20">EWU HIVE {isVerified ? 'VERIFIED' : 'GUEST'} PROTOCOL</p>
      </div>

      {/* Verification Modal */}
      {showVerifyModal && (
        <div className="fixed inset-0 bg-primary/90 flex items-center justify-center z-50 p-6 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white border-4 border-black p-8 brutalist-shadow relative space-y-6">
            <button 
              onClick={() => setShowVerifyModal(false)}
              className="absolute top-4 right-4 text-black hover:scale-110 transition-transform"
            >
               <X size={24} strokeWidth={3} />
            </button>
            
            <div className="text-center space-y-2">
               <ShieldCheck size={48} className="mx-auto text-primary stroke-[3]" />
               <h2 className="text-xl font-black uppercase tracking-widest">VERIFY IDENTITY</h2>
               <p className="text-[10px] font-bold uppercase opacity-50 px-4">
                 ENTER THE 4-DIGIT VERIFICATION CODE SENT TO YOUR EMAIL
               </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-4 pt-4">
              {verifyError && (
                <div className="bg-black text-white p-3 border-l-4 border-red-500">
                  <p className="text-[10px] font-black uppercase tracking-wider">{verifyError}</p>
                </div>
              )}
              
              <div className="space-y-1.5">
                 <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">VERIFICATION CODE</label>
                 <input 
                   type="text" 
                   maxLength={6}
                   required
                   placeholder="1234"
                   className="w-full bg-white border-4 border-black p-4 text-center text-xl font-black tracking-[0.5em] uppercase focus:outline-none focus:bg-primary/10"
                   value={verifyCode}
                   onChange={(e) => setVerifyCode(e.target.value)}
                 />
              </div>

              <button 
                disabled={verifying}
                className="w-full bg-primary border-4 border-black py-4 brutalist-shadow-sm font-black uppercase italic tracking-tighter hover:bg-black hover:text-white transition-all active:translate-x-[4px] active:translate-y-[4px] active:shadow-none mt-2"
              >
                {verifying ? 'VERIFYING...' : 'CONFIRM PROTOCOL'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
