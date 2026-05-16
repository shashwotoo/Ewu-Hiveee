import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { MarketplaceItem } from '@/types';
import { Search, Tag, MessageCircle, MapPin, MoreHorizontal, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MOCK_MARKET_ITEMS } from '@/lib/mockData';

export const MarketplacePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');

  const categories = ['All', 'Books', 'Gadget', 'Dorm', 'Clothes', 'Other'];

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      let query = supabase.from('marketplace').select('*, profiles(name)');
      
      if (category !== 'All') {
        query = query.eq('category', category);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        setItems(data);
      } else {
        setItems(MOCK_MARKET_ITEMS.filter(item => category === 'All' || item.category === category));
      }
      setLoading(false);
    };

    fetchItems();
  }, [category]);

  const handleChatToDeal = (sellerId: string) => {
    if (!user) return navigate('/auth');
    navigate(`/chat?recipient=${sellerId}`);
  };

  return (
    <div className="p-6 space-y-8">
      {/* Category Pills */}
      <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-5 py-2 border-2 border-black text-[10px] font-black uppercase tracking-widest transition-all ${
              category === cat ? 'bg-black text-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'bg-white text-black hover:bg-primary/20'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Hero Ad */}
      <div className="bg-primary brutalist-border p-6 relative overflow-hidden flex items-center justify-between shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="space-y-1 relative z-10">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black">Direct Meets</p>
          <h2 className="text-3xl font-black italic italic tracking-tighter uppercase leading-none">Market Snap</h2>
          <p className="text-xs font-bold uppercase mt-2 opacity-70">Meet at Gate 1 or Plaza.</p>
        </div>
        <ShoppingBag size={64} className="opacity-10 -rotate-12 absolute -right-4 -bottom-4" strokeWidth={3} />
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 flex justify-center py-10">
            <div className="animate-spin h-8 w-8 border-4 border-black border-b-primary"></div>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="bg-white border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              <div className="aspect-square bg-gray-100 relative border-b-2 border-black">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Tag size={40} className="text-black/5 stroke-[3]" />
                  </div>
                )}
                <div className="absolute top-2 left-2 bg-black text-primary text-[10px] font-black px-2 py-0.5">
                   ৳{item.price}
                </div>
              </div>
              <div className="p-3 space-y-3 flex-1 flex flex-col">
                <div className="flex-1">
                  <h4 className="text-[10px] font-black uppercase leading-tight line-clamp-2">{item.title}</h4>
                  <div className="flex items-center gap-1 text-[8px] font-bold uppercase opacity-40 mt-1">
                    <MapPin size={8} />
                    <span>EWU Campus Zone</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleChatToDeal(item.seller_id)}
                  className="w-full bg-black text-primary py-2 text-[9px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(250,204,21,1)] flex items-center justify-center gap-1.5 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                >
                  <MessageCircle size={12} strokeWidth={3} />
                  Chat to Deal
                </button>
              </div>
            </div>
          ))
        )}
        {!loading && items.length === 0 && (
          <div className="col-span-2 text-center py-24 brutalist-border-thin bg-black/5 font-black uppercase text-xs tracking-[0.3em] opacity-20">
            NO ASSETS FOUND
          </div>
        )}
      </div>
    </div>
  );
};
