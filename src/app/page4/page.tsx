'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import TicketCard from '@/components/TicketCard';
import CountdownTimer from '@/components/CountdownTimer';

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

export default function Page4() {
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [showLoggedOutMessage, setShowLoggedOutMessage] = useState(false);
  const [broadcastChannel, setBroadcastChannel] = useState<BroadcastChannel | null>(null);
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

    // Initialize Broadcast Channel
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('auth-channel');
      setBroadcastChannel(channel);

      // Listen for logout messages
      channel.addEventListener('message', (event) => {
        if (event.data.type === 'logout') {
          setShowLoggedOutMessage(true);
        }
      });

      return () => {
        channel.close();
      };
    }
  }, [checkAuth]);

  const loadTickets = async () => {
    setTicketsLoading(true);
    try {
      const response = await fetch('/api/tickets');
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
      
      // Broadcast logout to other tabs
      if (broadcastChannel) {
        broadcastChannel.postMessage({ type: 'logout' });
      }
      
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleLoggedOutTimeout = () => {
    handleLogout();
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
              <h1 className="text-2xl font-bold text-gray-900">Page 4 - Broadcast API Detection</h1>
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

        {/* Logged out message */}
        {showLoggedOutMessage && (
          <CountdownTimer
            seconds={10}
            onComplete={handleLoggedOutTimeout}
            message="You logged out in another tab! Detected via Broadcast Channel. Logging you out automatically in ... seconds"
          />
        )}

        {/* Navigation */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-wrap space-x-4 text-sm">
            <a href="/page1" className="text-gray-600 hover:text-indigo-600">Page 1 (No Detection)</a>
            <a href="/page2" className="text-gray-600 hover:text-indigo-600">Page 2 (Request Validation)</a>
            <a href="/page3" className="text-gray-600 hover:text-indigo-600">Page 3 (LocalStorage)</a>
            <span className="font-medium text-indigo-600">Page 4 (Current)</span>
          </div>
        </div>

        {/* Broadcast Channel Support */}
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-6">
          {typeof window !== 'undefined' && 'BroadcastChannel' in window 
            ? '✅ Broadcast Channel API is supported' 
            : '❌ Broadcast Channel API is not supported in this browser'}
        </div>

        {/* Load tickets section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <button
            onClick={loadTickets}
            disabled={ticketsLoading || showLoggedOutMessage}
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
