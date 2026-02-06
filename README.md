# Trip Planner

A modern Next.js application for planning and managing travel tasks. Built with React Query, Supabase, TypeScript, and Tailwind CSS.

## Features

- 🗺️ **Trip Management**: Create, view, and delete trips
- ✅ **Task Organization**: Add tasks categorized by accommodation, transportation, activities, food, and other
- 📊 **Progress Tracking**: Visual progress bars showing task completion
- 🔐 **Authentication**: Secure user authentication with Supabase Auth
- 🎨 **Modern UI**: Clean, responsive interface with Tailwind CSS
- ⚡ **Real-time Updates**: React Query for optimistic updates and caching

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **UI Components**: Radix UI primitives
- **Deployment**: AWS Amplify

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account

### 1. Clone and Install

```bash
cd trip-planner
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Copy the contents of `supabase-schema.sql` and run it to create tables and policies
4. Go to **Settings > API** and copy your project URL and anon key

### 3. Configure Environment Variables

Create a `.env.local` file:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
trip-planner/
├── app/
│   ├── login/          # Authentication page
│   ├── trips/[id]/     # Trip detail page
│   ├── layout.tsx      # Root layout with providers
│   └── page.tsx        # Home page (trips list)
├── components/
│   ├── ui/             # Reusable UI components
│   ├── providers/      # React Query provider
│   ├── trip-card.tsx   # Trip display component
│   ├── task-item.tsx   # Task display component
│   └── ...             # Dialog components for forms
├── hooks/
│   └── use-trips.ts    # React Query hooks for data
├── lib/
│   ├── supabase/       # Supabase client utilities
│   └── utils.ts        # Helper functions
└── types/
    └── database.ts     # TypeScript type definitions
```

## Deployment to AWS Amplify

### Option 1: Deploy from GitHub

1. Push your code to GitHub
2. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
3. Click **New app > Host web app**
4. Connect your GitHub repository
5. Amplify will detect `amplify.yml` automatically
6. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. Click **Save and deploy**

### Option 2: Manual Deployment

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Configure Amplify
amplify configure

# Initialize Amplify in your project
amplify init

# Add hosting
amplify add hosting

# Publish
amplify publish
```

## Key Features Explained

### Authentication Flow
- Users sign up/sign in on `/login`
- Supabase Auth handles sessions via cookies
- Protected routes redirect to login if unauthenticated

### Data Management
- React Query handles all server state
- Optimistic updates for better UX
- Automatic cache invalidation on mutations
- Row Level Security (RLS) ensures users only see their data

### Task Categories
- Accommodation (purple)
- Transportation (blue)
- Activity (green)
- Food (orange)
- Other (gray)

## Database Schema

### Tables

**trips**
- `id` (uuid, primary key)
- `user_id` (uuid, foreign key to auth.users)
- `title` (text)
- `destination` (text)
- `start_date` (date, nullable)
- `end_date` (date, nullable)
- `description` (text, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

**tasks**
- `id` (uuid, primary key)
- `trip_id` (uuid, foreign key to trips)
- `title` (text)
- `description` (text, nullable)
- `completed` (boolean)
- `due_date` (date, nullable)
- `category` (enum: accommodation, transportation, activity, food, other)
- `created_at` (timestamp)
- `updated_at` (timestamp)

## Troubleshooting

### "Invalid API key" error
- Double-check your `.env.local` file has the correct Supabase credentials
- Restart the dev server after changing environment variables

### Tasks not appearing
- Verify RLS policies are set up correctly in Supabase
- Check the SQL Editor for any errors when running the schema

### Build errors on AWS
- Ensure environment variables are added in Amplify Console
- Check the build logs for specific errors

## Future Enhancements

- [ ] Collaborative trip planning (invite other users)
- [ ] File attachments for tasks
- [ ] Calendar view
- [ ] Mobile app with React Native
- [ ] Expense tracking
- [ ] Itinerary builder

## License

MIT
