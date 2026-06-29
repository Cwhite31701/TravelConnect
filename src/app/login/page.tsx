'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Compass, Mail, Lock, User, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

function LoginContent() {
  const { user, login, signup, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if redirect query asks for signup
    if (searchParams.get('signup') === 'true') {
      setIsSignUp(true);
    }
  }, [searchParams]);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        await signup(email, password, fullName);
      } else {
        await login(email, password);
      }
      router.push('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
      {/* Background spotlights */}
      <div className="absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-primary/10 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-indigo-500/10 blur-[80px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 rounded-3xl border border-border bg-card/60 glass shadow-2xl space-y-6"
      >
        {/* Brand header */}
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Compass className="h-6 w-6 animate-spin-slow" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {isSignUp ? 'Create your Account' : 'Welcome back'}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isSignUp ? 'Join Travel Connect to start saving trips' : 'Sign in to access your saved itineraries'}
          </p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl">
            {error}
          </div>
        )}

        {/* Form fields */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/30 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                />
                <User className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. name@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/30 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
              />
              <Mail className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-muted-foreground">Password</label>
              {!isSignUp && (
                <a href="#" className="text-xs text-primary hover:underline">Forgot password?</a>
              )}
            </div>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/30 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
              />
              <Lock className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || authLoading}
            className="w-full mt-2 rounded-xl bg-primary text-primary-foreground py-3 px-4 font-semibold text-sm hover:bg-primary-hover shadow-lg hover:shadow-primary/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>{isSignUp ? 'Sign Up' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-border"></div>
          <span className="flex-shrink mx-4 text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Demo Quick Access</span>
          <div className="flex-grow border-t border-border"></div>
        </div>

        {/* Quick Demo Access button */}
        <button
          onClick={() => {
            setEmail('demo@travelconnect.ai');
            setPassword('demopass123');
            setFullName('Demo Traveler');
            setIsSignUp(false);
          }}
          className="w-full flex items-center justify-center gap-1.5 bg-secondary hover:bg-accent border border-border text-xs py-2.5 rounded-xl text-foreground font-medium transition-colors cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>Autofill Demo Credentials</span>
        </button>

        {/* Toggle link */}
        <div className="text-center text-xs text-muted-foreground pt-2">
          {isSignUp ? 'Already have an account?' : "Don't have an account yet?"}{' '}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-primary font-semibold hover:underline cursor-pointer"
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
