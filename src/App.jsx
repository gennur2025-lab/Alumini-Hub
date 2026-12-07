import React from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import AuthPage from './components/auth/AuthPage';
import MainShell from './components/layout/MainShell';

function AppContent() {
  const { authLoading, currentUser, needsOnboarding } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-[#1877F2] border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Connecting to AlumniHub...</p>
        </div>
      </div>
    );
  }

  if (!currentUser || needsOnboarding) {
    return <AuthPage />;
  }

  return <MainShell />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
