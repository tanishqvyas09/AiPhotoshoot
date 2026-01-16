-- =====================================================
-- Storage Buckets and Policies Setup
-- =====================================================

-- Create storage buckets if they don't exist
insert into storage.buckets (id, name, public)
values 
  ('uploads', 'uploads', false),
  ('generated', 'generated', true)
on conflict (id) do update set public = excluded.public;

-- =====================================================
-- UPLOADS BUCKET POLICIES (Private)
-- =====================================================

-- Drop existing policies if they exist
drop policy if exists "Authenticated users can upload to uploads" on storage.objects;
drop policy if exists "Users can read own uploads" on storage.objects;
drop policy if exists "Users can delete own uploads" on storage.objects;

-- Allow authenticated users to upload their own files
create policy "Authenticated users can upload to uploads"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to read their own uploads
create policy "Users can read own uploads"
on storage.objects for select
to authenticated
using (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own uploads
create policy "Users can delete own uploads"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- =====================================================
-- GENERATED BUCKET POLICIES (Public)
-- =====================================================

-- Drop existing policies if they exist
drop policy if exists "Authenticated users can upload to generated" on storage.objects;
drop policy if exists "Authenticated users can update generated" on storage.objects;
drop policy if exists "Public read access to generated" on storage.objects;

-- Allow authenticated users to upload to generated bucket
create policy "Authenticated users can upload to generated"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'generated' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to update their files in generated bucket
create policy "Authenticated users can update generated"
on storage.objects for update
to authenticated
using (
  bucket_id = 'generated' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access to all generated images
create policy "Public read access to generated"
on storage.objects for select
to public
using (bucket_id = 'generated');

-- Allow users to delete their own generated images
create policy "Users can delete own generated images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'generated' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
