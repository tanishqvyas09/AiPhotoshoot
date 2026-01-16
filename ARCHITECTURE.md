# 🏗️ ARCHITECTURE OVERVIEW

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
├─────────────────────────────────────────────────────────────┤
│  Landing Page  │  Auth Pages  │  Dashboard  │  Generation   │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP ROUTER                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Server     │  │  Middleware  │  │    Server    │     │
│  │  Components  │  │   (Auth)     │  │   Actions    │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
│         │                  │                  │              │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    SUPABASE PLATFORM                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  PostgreSQL  │  │  Supabase    │  │  Supabase    │     │
│  │   Database   │  │    Auth      │  │   Storage    │     │
│  │              │  │              │  │              │     │
│  │ • profiles   │  │ • Sessions   │  │ • uploads/   │     │
│  │ • generations│  │ • JWT tokens │  │ • generated/ │     │
│  │ • credits    │  │ • RLS        │  │              │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
                  ┌──────────────────┐
                  │  NANO BANANA AI  │
                  │   Generation     │
                  └──────────────────┘
```

## Data Flow

### 1. User Signup Flow
```
User → Signup Form → signUp() Server Action
                    ↓
              Supabase Auth
                    ↓
         Database Trigger: handle_new_user()
                    ↓
         ┌──────────┴──────────┐
         ▼                     ▼
    Create Profile      Add Credit Transaction
    (10 credits)        (signup_bonus, +10)
```

### 2. Image Generation Flow
```
User Upload → Generate Form → generateJewelleryImages()
                             ↓
                    1. Check Credits (>= 4?)
                             ↓
                    2. Upload to uploads/
                             ↓
                    3. Create generation record
                             ↓
                    4. Generate AI prompts
                             ↓
           ┌─────────────────┴─────────────────┐
           ▼                                   ▼
    For each angle:                    Nano Banana API
    - front                                   │
    - side                                    │
    - closeup                                 │
    - lifestyle                               │
           │                                   │
           └───────────────┬───────────────────┘
                           ▼
                  Save to generated/
                           ▼
              Update generation record
                           ▼
              Deduct 4 credits
                           ▼
              Return results to user
```

### 3. Credit System Flow
```
Action Required → Check Profile Credits
                        ↓
                  Sufficient? ─── No ──→ Error
                        │
                       Yes
                        ↓
            Update profile (-4 credits)
                        ↓
        Insert credit_transactions record
                        ↓
                  Return new balance
```

## Database Schema

### profiles
```sql
id                uuid (PK, FK to auth.users)
email             text (unique)
credits           integer (default: 10)
created_at        timestamp
updated_at        timestamp
```

### generations
```sql
id                uuid (PK)
user_id           uuid (FK to profiles)
jewellery_type    text
material          text
style             text
background        text
original_image_url text
generated_images  jsonb {
                    front: "url",
                    side: "url",
                    closeup: "url",
                    lifestyle: "url"
                  }
ai_prompt         text
credits_used      integer (default: 4)
status            text (pending, completed, failed)
created_at        timestamp
```

### credit_transactions
```sql
id                uuid (PK)
user_id           uuid (FK to profiles)
amount            integer (negative for usage)
type              text (signup_bonus, generation, purchase)
generation_id     uuid (nullable, FK to generations)
created_at        timestamp
```

## Security Model

### Row Level Security (RLS)
```
Every table has RLS enabled with policies:

profiles:
  ✓ Users can view own profile (auth.uid() = id)
  ✓ Users can update own profile (auth.uid() = id)

generations:
  ✓ Users can view own generations (auth.uid() = user_id)
  ✓ Users can insert own generations (auth.uid() = user_id)
  ✓ Users can update own generations (auth.uid() = user_id)

credit_transactions:
  ✓ Users can view own transactions (auth.uid() = user_id)
  ✓ Users can insert own transactions (auth.uid() = user_id)
```

### Storage Security
```
uploads/ bucket (PRIVATE):
  • Users can only upload to their own folder: {user_id}/
  • Users can only read their own files
  • Files require signed URLs (7-day expiry)

