import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Task } from '@/types';
import { Briefcase, ShieldCheck, Clock, CheckCircle2, DollarSign, Plus, ArrowRight, Filter, X } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { MOCK_TASKS } from '@/lib/mockData';

export const TaskHelperPage: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', category: 'Other', price: '' });

  const categories = ['All', 'Academic Help', 'Design', 'Tutoring', 'Tech Support', 'Other'];
  const formCategories = categories.filter(c => c !== 'All');

  const fetchTasks = async () => {
    if (!user) return;
    setLoading(true);
    
    let query = supabase
      .from('tasks')
      .select('*, buyer:profiles!tasks_buyer_id_fkey(*), seller:profiles!tasks_seller_id_fkey(*)')
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    const { data, error } = await query;

    let fetchedTasks = data || [];
    if (error || fetchedTasks.length === 0) {
      fetchedTasks = MOCK_TASKS;
    }
    
    if (selectedCategory !== 'All') {
      setTasks(fetchedTasks.filter((t: Task) => t.category === selectedCategory));
    } else {
      setTasks(fetchedTasks);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();

    // Real-time task updates
    const subscription = supabase
      .channel('task_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchTasks();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user?.id, selectedCategory]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    try {
      const priceVal = parseFloat(newTask.price) || 0;
      const { error } = await supabase.from('tasks').insert([{
        title: newTask.title,
        description: newTask.description,
        category: newTask.category,
        price: priceVal,
        buyer_id: user.id,
        status: 'pending'
      }]);

      if (error) throw error;
      
      setShowModal(false);
      setNewTask({ title: '', description: '', category: 'Other', price: '' });
      fetchTasks();
    } catch (err: any) {
      console.error(err);
      alert('Error creating task: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'pending': return <Clock className="text-black" size={14} strokeWidth={3} />;
      case 'escrow': return <ShieldCheck className="text-black" size={14} strokeWidth={3} />;
      case 'delivered': return <Briefcase className="text-black" size={14} strokeWidth={3} />;
      case 'completed': return <CheckCircle2 className="text-black" size={14} strokeWidth={3} />;
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'pending': return 'bg-white border-2 border-black';
      case 'escrow': return 'bg-blue-400 border-2 border-black';
      case 'delivered': return 'bg-primary border-2 border-black';
      case 'completed': return 'bg-green-400 border-2 border-black';
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Escrow Banner */}
      <div className="bg-black text-white brutalist-border p-8 shadow-[8px_8px_0px_0px_rgba(250,204,21,1)]">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck size={20} className="text-primary" strokeWidth={3} />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Secure Hive Protocol</span>
        </div>
        <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none mb-3">Escrow System</h2>
        <p className="text-xs text-white/70 leading-relaxed font-bold uppercase tracking-tight italic">Hive holds funds. You confirm delivery. We release the buzz.</p>
      </div>

      <button 
        onClick={() => setShowModal(true)}
        className="w-full bg-white border-4 border-black p-4 brutalist-shadow text-black font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-primary transition-all active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
      >
        <Plus size={20} className="stroke-[4]" />
        Post Task Request
      </button>

      {/* Filter Categories */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <Filter size={16} className="text-black shrink-0" strokeWidth={3} />
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`shrink-0 border-2 border-black px-3 py-1 text-[10px] font-black uppercase transition-all ${
              selectedCategory === cat 
                ? 'bg-black text-white' 
                : 'bg-white text-black hover:bg-black/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
           <h3 className="text-lg font-black uppercase italic tracking-wider">Active Hive Tasks</h3>
           <div className="flex-1 h-1 bg-black"></div>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin h-8 w-8 border-4 border-black border-b-primary"></div>
          </div>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className="bg-white border-4 border-black p-6 brutalist-shadow space-y-5">
              <div className="flex justify-between items-start border-b-2 border-black pb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-black text-white px-2 py-0.5 text-[8px] font-black uppercase tracking-widest">
                      {task.category || 'Uncategorized'}
                    </span>
                  </div>
                  <h4 className="font-black uppercase text-base leading-tight italic">{task.title}</h4>
                  <p className="text-[9px] font-black uppercase text-black/40 mt-1 tracking-widest">ID: {task.id.slice(0, 8)}</p>
                </div>
                <div className="bg-black text-primary px-3 py-1 text-sm font-black italic">
                   ৳{task.price}
                </div>
              </div>

              {task.description && (
                <div className="text-xs font-bold text-black/80 font-mono">
                  {task.description}
                </div>
              )}

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                   <span className="text-[9px] font-black uppercase text-black/40 w-12 shrink-0">Status:</span>
                   <div className={`px-2 py-0.5 text-[9px] font-black uppercase flex items-center gap-1.5 ${getStatusColor(task.status)}`}>
                    {getStatusIcon(task.status)}
                    {task.status}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                   <span className="text-[9px] font-black uppercase text-black/40 w-12 shrink-0">Seller:</span>
                   <div className="bg-black text-white px-2 py-0.5 text-[9px] font-black uppercase italic">
                      {task.seller?.name || 'Searching...'}
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button className="bg-white border-2 border-black py-2 text-[9px] font-black uppercase hover:bg-black hover:text-white transition-all">
                  Details
                </button>
                <button className="bg-primary border-2 border-black py-2 text-[9px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all">
                  Release
                </button>
              </div>
            </div>
          ))
        )}
        
        {!loading && tasks.length === 0 && (
          <div className="text-center py-20 brutalist-border-thin bg-black/5 opacity-20">
            <Briefcase size={40} className="mx-auto text-black mb-2" strokeWidth={3} />
            <p className="font-black uppercase text-[10px] tracking-widest">Hive Silent</p>
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black w-full max-w-md brutalist-shadow">
            <div className="flex items-center justify-between border-b-4 border-black p-4 bg-primary">
              <h3 className="font-black uppercase italic text-xl">New Request</h3>
              <button onClick={() => setShowModal(false)} className="hover:scale-110 transition-transform">
                <X size={24} strokeWidth={3} />
              </button>
            </div>
            
            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase mb-1">Title <span className="text-red-500">*</span></label>
                <input 
                  required
                  type="text" 
                  value={newTask.title}
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                  className="w-full border-4 border-black p-3 text-sm font-black uppercase bg-white focus:outline-none focus:bg-primary/10 transition-colors"
                  placeholder="Need help with..."
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase mb-1">Description <span className="text-red-500">*</span></label>
                <textarea 
                  required
                  rows={3}
                  value={newTask.description}
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                  className="w-full border-4 border-black p-3 text-sm font-bold bg-white focus:outline-none focus:bg-primary/10 transition-colors resize-none"
                  placeholder="Elaborate on the task..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase mb-1">Category <span className="text-red-500">*</span></label>
                  <select 
                    value={newTask.category}
                    onChange={e => setNewTask({...newTask, category: e.target.value})}
                    className="w-full border-4 border-black p-3 text-xs font-black uppercase appearance-none bg-white rounded-none cursor-pointer focus:outline-none focus:bg-primary/10"
                  >
                    {formCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase mb-1">Price (৳) <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black">৳</span>
                    <input 
                      required
                      type="number" 
                      min="0"
                      value={newTask.price}
                      onChange={e => setNewTask({...newTask, price: e.target.value})}
                      className="w-full border-4 border-black p-3 pl-8 text-sm font-black uppercase bg-white focus:outline-none focus:bg-primary/10 transition-colors"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-white border-4 border-black p-3 font-black uppercase text-xs hover:bg-black hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-primary border-4 border-black p-3 font-black uppercase text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Posting...' : 'Post Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
