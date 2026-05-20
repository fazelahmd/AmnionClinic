'use client'

import { useCallback, useRef, useState, type ChangeEvent } from 'react'

interface UploadResponse {
  error?: string
  data?: { url: string }
}

interface Options {
  /** Folder tujuan di bucket (mis. 'doctors', 'articles', 'promos'). */
  folder: string
  /** Dipanggil saat upload berhasil. Biasanya wire ke setter URL caller. */
  onSuccess?: (url: string) => void
  /** Dipanggil ketika upload gagal. Dipakai untuk push pesan ke formError. */
  onError?: (message: string) => void
  /** Dipanggil sebelum upload dimulai (di dalam uploadFromEvent). Untuk clear formError/fieldError. */
  onBeforeUpload?: () => void
}

/**
 * Hook untuk upload gambar ke /api/upload.
 *
 * Tiga API yang disediakan:
 *  - uploadFromEvent: handle <input onChange> single-file (kasus dominan).
 *  - uploadOne: primitive untuk upload satu file (dipakai caller multi-file).
 *  - setUploading: untuk caller multi-file yang ingin menjaga uploading=true
 *    selama seluruh loop (mencegah flicker overlay antar-iterasi).
 */
export function useImageUpload(opts: Options) {
  const { folder, onSuccess, onError, onBeforeUpload } = opts
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const openPicker = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const uploadOne = useCallback(
    async (file: File): Promise<{ url: string } | { error: string }> => {
      try {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('folder', folder)
        const res = await fetch('/api/upload', { method: 'POST', body: fd })
        const json = (await res.json().catch(() => ({}))) as UploadResponse
        if (!res.ok || !json.data) {
          return { error: json.error ?? 'Gagal mengunggah foto.' }
        }
        return { url: json.data.url }
      } catch {
        return { error: 'Tidak dapat menghubungi server saat upload.' }
      }
    },
    [folder],
  )

  const uploadFromEvent = useCallback(
    async (event: ChangeEvent<HTMLInputElement>): Promise<string | null> => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (!file) return null

      onBeforeUpload?.()
      setUploading(true)
      try {
        const result = await uploadOne(file)
        if ('error' in result) {
          onError?.(result.error)
          return null
        }
        onSuccess?.(result.url)
        return result.url
      } finally {
        setUploading(false)
      }
    },
    [uploadOne, onBeforeUpload, onSuccess, onError],
  )

  /**
   * Bungkus async block dengan uploading=true selama eksekusi. Dipakai caller
   * multi-file (mis. PromoForm) agar overlay "Mengunggah…" tidak flicker
   * antar-iterasi loop uploadOne.
   */
  const withUploading = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setUploading(true)
    try {
      return await fn()
    } finally {
      setUploading(false)
    }
  }, [])

  return {
    uploading,
    setUploading,
    fileInputRef,
    openPicker,
    uploadOne,
    uploadFromEvent,
    withUploading,
  }
}
