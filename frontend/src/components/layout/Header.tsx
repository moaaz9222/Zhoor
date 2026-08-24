'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Leaf, LogOut, User as UserIcon } from 'lucide-react';
import { removeToken, isAuthenticated } from '@/lib/auth';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    removeToken();
    router.push('/login');
  };

  const navLinks = [
    { href: '/map-studio', label: 'Map Studio' },
    { href: '/optimizer', label: 'Optimizer' },
    { href: '/reports', label: 'Reports' },
  ];

  return (
    <header className="bg-forest text-white h-16 flex items-center justify-between px-6 shadow-md">
      <div className="flex items-center gap-2">
        <Leaf className="w-6 h-6 text-sage" />
        <span className="font-bold text-xl tracking-tight">UrbanCool AI</span>
      </div>
      
      <nav className="hidden md:flex items-center gap-6">
        {navLinks.map((link) => {
          const isActive = pathname.startsWith(link.href);
          return (
            <Link 
              key={link.href} 
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-sage ${isActive ? 'text-sage border-b-2 border-sage pb-1' : 'text-gray-300'}`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 text-sm text-gray-300">
          <UserIcon className="w-4 h-4" />
          <span>User</span>
        </div>
        <button 
          onClick={handleLogout}
          className="text-gray-300 hover:text-white transition-colors"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
