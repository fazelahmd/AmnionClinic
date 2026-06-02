import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const globalForStorage = globalThis as unknown as {
  amnionSupabase?: SupabaseClient
}

export const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
])

export const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

export type UploadFolder =
  | 'doctors'
  | 'classes'
  | 'articles'
  | 'services'
  | 'promos'
  | 'testimonials'
  | 'public-content'
  | 'misc'

export const VALID_FOLDERS: UploadFolder[] = [
  'doctors',
  'classes',
  'articles',
  'services',
  'promos',
  'testimonials',
  'public-content',
  'misc',
]

export function isValidFolder(value: unknown): value is UploadFolder {
  return typeof value === 'string' && (VALID_FOLDERS as string[]).includes(value)
}

function getConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const bucket = process.env.SUPABASE_STORAGE_BUCKET

  if (!url) throw new Error('NEXT_PUBLIC_SUPABASE_URL is not configured')
  if (!serviceRoleKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured')
  if (!bucket) throw new Error('SUPABASE_STORAGE_BUCKET is not configured')

  return { url, serviceRoleKey, bucket }
}

export function getStorageClient(): SupabaseClient {
  if (globalForStorage.amnionSupabase) return globalForStorage.amnionSupabase
  const { url, serviceRoleKey } = getConfig()
  globalForStorage.amnionSupabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return globalForStorage.amnionSupabase
}

export function getBucketName(): string {
  return getConfig().bucket
}

/**
 * Build a stable, URL-safe object key.
 *   folder/yyyy/mm/<random>.<ext>
 */
export function buildObjectKey(folder: UploadFolder, mime: string): string {
  const ext = MIME_TO_EXT[mime] ?? 'bin'
  const now = new Date()
  const year = now.getUTCFullYear()
  const month = String(now.getUTCMonth() + 1).padStart(2, '0')
  const random = cryptoRandomId(16)
  return `${folder}/${year}/${month}/${random}.${ext}`
}

function cryptoRandomId(bytes: number): string {
  const arr = new Uint8Array(bytes)
  crypto.getRandomValues(arr)
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')
}

export interface UploadResult {
  key: string
  publicUrl: string
}

export async function uploadToBucket(
  folder: UploadFolder,
  file: File | Blob,
  mime: string,
): Promise<UploadResult> {
  const client = getStorageClient()
  const bucket = getBucketName()
  const key = buildObjectKey(folder, mime)

  const { error } = await client.storage
    .from(bucket)
    .upload(key, file, {
      contentType: mime,
      upsert: false,
      cacheControl: '31536000',
    })

  if (error) {
    throw new Error(`Supabase upload gagal: ${error.message}`)
  }

  const { data } = client.storage.from(bucket).getPublicUrl(key)
  return { key, publicUrl: data.publicUrl }
}

export async function removeFromBucket(key: string): Promise<void> {
  const client = getStorageClient()
  const bucket = getBucketName()
  const { error } = await client.storage.from(bucket).remove([key])
  if (error) {
    throw new Error(`Supabase remove gagal: ${error.message}`)
  }
}
