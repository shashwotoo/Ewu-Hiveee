import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Note } from '@/types';
import { Search, Plus, FileText, Download, User, Share2 } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { MOCK_NOTES } from '@/lib/mockData';

export const NoteZone: React.FC = () => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const fetchNotes = async () => {
    setLoading(true);
    let query = supabase.from('notes').select('*, profiles(name, fame_score)');
    
    if (searchQuery) {
      query = query.or(`title.ilike.%${searchQuery}%,course_code.ilike.%${searchQuery}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (!error && data && data.length > 0) {
      setNotes(data);
    } else {
      setNotes(MOCK_NOTES);
    }
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(fetchNotes, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleDownload = async (note: Note) => {
    await supabase.rpc('increment_note_download', { note_id: note.id });
    if (note.uploader_id) {
       await supabase.rpc('increment_fame_score', { profile_id: note.uploader_id });
    }
    window.open(note.file_url, '_blank', 'noreferrer');
    fetchNotes();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-black" size={18} strokeWidth={3} />
        <input
          type="text"
          placeholder="SEARCH SUBJECTS..."
          className="w-full bg-white border-4 border-black py-4 pl-12 pr-4 text-xs font-black uppercase tracking-widest focus:outline-none focus:bg-primary/10 transition-all placeholder:text-black/30"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Upload Button */}
      <button 
        onClick={() => setIsUploading(!isUploading)}
        className="w-full bg-black text-white py-4 brutalist-shadow-primary font-black uppercase italic tracking-tighter flex items-center justify-center gap-2 hover:bg-white hover:text-black hover:border-4 hover:border-black transition-all active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
      >
        <Plus size={20} className="text-primary stroke-[4]" />
        Share Resources
      </button>

      {/* Note List */}
      <div className="space-y-6 pt-2">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin h-8 w-8 border-4 border-black border-b-primary"></div>
          </div>
        ) : (
          notes.map((note, idx) => (
            <div key={note.id} className="bg-white border-4 border-black p-6 brutalist-shadow hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all space-y-4 group">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-black flex items-center justify-center shrink-0">
                    <FileText size={24} className="text-primary stroke-[3]" />
                  </div>
                  <div>
                    <h3 className="font-black uppercase text-sm leading-tight group-hover:underline decoration-primary decoration-4 underline-offset-4">{note.title}</h3>
                    <p className="text-[10px] font-bold text-black/50 mt-1 uppercase tracking-widest">{note.course_code}</p>
                  </div>
                </div>
                <button className="text-black/20 hover:text-black transition-colors shrink-0">
                  <Share2 size={20} strokeWidth={3} />
                </button>
              </div>

              <div className="flex items-center justify-between pt-4 border-t-2 border-black/5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-black"></div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black uppercase text-black">{note.profiles?.name || 'MEMBER'}</span>
                    <span className="text-[8px] font-bold uppercase text-primary bg-black px-1 self-start mt-0.5">Fame: {note.profiles?.fame_score || 0}</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleDownload(note)}
                  className="bg-black text-primary px-4 py-2 text-[10px] font-black uppercase tracking-wider flex items-center gap-2 hover:bg-white hover:text-black hover:border-2 hover:border-black transition-all"
                >
                  <Download size={14} strokeWidth={3} />
                  Download
                  <span className="bg-primary text-black px-1 ml-1">{note.downloads}</span>
                </button>
              </div>
            </div>
          ))
        )}
        {!loading && notes.length === 0 && (
          <div className="text-center py-16 space-y-4 brutalist-border-thin bg-white/50">
            <FileText size={48} className="mx-auto text-black/20" strokeWidth={3} />
            <p className="text-black font-black uppercase text-xs tracking-widest">Archive Empty</p>
          </div>
        )}
      </div>
    </div>
  );
};
