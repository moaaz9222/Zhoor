'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Leaf } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { register } from '@/lib/api';
import { saveToken } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Municipality');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const { access_token } = await register(email, password, role.toLowerCase());
      saveToken(access_token);
      router.push('/map-studio');
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.message || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="w-full lg:w-1/2 bg-white flex flex-col justify-center items-center p-8 lg:p-24">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-12">
            <Leaf className="w-8 h-8 text-forest" />
            <h1 className="text-2xl font-bold text-forest tracking-tight">UrbanCool AI</h1>
          </div>
          
          <h2 className="text-3xl font-bold text-slate mb-2">Create an account</h2>
          <p className="text-gray-500 mb-8">Join us to start optimizing urban cooling.</p>
          
          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
            <Select
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              options={[
                { value: 'Municipality', label: 'Municipality' },
                { value: 'ESG', label: 'ESG Professional' },
                { value: 'Consultant', label: 'Urban Consultant' },
              ]}
            />
            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <Input
              label="Confirm Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
            />
            
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            
            <Button type="submit" variant="primary" className="w-full mt-6" isLoading={isLoading}>
              Sign Up
            </Button>
          </form>
          
          <p className="mt-8 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/login" className="text-forest font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-mint flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="z-10 max-w-lg text-center mb-12">
          <h2 className="text-4xl font-bold text-forest mb-4 leading-tight">
            We plant it so we can find shade under it
          </h2>
          <p className="text-lg text-slate opacity-80">
            Join the platform transforming urban environments with data-driven greening solutions.
          </p>
        </div>
        
        {/* Simple CSS illustration */}
        <div className="relative w-64 h-64 z-10">
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-32 bg-amber-800 rounded-sm"></div>
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-48 h-48 bg-leaf rounded-full opacity-90 blur-[2px]"></div>
          <div className="absolute top-4 left-1/4 w-32 h-32 bg-sage rounded-full opacity-80 mix-blend-multiply"></div>
          <div className="absolute top-8 right-1/4 w-40 h-40 bg-forest rounded-full opacity-70 mix-blend-multiply"></div>
        </div>
        
        {/* Decorative background circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-sage opacity-20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-leaf opacity-20 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
}
