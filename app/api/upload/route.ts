import { NextResponse, type NextRequest } from 'next/server'
import { ApiError, requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import {
  ALLOWED_IMAGE_MIME,
  isValidFolder,
  uploadToBucket,
} from '@/lib/storage'

export const runtime = 'nodejs'

const DEFAULT_MAX = 5 * 1024 * 1024 // 5 MB

function getMaxSize(): number {
  const raw = process.env.MAX_UPLOAD_SIZE
  if (!raw) return DEFAULT_MAX
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_MAX
}

export const POST = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    const contentType = request.headers.get('content-type') ?? ''
    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        { error: 'Content-Type harus multipart/form-data.' },
        { status: 400 },
      )
    }

    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return NextResponse.json({ error: 'Body multipart tidak valid.' }, { status: 400 })
    }

    const file = form.get('file')
    const folderRaw = form.get('folder')
    const folder = isValidFolder(folderRaw) ? folderRaw : 'misc'

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Field "file" wajib ada dan berupa file.' },
        { status: 400 },
      )
    }

    const max = getMaxSize()
    if (file.size > max) {
      return NextResponse.json(
        { error: `Ukuran file melebihi batas (${Math.round(max / 1024 / 1024)} MB).` },
        { status: 413 },
      )
    }

    const mime = (file.type || '').toLowerCase()
    if (!ALLOWED_IMAGE_MIME.has(mime)) {
      return NextResponse.json(
        { error: 'Format tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.' },
        { status: 415 },
      )
    }

    let result
    try {
      result = await uploadToBucket(folder, file, mime)
    } catch (error) {
      if (error instanceof Error && error.message.includes('not configured')) {
        throw new ApiError(503, `Supabase Storage belum dikonfigurasi: ${error.message}`)
      }
      throw error
    }

    return NextResponse.json(
      {
        data: {
          key: result.key,
          url: result.publicUrl,
          folder,
          size: file.size,
          mime,
        },
        message: 'File berhasil diunggah.',
      },
      { status: 201 },
    )
  },
  { fallbackError: 'Gagal mengunggah file.' },
)
