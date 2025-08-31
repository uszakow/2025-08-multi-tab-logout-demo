# Multi-Tab Logout Demo

This Next.js application demonstrates different approaches to handle logout events across multiple browser tabs. It showcases various techniques for detecting when a user logs out in one tab and how to handle that logout in other open tabs.

## Features

### Authentication System
- Mock authentication with SQLite database
- Demo user: `demo` / `demo123`
- JWT-based authentication with HTTP-only cookies
- Mock ticket system for demonstrating API calls

### Four Different Pages Demonstrating Logout Detection

#### Page 1 - No Logout Detection (Bug)
- **URL**: `/page1`
- **Behavior**: Doesn't detect logout from other tabs
- **Warning**: "I don't know if you logged out on another tab"
- **Bug**: User can still load tickets even after logging out in another tab
- **Expected behavior**: Page reload will redirect to login

#### Page 2 - Request Validation
- **URL**: `/page2`
- **Behavior**: Detects logout through API request validation
- **Detection method**: When clicking "Load My Tickets", if the user is logged out, receives 401 response
- **Response**: Shows countdown timer "You are not authorised. You will be logged out in 10 seconds"
- **Auto-logout**: Automatically redirects to login after 10 seconds

#### Page 3 - LocalStorage Detection
- **URL**: `/page3`
- **Behavior**: Uses localStorage to detect logout from other tabs
- **Detection method**: Listens for `storage` events when `isLoggedIn` key is removed
- **Response**: Shows countdown timer "You logged out, because I see it in localStorage. You will be logged out in 10 seconds"
- **Auto-logout**: Automatically redirects to login after 10 seconds

#### Page 4 - Broadcast API Detection
- **URL**: `/page4`
- **Behavior**: Uses Broadcast Channel API to detect logout from other tabs
- **Detection method**: Listens for logout messages via BroadcastChannel
- **Response**: Shows countdown timer "You logged out, because I received an event from Broadcast. You will be logged out in 10 seconds"
- **Auto-logout**: Automatically redirects to login after 10 seconds
- **Browser support**: Shows support status for Broadcast Channel API

## Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Demo Login Credentials
- **Username**: `demo`
- **Password**: `demo123`

## How to Test

1. **Login** using the demo credentials
2. **Open multiple tabs** with different pages (page1, page2, page3, page4)
3. **Logout in one tab** and observe the behavior in other tabs:
   - Page 1: No detection - can still load tickets
   - Page 2: Detection on API call - shows unauthorized message
   - Page 3: Immediate detection via localStorage events
   - Page 4: Immediate detection via Broadcast Channel API

## Technical Implementation

### Backend
- **Database**: SQLite with demo user and tickets
- **Authentication**: JWT tokens stored in HTTP-only cookies
- **API Routes**: 
  - `/api/auth/login` - User login
  - `/api/auth/logout` - User logout
  - `/api/auth/verify` - Token verification
  - `/api/tickets` - Get user tickets

### Frontend
- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS
- **State Management**: React hooks
- **Client-side Storage**: localStorage (Page 3)
- **Inter-tab Communication**: Broadcast Channel API (Page 4)

### Security Features
- HTTP-only cookies prevent XSS attacks
- JWT tokens with expiration
- Middleware-based route protection
- CSRF protection through SameSite cookies

## Browser Compatibility

- **LocalStorage Events**: Supported in all modern browsers
- **Broadcast Channel API**: Supported in Chrome 54+, Firefox 38+, Safari 15.4+
- **HTTP-only Cookies**: Supported in all browsers

## Use Cases

This demo is useful for understanding:
- Session management across multiple tabs
- Real-time logout detection
- Different approaches to inter-tab communication
- Security considerations for web applications
- User experience improvements for multi-tab scenarios

## Files Structure

```
src/
├── app/
│   ├── api/auth/          # Authentication API routes
│   ├── login/             # Login page
│   ├── page1/             # No detection demo
│   ├── page2/             # Request validation demo
│   ├── page3/             # LocalStorage demo
│   ├── page4/             # Broadcast API demo
│   └── globals.css        # Global styles
├── components/
│   ├── CountdownTimer.tsx # Countdown component
│   └── TicketCard.tsx     # Ticket display component
├── lib/
│   ├── auth.ts           # Authentication utilities
│   └── database.ts       # Database connection and models
└── middleware.ts         # Route protection middleware
```
