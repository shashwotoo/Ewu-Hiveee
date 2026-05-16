import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Message, Profile } from '@/types';
import { Send, Image as ImageIcon, CheckCheck, User, Paperclip } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useLocation } from 'react-router-dom';
import { MOCK_MESSAGES } from '@/lib/mockData';

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [recipient, setRecipient] = useState<Profile | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const queryParams = new URLSearchParams(location.search);
  const recipientId = queryParams.get('recipient');

  useEffect(() => {
    if (recipientId) {
      // Fetch recipient info
      supabase.from('profiles').select('*').eq('id', recipientId).single().then(({ data }) => {
        setRecipient(data);
      });

      // Fetch message history
      fetchMessages();

      // Subscribe to real-time messages
      const subscription = supabase
        .channel(`chat:${user?.id}:${recipientId}`)
        .on('postgres_changes', { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'messages',
          filter: `receiver_id=eq.${user?.id}`
        }, (payload) => {
          const msg = payload.new as Message;
          if (msg.sender_id === recipientId) {
            setMessages(prev => [...prev, msg]);
          }
        })
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [recipientId, user?.id]);

  const fetchMessages = async () => {
    if (!user || !recipientId) return;
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${recipientId}),and(sender_id.eq.${recipientId},receiver_id.eq.${user.id})`)
      .order('created_at', { ascending: true });

    if (!error && data && data.length > 0) {
      setMessages(data);
    } else {
      setMessages(MOCK_MESSAGES);
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !user || !recipientId) return;
    
    const newMessage = {
      sender_id: user.id,
      receiver_id: recipientId,
      content: input.trim(),
    };

    const { data, error } = await supabase.from('messages').insert(newMessage).select().single();
    
    if (!error && data) {
      setMessages(prev => [...prev, data as Message]);
      setInput('');
    }
  };

  if (!recipientId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center space-y-4">
        <div className="bg-black p-6 brutalist-shadow">
          <MessageSquare size={64} className="text-primary stroke-[3]" />
        </div>
        <h2 className="text-xl font-black uppercase tracking-tighter italic">Select a Hive member to chat</h2>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-primary/5">
      {/* Recipient Header */}
      <div className="bg-white border-b-4 border-black p-4 flex items-center gap-4 sticky top-0 z-10">
        <div className="w-10 h-10 bg-black flex items-center justify-center shrink-0">
           <User size={24} className="text-primary stroke-[3]" />
        </div>
        <div>
          <h3 className="font-black uppercase text-sm leading-none">{recipient?.name || 'Loading...'}</h3>
          <span className="text-[9px] font-bold uppercase text-green-600 flex items-center gap-1 mt-1">
             <div className="w-1.5 h-1.5 bg-green-600 animate-pulse"></div>
             Active
          </span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => {
          const isMe = msg.sender_id === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-4 border-2 border-black ${
                isMe ? 'bg-black text-white brutalist-shadow-sm' : 'bg-white text-black brutalist-shadow-sm'
              }`}>
                <p className="text-xs font-medium leading-relaxed">{msg.content}</p>
                <div className={`text-[8px] font-bold uppercase mt-2 flex items-center justify-end gap-1 ${isMe ? 'text-primary' : 'text-black/30'}`}>
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {isMe && <CheckCheck size={10} />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t-4 border-black flex gap-3 sticky bottom-0">
        <input
          type="text"
          placeholder="TYPE MESSAGE..."
          className="flex-1 bg-white border-2 border-black px-4 py-3 text-xs font-bold uppercase focus:outline-none focus:bg-primary/10 tracking-widest"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button 
          onClick={handleSend}
          className="bg-black text-primary p-3 border-2 border-black hover:bg-white hover:text-black transition-all flex items-center justify-center"
        >
          <Send size={24} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
};

const MessageSquare = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);
