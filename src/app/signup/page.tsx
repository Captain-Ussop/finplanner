"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/useAuthStore';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const { setUser } = useAuthStore();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        }
      }
    });

    if (signUpError) {
      setError(signUpError.message);
      setIsLoading(false);
      return;
    }

    if (data.user) {
      setUser(data.user);
      router.push('/dashboard');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-none mt-[-10vh]">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-forest-700 dark:text-forest-500 mb-2">Join FinPlanner</h1>
          <p className="text-warmgray-500 dark:text-warmgray-400">Create your account to start managing wealth</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-800 bg-red-50 dark:bg-red-900/30 dark:text-red-400 rounded-lg">
              {error}
            </div>
          )}
          
          <div className="space-y-1">
            <label className="text-sm font-medium text-warmgray-700 dark:text-warmgray-300">Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-[#1A1A1A] border border-warmgray-300 dark:border-warmgray-700 rounded-btn focus:outline-none focus:ring-2 focus:ring-forest-500 focus:border-transparent transition-shadow"
              placeholder="Full Name"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-warmgray-700 dark:text-warmgray-300">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-[#1A1A1A] border border-warmgray-300 dark:border-warmgray-700 rounded-btn focus:outline-none focus:ring-2 focus:ring-forest-500 focus:border-transparent transition-shadow"
              placeholder="you@example.com"
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-sm font-medium text-warmgray-700 dark:text-warmgray-300">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-[#1A1A1A] border border-warmgray-300 dark:border-warmgray-700 rounded-btn focus:outline-none focus:ring-2 focus:ring-forest-500 focus:border-transparent transition-shadow"
              placeholder="Minimum 6 characters"
              minLength={6}
            />
          </div>

          <Button type="submit" variant="primary" className="w-full h-11 mt-2" isLoading={isLoading}>
            Sign up
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-warmgray-500 dark:text-warmgray-400">
          Already have an account? <Link href="/login" className="text-forest-600 dark:text-forest-400 font-semibold hover:underline">Sign in</Link>
        </div>
      </Card>
    </div>
  );
}
