import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthScreen } from '../views/AuthScreen.jsx';
import { OnboardingScreen } from '../views/OnboardingScreen.jsx';

export const AuthGate = ({ children }) => {
  const { backendReady, loading, session, profile } = useAuth();

  if (!backendReady) return children;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-warp-bg text-sm font-bold uppercase tracking-wide text-warp-muted">
        Loading Warp-Out...
      </div>
    );
  }

  if (!session) return <AuthScreen />;
  if (!profile) return <OnboardingScreen />;

  return children;
};
