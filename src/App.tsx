import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { Layout } from '@/components/Layout';
import { HomePage } from '@/pages/Home';
import { NoteZone } from '@/pages/NoteZone';
import { FacultyReviewPage } from '@/pages/FacultyReview';
import { MarketplacePage } from '@/pages/Marketplace';
import { TaskHelperPage } from '@/pages/TaskHelper';
import { ChatPage } from '@/pages/Chat';
import { AuthPage } from '@/pages/Auth';
import { ProfilePage } from '@/pages/Profile';
import { OnboardingPage } from '@/pages/Onboarding';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return (
    <div className="min-h-screen bg-primary flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-black"></div>
    </div>
  );
  
  if (!user) return <Navigate to="/auth" replace />;
  
  // Checking for profile completeness
  const isProfileComplete = profile && profile.name && profile.dept;
  
  if (!isProfileComplete && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }
  
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          
          <Route path="/onboarding" element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          } />

          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<HomePage />} />
            <Route path="notes" element={<NoteZone />} />
            <Route path="faculty" element={<FacultyReviewPage />} />
            <Route path="marketplace" element={<MarketplacePage />} />
            <Route path="tasks" element={<TaskHelperPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
