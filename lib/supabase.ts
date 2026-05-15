import { createClient } from '@supabase/supabase-js';

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Missing Supabase env vars');
  return createClient(url, key);
}

export const BUCKETS = {
  public: 'logos',
  private: 'exports',
} as const;

export async function uploadSvg(
  path: string,
  svg: string
): Promise<string> {
  const supabase = getClient();
  const { error } = await supabase.storage
    .from(BUCKETS.public)
    .upload(path, Buffer.from(svg, 'utf-8'), {
      contentType: 'image/svg+xml',
      upsert: false,
    });

  if (error) throw new Error(`Storage upload failed: ${error.message}`);

  const { data } = supabase.storage.from(BUCKETS.public).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadToStorage(
  bucket: 'public' | 'private',
  path: string,
  buffer: Buffer,
  contentType: string
): Promise<void> {
  const supabase = getClient();
  const bucketName = BUCKETS[bucket];
  const { error } = await supabase.storage
    .from(bucketName)
    .upload(path, buffer, { contentType, upsert: false });

  if (error) throw new Error(`Storage upload failed: ${error.message}`);
}

export async function getSignedUrl(
  bucket: 'public' | 'private',
  path: string,
  expiresInSeconds: number
): Promise<string> {
  const supabase = getClient();
  const { data, error } = await supabase.storage
    .from(BUCKETS[bucket])
    .createSignedUrl(path, expiresInSeconds);

  if (error || !data) throw new Error(`Failed to create signed URL: ${error?.message}`);
  return data.signedUrl;
}

export async function fetchFromStorage(path: string): Promise<string> {
  const supabase = getClient();
  const { data, error } = await supabase.storage.from(BUCKETS.public).download(path);
  if (error || !data) throw new Error(`Failed to fetch from storage: ${error?.message}`);
  return await data.text();
}
