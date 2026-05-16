import React from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Home, NotebookPen, Star, ShoppingBag, Briefcase, MessageSquare, User, Bell } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '@/lib/AuthContext';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      cn(
        "flex flex-col items-center justify-center space-y-1 w-full py-2 transition-colors",
        isActive ? "text-primary" : "text-gray-500 hover:text-black"
      )
    }
  >
    <Icon size={24} />
    <span className="text-[10px] font-medium">{label}</span>
  </NavLink>
);

export const Layout: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  const getTitle = () => {
    switch (location.pathname) {
      case '/': return 'EWU Hive';
      case '/notes': return 'Note Zone';
      case '/faculty': return 'Faculty Reviews';
      case '/marketplace': return 'Marketplace';
      case '/tasks': return 'Task Helper';
      case '/chat': return 'Messages';
      case '/profile': return 'My Profile';
      default: return 'EWU Hive';
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white max-w-md mx-auto relative border-x-8 border-black shadow-[12px_0px_0px_0px_rgba(0,0,0,1)]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white text-black px-6 py-4 flex items-center justify-between border-b-4 border-black">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black flex items-center justify-center shrink-0">
            <span className="text-primary font-black text-2xl">H</span>
          </div>
          <h1 className="text-2xl font-black italic tracking-tighter uppercase">{getTitle()}</h1>
        </div>
        <div className="flex items-center space-x-3">
          <button className="p-1 hover:bg-primary border-2 border-transparent hover:border-black transition-colors relative">
            <Bell size={24} />
            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 border-2 border-black"></span>
          </button>
          <Link to="/profile" className="p-1 hover:bg-primary border-2 border-transparent hover:border-black transition-colors">
            <User size={24} />
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pb-24 overflow-y-auto bg-primary/10">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t-4 border-black flex justify-around items-center z-50">
        <NavItem to="/" icon={Home} label="Home" />
        <NavItem to="/notes" icon={NotebookPen} label="Notes" />
        <NavItem to="/faculty" icon={Star} label="Faculty" />
        <NavItem to="/marketplace" icon={ShoppingBag} label="Market" />
        <NavItem to="/tasks" icon={Briefcase} label="Tasks" />
        <NavItem to="/chat" icon={MessageSquare} label="Chat" />
      </nav>
    </div>
  );
};
