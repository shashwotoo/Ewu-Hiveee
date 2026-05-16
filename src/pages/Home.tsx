import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Note, FacultyReview } from '@/types';
import { NotebookPen, Star, ArrowRight, TrendingUp, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { MOCK_NOTES, MOCK_REVIEWS } from '@/lib/mockData';

export const HomePage: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [reviews, setReviews] = useState<FacultyReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [notesRes, reviewsRes] = await Promise.all([
        supabase
          .from('notes')
          .select('*, profiles(name)')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('faculty_reviews')
          .select('*, profiles(name)')
          .order('created_at', { ascending: false })
          .limit(5)
      ]);

      if (notesRes.data && notesRes.data.length > 0) {
        setNotes(notesRes.data);
      } else {
        setNotes(MOCK_NOTES.slice(0, 5));
      }
      
      if (reviewsRes.data && reviewsRes.data.length > 0) {
        setReviews(reviewsRes.data);
      } else {
        setReviews(MOCK_REVIEWS.slice(0, 5));
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin h-12 w-12 border-4 border-black border-b-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-10">
      {/* Hero Stats */}
      <div className="bg-white brutalist-border brutalist-shadow p-8 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-black italic tracking-tighter uppercase mb-2">Hive Feed</h2>
          <p className="text-xs font-bold uppercase opacity-60 mb-6 tracking-widest">Dhaka • EWU Ecosystem</p>
          <div className="flex gap-8">
            <div className="flex flex-col">
              <span className="font-black text-2xl leading-none">1.2k</span>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Notes Shared</span>
            </div>
            <div className="flex flex-col border-l-2 border-black pl-8">
              <span className="font-black text-2xl leading-none">450</span>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Verified Reviews</span>
            </div>
          </div>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-10">
          <TrendingUp size={120} strokeWidth={4} />
        </div>
      </div>

      {/* Latest Notes Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b-4 border-black pb-2">
          <h3 className="text-xl font-black italic uppercase flex items-center gap-2">
            <NotebookPen size={20} className="text-primary stroke-[3]" />
            Note Zone
          </h3>
          <Link to="/notes" className="px-3 py-1 bg-black text-primary text-[10px] font-black uppercase tracking-widest">
            ALL
          </Link>
        </div>
        <div className="space-y-4">
          {notes.map((note, idx) => (
            <div key={note.id} className="bg-white border-2 border-black brutalist-shadow-sm p-4 flex items-center gap-4 hover:bg-primary transition-colors cursor-pointer group">
              <div className="text-2xl font-black opacity-20 group-hover:opacity-100 transition-opacity">0{idx + 1}</div>
              <div className="flex-1 overflow-hidden">
                <h4 className="font-black uppercase text-sm truncate">{note.title}</h4>
                <p className="text-[10px] font-bold opacity-60">{note.course_code} • {note.profiles?.name || 'Anonymous'}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-black text-xs">{note.downloads}</p>
                <p className="text-[8px] uppercase font-bold opacity-60">Saved</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Faculty Feed Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b-4 border-black pb-2">
          <h3 className="text-xl font-black italic uppercase flex items-center gap-2">
            <Star size={20} className="text-primary fill-primary stroke-black" />
            Faculty Feed
          </h3>
          <Link to="/faculty" className="px-3 py-1 bg-black text-primary text-[10px] font-black uppercase tracking-widest">
            ALL
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white border-4 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none translate-y-0 hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-black text-lg leading-tight">{review.faculty_name}</h4>
                  <p className="text-[10px] font-bold uppercase text-primary bg-black px-2 inline-block">Dept: {review.dept}</p>
                </div>
                <div className="flex flex-col items-end">
                  <div className="text-lg font-black leading-none">★ ★ ★ ★</div>
                  <span className="text-[8px] font-bold uppercase opacity-60">Verified Review</span>
                </div>
              </div>
              <p className="text-xs font-medium leading-relaxed italic mb-4">"{review.comment}"</p>
              <div className="flex items-center justify-between border-t-2 border-black pt-3">
                <div className="flex items-center gap-2">
                   <div className="w-5 h-5 bg-black"></div>
                   <span className="text-[9px] font-black uppercase">{review.is_anonymous ? 'Anonymous' : (review.profiles?.name || 'Member')}</span>
                </div>
                <span className="text-[9px] font-bold opacity-40">{formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
