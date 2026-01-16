-- Add ai_description field to generations table
alter table public.generations 
add column if not exists ai_description text;

-- Update the generations table comment
comment on column public.generations.ai_description is 'AI-generated description of the jewelry from image analysis';
