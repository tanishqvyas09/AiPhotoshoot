# Storage Bucket Policies Setup Guide

## Create Storage Buckets in Supabase

### 1. Create "uploads" bucket (Private)
1. Go to Supabase Dashboard → Storage
2. Click "New bucket"
3. Name: `uploads`
4. Public: **OFF** (unchecked)
5. Click "Save"

### 2. Create "generated" bucket (Public)
1. Click "New bucket"
2. Name: `generated`
3. Public: **ON** (checked)
4. Click "Save"

## Setup Policies

### For "uploads" bucket:

Go to Storage → uploads → Policies → New Policy

**Policy 1: Allow authenticated users to upload**
```sql
-- Name: Allow authenticated uploads
-- Operation: INSERT
-- Policy:
(bucket_id = 'uploads' AND 
 auth.role() = 'authenticated' AND
 (storage.foldername(name))[1] = auth.uid()::text)
```

**Policy 2: Allow users to read their own files**
```sql
-- Name: Allow users to read own uploads
-- Operation: SELECT
-- Policy:
(bucket_id = 'uploads' AND 
 auth.role() = 'authenticated' AND
 (storage.foldername(name))[1] = auth.uid()::text)
```

**Policy 3: Allow users to delete their own files**
```sql
-- Name: Allow users to delete own uploads
-- Operation: DELETE
-- Policy:
(bucket_id = 'uploads' AND 
 auth.role() = 'authenticated' AND
 (storage.foldername(name))[1] = auth.uid()::text)
```

### For "generated" bucket:

Go to Storage → generated → Policies → New Policy

**Policy 1: Allow authenticated users to upload**
```sql
-- Name: Allow authenticated uploads to generated
-- Operation: INSERT
-- Policy:
(bucket_id = 'generated' AND 
 auth.role() = 'authenticated' AND
 (storage.foldername(name))[1] = auth.uid()::text)
```

**Policy 2: Allow authenticated users to update**
```sql
-- Name: Allow authenticated updates to generated
-- Operation: UPDATE
-- Policy:
(bucket_id = 'generated' AND 
 auth.role() = 'authenticated' AND
 (storage.foldername(name))[1] = auth.uid()::text)
```

**Policy 3: Public read access (already enabled if bucket is public)**
```sql
-- Name: Public read access
-- Operation: SELECT
-- Policy:
bucket_id = 'generated'
```

## Quick Setup via SQL Editor

Alternatively, run this in Supabase SQL Editor:

```sql
-- Create storage buckets if they don't exist
insert into storage.buckets (id, name, public)
values 
  ('uploads', 'uploads', false),
  ('generated', 'generated', true)
on conflict (id) do nothing;

-- Policies for uploads bucket
create policy "Authenticated users can upload to uploads"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can read own uploads"
on storage.objects for select
to authenticated
using (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can delete own uploads"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policies for generated bucket
create policy "Authenticated users can upload to generated"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'generated' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users can update generated"
on storage.objects for update
to authenticated
using (
  bucket_id = 'generated' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Public read access to generated"
on storage.objects for select
to public
using (bucket_id = 'generated');
```

## Verify Setup

After setting up, verify:
1. Go to Storage in Supabase
2. You should see both `uploads` and `generated` buckets
3. `uploads` should show a lock icon (private)
4. `generated` should show no lock icon (public)
5. Each bucket should have 3 policies configured