generated/ bucket (PUBLIC):
  • Anyone can read (CDN-friendly)
  • Only authenticated users can write
  • Files stored as: {user_id}/{generation_id}/{angle}.png
```

### Middleware Protection
```
/dashboard/*     → Requires authentication
/login, /signup  → Redirect if already authenticated
/*               → Public
```

## Component Architecture

### Server Components (Default)
```
✓ Landing page (app/page.jsx)
✓ Dashboard (app/dashboard/page.jsx)
✓ History (app/dashboard/history/page.jsx)
✓ Auth pages (app/login/page.jsx, app/signup/page.jsx)

Benefits:
  - Zero JavaScript sent to client
  - Direct database queries
  - Better SEO
  - Faster initial load
```

### Client Components ('use client')
```
✓ UploadZone (components/dashboard/UploadZone.jsx)
✓ Generate page form (app/dashboard/generate/page.jsx)

Reasons:
  - File upload with preview
  - Interactive drag & drop
  - Form state management
  - Loading states
```

### Server Actions
```
✓ lib/actions/auth.js
  - signUp(), signIn(), signOut()
  - getUser(), getProfile()

✓ lib/actions/credits.js
  - getCredits(), deductCredits()
  - getCreditHistory()

✓ lib/actions/generate.js
  - generateJewelleryImages()
  - getGenerations(), getGeneration()

Benefits:
  - Type-safe
  - No API routes needed
  - Direct database access
  - Automatic revalidation
```

## Performance Optimizations

### Image Optimization
```
• Next.js Image component (automatic optimization)
• Sharp for server-side processing
• Supabase CDN for public images
• Lazy loading on history page
```

### Caching Strategy
```
• Server components cache by default
• revalidatePath() after mutations
• Supabase Storage with 1-year cache headers
• Static assets with aggressive caching
```

### Database Indexing
```sql
CREATE INDEX generations_user_id_idx 
  ON generations(user_id);
  
CREATE INDEX generations_created_at_idx 
  ON generations(created_at DESC);
  
CREATE INDEX credit_transactions_user_id_idx 
  ON credit_transactions(user_id);
```

## Scalability Considerations

### Current Limits (Free Tier)
```
Supabase Free Tier:
  • 500 MB database
  • 1 GB file storage
  • 2 GB bandwidth/month
  • 50,000 monthly active users
```

### When to Upgrade
```
Upgrade to Pro ($25/mo) when:
  • 100+ active users
  • 200+ generations/month
  • Need email templates
  • Want custom domain
```

### Phase 2 Enhancements
```
1. Payment Integration (Stripe)
   • Credit packages ($10, $50, $100)
   • Subscription plans
   
2. Batch Processing
   • Queue system with Bull/Redis
   • Background job processing
   
3. Advanced Features
   • Image editing (crop, filter)
   • Bulk generation
   • Team collaboration
   • White-label options
```

## Deployment Architecture

### Development
```
localhost:3000 → Next.js Dev Server
                 ↓
            Supabase Dev Project
```

### Production (Recommended)
```
Custom Domain → Vercel Edge Network → Next.js SSR
                                      ↓
                               Supabase Production
                                      ↓
                               Nano Banana API
```

## Monitoring & Logging

### Built-in
```
• Supabase Dashboard (database queries, storage usage)
• Vercel Analytics (page views, performance)
• Next.js console (server-side logs)
```

### Recommended Additions
```
• Sentry (error tracking)
• PostHog (product analytics)
• LogRocket (session replay)
```

## Cost Breakdown (Month 1)

```
Supabase Free Tier:        $0
Vercel Hobby:              $0
Domain (optional):         $12/year
Nano Banana API:           Varies by usage

Total for MVP:             $0-50/month
```

---

**This architecture is designed to:**
✅ Scale from 0 to 1000+ users
✅ Cost $0 to start
✅ Be production-ready from day one
✅ Support future enhancements easily
