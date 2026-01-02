# VisitorPark - Visitor Parking Management PWA

A complete visitor parking management system for condominiums built with Next.js 16, Supabase, and Tailwind CSS.

## Features

### For Residents
- Create visitor parking passes with QR codes
- Set pass validity duration
- View parking history
- Track pending charges for overnight parking

### For Guards
- Scan QR codes to verify passes
- Manual license plate lookup
- Check-in/check-out visitors
- View currently parked vehicles

### For Admins
- Manage users (residents, guards)
- Configure parking slots
- Set overnight parking rates (default: RM 10)
- View reports and analytics
- Export data to CSV

### System Features
- PWA support (installable on mobile devices)
- Real-time updates via Supabase
- Role-based access control
- Automatic overnight parking charge calculation

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS 4
- **QR Code**: qrcode, html5-qrcode
- **Forms**: React Hook Form + Zod

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project

### 1. Clone and Install

```bash
git clone <your-repo>
cd visitor-parking-pwa
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the schema from `supabase/schema.sql`
3. Go to **Settings > API** and copy your project URL and anon key

### 3. Configure Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Create Admin User

After running the schema, create an admin user:

1. Go to Supabase **Authentication > Users**
2. Click **Add user** and create a user
3. In the SQL Editor, update their role:

```sql
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'admin@example.com';
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Settings

The system comes with these default settings (configurable by admin):

- **Overnight Parking Rate**: RM 10.00
- **Overnight Hours**: 12:00 AM - 6:00 AM
- **Max Pass Duration**: 7 days

## User Roles

| Role | Description |
|------|-------------|
| Admin | Full system access, user management, settings |
| Resident | Create passes, view own history and charges |
| Guard | Verify passes, check-in/out visitors |

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login/Register pages
│   ├── (dashboard)/
│   │   ├── admin/        # Admin pages
│   │   ├── guard/        # Guard pages
│   │   └── resident/     # Resident pages
│   └── layout.tsx
├── components/
│   ├── layout/           # Sidebar, Header, etc.
│   ├── passes/           # Pass components
│   ├── scanner/          # QR scanner
│   └── ui/               # Base UI components
├── contexts/
│   └── AuthContext.tsx   # Authentication context
├── hooks/                # Custom React hooks
├── lib/                  # Utilities and clients
└── types/                # TypeScript types
```

## PWA Installation

The app can be installed as a PWA:

1. Open the app in Chrome/Edge
2. Click the install icon in the address bar
3. Or use "Add to Home Screen" on mobile

## License

MIT
