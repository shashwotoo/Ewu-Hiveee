import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { FacultyReview } from '@/types';
import { Star, MessageSquare, Plus, Search, Filter, ArrowLeft, ExternalLink, Mail, MapPin } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { MOCK_REVIEWS } from '@/lib/mockData';
import { allFaculty, Faculty } from '@/lib/facultyData';

export const FacultyReviewPage: React.FC = () => {
  const { user, profile } = useAuth();
  
  // View states
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);
  const [showAddReview, setShowAddReview] = useState(false);

  // Directory states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState<string>('All');
  const [facultySortOrder, setFacultySortOrder] = useState<'name' | 'rating-high' | 'rating-low'>('name');
  const [allReviewsAgg, setAllReviewsAgg] = useState<Record<string, { total: number, count: number }>>({});
  
  // Reviews states
  const [reviews, setReviews] = useState<FacultyReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'rating-high' | 'rating-low'>('newest');

  // Form states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    rating_teaching: 0,
    rating_marking: 0,
    rating_helpfulness: 0,
    comment: '',
    is_anonymous: false
  });

  const fetchAllReviewsAgg = async () => {
    const { data } = await supabase.from('faculty_reviews').select('faculty_name, rating_teaching, rating_marking, rating_helpfulness');
    const dbReviews = data || [];
    const combined = [...MOCK_REVIEWS, ...dbReviews];
    const agg: Record<string, { total: number, count: number }> = {};
    for (const r of combined) {
        const key = r.faculty_name.toLowerCase();
        if (!agg[key]) agg[key] = { total: 0, count: 0 };
        const avg = (r.rating_teaching + r.rating_marking + r.rating_helpfulness) / 3;
        agg[key].total += avg;
        agg[key].count += 1;
    }
    setAllReviewsAgg(agg);
  };

  useEffect(() => {
    fetchAllReviewsAgg();
  }, []);

  const getFacultyAvgRating = (name: string) => {
    const agg = allReviewsAgg[name.toLowerCase()];
    if (!agg) return 0;
    return agg.total / agg.count;
  };

  const fetchReviews = async (facultyName: string) => {
    setLoadingReviews(true);
    let query = supabase.from('faculty_reviews').select('*, profiles(name)').eq('faculty_name', facultyName);

    const { data, error } = await query;
    let fetchedData = data || [];
    
    // Also include mock data for demonstrations
    const mockDataForFaculty = MOCK_REVIEWS.filter(r => r.faculty_name.toLowerCase() === facultyName.toLowerCase());
    
    let combined = [...fetchedData, ...mockDataForFaculty];

    // Sort locally
    const sortedData = combined.sort((a, b) => {
      if (sortOrder === 'newest') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      const avgA = (a.rating_teaching + a.rating_marking + a.rating_helpfulness) / 3;
      const avgB = (b.rating_teaching + b.rating_marking + b.rating_helpfulness) / 3;
      
      if (sortOrder === 'rating-high') return avgB - avgA;
      if (sortOrder === 'rating-low') return avgA - avgB;
      return 0;
    });

    setReviews(sortedData);
    setLoadingReviews(false);
  };

  useEffect(() => {
    if (selectedFaculty) {
      fetchReviews(selectedFaculty.name);
    }
  }, [selectedFaculty, sortOrder]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedFaculty) return;
    
    if (formData.rating_teaching === 0 || formData.rating_marking === 0 || formData.rating_helpfulness === 0) {
      setErrorMsg('Please provide all three ratings.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const { error } = await supabase.from('faculty_reviews').insert({
        faculty_name: selectedFaculty.name,
        dept: selectedFaculty.department || 'CSE',
        rating_teaching: formData.rating_teaching,
        rating_marking: formData.rating_marking,
        rating_helpfulness: formData.rating_helpfulness,
        comment: formData.comment,
        is_anonymous: formData.is_anonymous,
        user_id: user.id
      });

      if (error) {
        if (error.code === '23505') { // Unique violation
          setErrorMsg('You have already reviewed this faculty member.');
        } else {
          setErrorMsg(error.message);
        }
      } else {
        setShowAddReview(false);
        setFormData({ rating_teaching: 0, rating_marking: 0, rating_helpfulness: 0, comment: '', is_anonymous: false });
        fetchReviews(selectedFaculty.name);
        fetchAllReviewsAgg();
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStarsInput = (type: 'rating_teaching' | 'rating_marking' | 'rating_helpfulness') => (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => setFormData({ ...formData, [type]: star })}
          className="focus:outline-none"
        >
          <Star
            size={24}
            className={star <= formData[type] ? "text-primary fill-primary" : "text-black/20"}
            strokeWidth={2}
          />
        </button>
      ))}
    </div>
  );

  const renderStars = (rating: number) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={12}
          className={star <= rating ? "text-primary fill-primary" : "text-black/10"}
          strokeWidth={3}
        />
      ))}
    </div>
  );

  // Directory View
  if (!selectedFaculty) {
    const filteredFaculty = allFaculty.filter(f => 
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
      (filterDept === 'All' || f.department.includes(filterDept))
    ).sort((a, b) => {
      if (facultySortOrder === 'rating-high') {
         return getFacultyAvgRating(b.name) - getFacultyAvgRating(a.name);
      }
      if (facultySortOrder === 'rating-low') {
         return getFacultyAvgRating(a.name) - getFacultyAvgRating(b.name);
      }
      return a.name.localeCompare(b.name);
    });

    return (
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-black uppercase tracking-tighter italic">ALL FACULTY</h1>
        <p className="text-sm font-bold uppercase">Find and review your instructors</p>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-black" size={18} strokeWidth={3} />
            <input
              type="text"
              placeholder="SEARCH FACULTY BY NAME..."
              className="w-full bg-white border-4 border-black py-4 pl-12 pr-10 text-xs font-black uppercase tracking-widest focus:outline-none focus:bg-primary/10 transition-all placeholder:text-black/30 min-w-0"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black/50 hover:text-black"
                title="Clear Search"
              >
                ✕
              </button>
            )}
          </div>
          <div className="relative w-full sm:w-64 shrink-0">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-black" size={18} strokeWidth={3} />
            <select
              title="Filter by Department"
              className="w-full bg-white border-4 border-black py-4 pl-12 pr-4 text-xs font-black uppercase tracking-widest focus:outline-none focus:bg-primary/10 transition-all appearance-none cursor-pointer"
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
            >
              <option value="All">ALL DEPARTMENTS</option>
              <option value="Computer Science">CSE</option>
              <option value="Business Administration">BBA</option>
              <option value="Economics">ECONOMICS</option>
              <option value="Law">LAW</option>
            </select>
          </div>
          <div className="relative w-full sm:w-48 shrink-0">
            <select
              title="Sort Faculty"
              className="w-full bg-white border-4 border-black py-4 px-4 text-xs font-black uppercase tracking-widest focus:outline-none focus:bg-primary/10 transition-all appearance-none cursor-pointer"
              value={facultySortOrder}
              onChange={(e) => setFacultySortOrder(e.target.value as any)}
            >
              <option value="name">SORT BY NAME</option>
              <option value="rating-high">RATING (HIGH)</option>
              <option value="rating-low">RATING (LOW)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
          {filteredFaculty.map((faculty) => (
            <div key={faculty.id} className="brutalist-card flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform cursor-pointer" onClick={() => setSelectedFaculty(faculty)}>
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center flex-1 min-w-0">
                <div className="w-24 h-24 shrink-0 border-4 border-black bg-white overflow-hidden relative">
                {faculty.imageUrl ? (
                  <img src={faculty.imageUrl} alt={faculty.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-black/5 text-black/30">
                    <Star size={24} strokeWidth={3} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                 <h3 className="font-black text-lg uppercase leading-tight italic truncate">{faculty.name}</h3>
                 <p className="text-[10px] font-black uppercase bg-black text-primary px-2 inline-block my-1 tracking-wider">{faculty.designation}</p>
                 {faculty.officeInfo && (
                   <p className="text-[10px] font-black uppercase text-black/60 truncate flex items-center gap-1 mt-1">
                     <MapPin size={10} /> {faculty.officeInfo}
                   </p>
                 )}
                 {faculty.email && (
                   <a href={`mailto:${faculty.email}`} className="text-[10px] font-black uppercase text-black/60 truncate flex items-center gap-1 mt-1 hover:text-black transition-colors">
                     <Mail size={10} /> {faculty.email}
                   </a>
                 )}
              </div>
              </div>
              <div className="shrink-0 self-end sm:self-center bg-black text-white p-2 text-center brutalist-shadow-primary border-2 border-black min-w-[50px]">
                 <span className="text-xl font-black italic leading-none block">
                    {getFacultyAvgRating(faculty.name) > 0 ? getFacultyAvgRating(faculty.name).toFixed(1) : '-'}
                 </span>
                 <span className="text-[8px] font-black uppercase tracking-wider opacity-60 block mt-1">AVG</span>
              </div>
            </div>
          ))}
          {filteredFaculty.length === 0 && (
            <div className="col-span-full border-4 border-dashed border-black p-10 text-center font-black uppercase text-black/50">
               No faculty found matching your search.
            </div>
          )}
        </div>
      </div>
    );
  }

  // Detail View
  return (
    <div className="p-6 space-y-6 pb-20">
      <button 
        onClick={() => { setSelectedFaculty(null); setShowAddReview(false); }}
        className="text-xs font-black uppercase flex items-center gap-2 hover:bg-black hover:text-white border-2 border-transparent hover:border-black p-1 pr-3 -ml-1 transition-colors w-fit"
      >
        <ArrowLeft size={16} strokeWidth={3} />
        Back to Directory
      </button>

      {/* Faculty Profile Hero */}
      <div className="bg-white border-4 border-black p-6 brutalist-shadow">
         <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-32 h-32 shrink-0 border-4 border-black bg-white overflow-hidden relative">
              {selectedFaculty.imageUrl ? (
                <img src={selectedFaculty.imageUrl} alt={selectedFaculty.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-black/5 text-black/30">
                  <Star size={32} strokeWidth={3} />
                </div>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <h1 className="text-2xl font-black uppercase leading-tight italic">{selectedFaculty.name}</h1>
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] font-black uppercase bg-black text-primary px-2 py-1 tracking-wider">{selectedFaculty.designation}</span>
                <span className="text-[10px] font-black uppercase bg-primary border-2 border-black px-2 py-1 tracking-wider text-black">{selectedFaculty.department}</span>
              </div>
              
              <div className="space-y-1 mt-2 text-xs font-bold uppercase">
                {selectedFaculty.email && (
                  <a href={`mailto:${selectedFaculty.email}`} className="flex items-center gap-2 hover:underline">
                    <Mail size={14}/> {selectedFaculty.email}
                  </a>
                )}
                {selectedFaculty.officeInfo && <div className="flex items-center gap-2"><MapPin size={14}/> {selectedFaculty.officeInfo}</div>}
              </div>

              {selectedFaculty.profileLink && (
                <a href={selectedFaculty.profileLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[10px] font-black uppercase underline hover:bg-black hover:text-white p-1 transition-colors mt-2">
                  <ExternalLink size={12} />
                  Official Profile
                </a>
              )}
            </div>
         </div>
         {(selectedFaculty.academicBackground || selectedFaculty.researchInterests) && (
            <div className="mt-6 pt-4 border-t-4 border-black space-y-4">
               {selectedFaculty.academicBackground && (
                 <div>
                   <h4 className="text-[10px] font-black uppercase mb-1">Academic Background</h4>
                   <p className="text-xs font-medium leading-relaxed italic border-l-4 border-primary pl-3 py-1 bg-black/5">{selectedFaculty.academicBackground}</p>
                 </div>
               )}
               {selectedFaculty.researchInterests && (
                 <div>
                   <h4 className="text-[10px] font-black uppercase mb-1">Research Interests</h4>
                   <p className="text-xs font-medium leading-relaxed italic border-l-4 border-primary pl-3 py-1 bg-black/5">{selectedFaculty.researchInterests}</p>
                 </div>
               )}
            </div>
         )}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black uppercase italic tracking-tighter">Student Reviews</h2>
        <div className="flex gap-2 items-center">
            <select 
              value={sortOrder} 
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="border-2 border-black p-2 text-[10px] font-black uppercase appearance-none bg-white rounded-none cursor-pointer focus:outline-none focus:bg-primary/10 py-2 pl-2 pr-6"
            >
              <option value="newest">Newest First</option>
              <option value="rating-high">High to Low</option>
              <option value="rating-low">Low to High</option>
            </select>
        </div>
      </div>

      {!showAddReview ? (
        <button 
          onClick={() => setShowAddReview(true)}
          className="w-full border-4 border-dashed border-black text-black py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-primary/20 transition-all"
        >
          <Plus size={20} className="text-primary stroke-[4]" />
          Drop a Review
        </button>
      ) : (
        <div className="bg-white border-4 border-black p-6 brutalist-shadow space-y-4">
           <div className="flex justify-between items-center border-b-4 border-black pb-4 mb-4">
             <h3 className="font-black text-lg uppercase italic">Rate {selectedFaculty.name.split(' ')[0]}</h3>
             <button onClick={() => setShowAddReview(false)} className="text-[10px] font-black uppercase hover:underline">Cancel</button>
           </div>
           
           {errorMsg && (
             <div className="bg-black text-white p-3 font-bold text-xs uppercase brutalist-shadow-sm border-2 border-black">
               ERROR: {errorMsg}
             </div>
           )}

           <form onSubmit={handleAddReview} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase block">Teaching Style</label>
                  {renderStarsInput('rating_teaching')}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase block">Marking / Grading</label>
                  {renderStarsInput('rating_marking')}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase block">Helpfulness</label>
                  {renderStarsInput('rating_helpfulness')}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase block">Your Review</label>
                <textarea
                  required
                  placeholder="Tell us about your experience..."
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  className="w-full border-4 border-black p-4 text-sm font-bold min-h-[120px] focus:outline-none focus:bg-primary/10 transition-colors resize-y"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={formData.is_anonymous}
                  onChange={(e) => setFormData({ ...formData, is_anonymous: e.target.checked })}
                  className="w-5 h-5 border-2 border-black rounded-none accent-black"
                />
                <label htmlFor="anonymous" className="text-xs font-black uppercase cursor-pointer">
                  Post Anonymously (Hide my name)
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full brutalist-button-primary py-4 text-sm flex justify-center disabled:opacity-50"
              >
                {isSubmitting ? 'SUBMITTING...' : 'SUBMIT REVIEW'}
              </button>
           </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-6 flex flex-col">
        {loadingReviews ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin h-8 w-8 border-4 border-black border-b-primary"></div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="border-4 border-black p-10 text-center font-black uppercase text-black/50 bg-white">
            No reviews yet. Be the first to share your experience!
          </div>
        ) : (
          reviews.map((review) => {
            const avgRating = (review.rating_teaching + review.rating_marking + review.rating_helpfulness) / 3;
            return (
              <div key={review.id} className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                     <span className="text-black/40 text-xs font-black">—</span>
                     <span className="text-black text-xs font-black uppercase tracking-wider">
                       {review.is_anonymous ? 'HIDDEN BEE' : (review.profiles?.name || 'STUDENT')}
                     </span>
                  </div>
                  <div className="bg-black text-white p-2 min-w-[50px] text-center">
                    <span className="text-xl font-black leading-none italic">{avgRating.toFixed(1)}</span>
                    <span className="text-[8px] block font-black uppercase opacity-60">AVG</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-y-4 gap-x-2 py-4 border-y-2 border-black/5">
                  <div className="space-y-1">
                    <span className="text-[9px] text-black/40 font-black uppercase text-center block sm:text-left">Teaching</span>
                    <div className="flex justify-center sm:justify-start">{renderStars(review.rating_teaching)}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] text-black/40 font-black uppercase text-center block sm:text-left">Marking</span>
                    <div className="flex justify-center sm:justify-start">{renderStars(review.rating_marking)}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] text-black/40 font-black uppercase text-center block sm:text-left">Helpful</span>
                    <div className="flex justify-center sm:justify-start">{renderStars(review.rating_helpfulness)}</div>
                  </div>
                </div>

                <p className="text-sm font-medium leading-relaxed italic border-l-4 border-primary pl-4 py-1">
                  "{review.comment}"
                </p>

                <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest pt-2">
                  <span className="text-black/30">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
