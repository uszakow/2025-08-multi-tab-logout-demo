import { NextResponse } from 'next/server';
import { getUserTickets } from '@/lib/auth';

// This endpoint intentionally doesn't check authentication
// to demonstrate the bug on Page 1 where users can still
// load tickets even after logging out on another tab
export async function GET() {
  try {
    // Hardcoded user ID for demo purposes - this is the bug!
    // In a real scenario, this would be a serious security issue
    const userId = 1; // Demo user ID
    
    const tickets = await getUserTickets(userId);
    return NextResponse.json({ tickets });
  } catch (error) {
    console.error('Tickets error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
