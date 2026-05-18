# Supabase Database Setup Guide

## 1. Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up/log in
2. Click "New Project"
3. Choose an organization (or create one)
4. Fill in project details:
   - **Name**: `ai-stock-analysis`
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: Choose closest to your users (e.g., `East US (N. Virginia)`)
   - **Pricing Plan**: Free tier
5. Click "Create new project" and wait (~2 minutes)

## 2. Get Connection Details

After project creation, go to **Project Settings > API**:

- **URL**: `https://<project-ref>.supabase.co`
- **anon public** key (for frontend)
- **service_role secret** key (for backend - keep this private!)

## 3. Execute SQL Schema

1. In Supabase Dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy and paste the contents of `schema.sql`
4. Click "Run"
5. Verify the table was created in **Table Editor**

## 4. Verify RLS Policies

1. Go to **Table Editor > stock_analysis**
2. Click the shield icon (RLS) at the top
3. Confirm these policies exist:
   - Allow public read access
   - Allow public insert access
   - Allow public update access
   - Allow public delete access

## 5. Test Connection

You can test the connection with curl:

```bash
curl -X GET 'https://<project-ref>.supabase.co/rest/v1/stock_analysis?select=*' \
  -H "apikey: <anon-key>" \
  -H "Authorization: Bearer <anon-key>"
```

## 6. Update Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_KEY=<your-service-role-key>
```

## Free Tier Limits

- 500MB database storage
- 2GB bandwidth/month
- 50,000 requests/day
- Paused after 7 days of inactivity (can be resumed)
