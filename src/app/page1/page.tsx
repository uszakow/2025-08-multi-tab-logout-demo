'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import TicketCard from '@/components/TicketCard';

interface User {
  id: number;
  username: string;
}

interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
}

export default function Page1() {
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const router = useRouter();

  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/verify');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const loadTickets = async () => {
    setTicketsLoading(true);
    try {
      // Using unprotected endpoint to demonstrate the bug
      // This allows loading tickets even after logout on another tab
      const response = await fetch('/api/tickets-no-auth');
      if (response.ok) {
        const data = await response.json();
        setTickets(data.tickets);
      } else {
        console.error('Failed to load tickets');
      }
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setTicketsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Page 1 - No Logout Detection</h1>
              <p className="text-gray-600 mt-1">Welcome, {user.username}!</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Warning message */}
        <div className="bg-yellow-200 border-2 border-yellow-500 text-yellow-800 px-6 py-4 rounded-lg mb-6 text-center">
          <div className="text-xl font-bold">
            🤷‍♂️ I have no idea if you logged out on another tab
          </div>
        </div>

        {/* Security Bug Warning */}
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <strong>⚠️ Security Bug Demo:</strong> This page uses an unprotected API endpoint that doesn&apos;t check authentication. 
          You can still load tickets even after logging out on another tab - this demonstrates a serious security vulnerability!
        </div>

        {/* Navigation */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-wrap space-x-4 text-sm">
            <span className="font-medium text-indigo-600">Page 1 (Current)</span>
            <a href="/page2" className="text-gray-600 hover:text-indigo-600">Page 2 (Request Validation)</a>
            <a href="/page3" className="text-gray-600 hover:text-indigo-600">Page 3 (LocalStorage)</a>
            <a href="/page4" className="text-gray-600 hover:text-indigo-600">Page 4 (Broadcast API)</a>
          </div>
        </div>

        {/* Load tickets section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <button
            onClick={loadTickets}
            disabled={ticketsLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md disabled:opacity-50"
          >
            {ticketsLoading ? 'Loading...' : 'Load My Tickets'}
          </button>
        </div>

        {/* Tickets */}
        {tickets.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Tickets</h2>
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
