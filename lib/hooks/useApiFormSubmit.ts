'use client'

import { useCallback, useState } from 'react'

interface SubmitArgs {
  url: string
  method?: 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
}

interface ApiJson<TData> {
  error?: string
  errors?: Record<string, string>
  data?: TData
  message?: string
}

export interface SubmitOk<TData> {
  ok: true
  data?: TData
  message?: string
}

export interface SubmitErr {
  ok: false
  error: string
  fieldErrors?: Record<string, string>
}

export type SubmitResult<TData> = SubmitOk<TData> | SubmitErr

interface Options {
  /** Pesan error fallback saat response.error tidak ada (mis. "Gagal menyimpan dokter."). */
  defaultErrorMessage?: string
}

/**
 * Hook untuk submit form via JSON ke API route (admin maupun publik).
 *
 * Mengelola state: submitting, formError (top-level alert), fieldErrors
 * (per-field), success (alert hijau). Pada response error, otomatis flip
 * submitting=false. Pada success, biarkan submitting=true agar tombol tetap
 * di state loading sampai caller navigasi atau panggil setSubmitting(false).
 */
export function useApiFormSubmit<TData = unknown>(opts: Options = {}) {
  const defaultErrorMessage = opts.defaultErrorMessage ?? 'Gagal menyimpan perubahan.'

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState<string | null>(null)

  const clearFieldError = useCallback((key: string) => {
    setFieldErrors((prev) => {
      if (!(key in prev)) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }, [])

  const submit = useCallback(
    async ({ url, method = 'POST', body }: SubmitArgs): Promise<SubmitResult<TData>> => {
      setSubmitting(true)
      setFormError(null)
      setFieldErrors({})
      setSuccess(null)

      try {
        const hasBody = body !== undefined
        const res = await fetch(url, {
          method,
          headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
          body: hasBody ? JSON.stringify(body) : undefined,
        })
        const json = (await res.json().catch(() => ({}))) as ApiJson<TData>

        if (!res.ok) {
          const errorMsg = json.error ?? defaultErrorMessage
          setFormError(errorMsg)
          if (json.errors) setFieldErrors(json.errors)
          setSubmitting(false)
          return { ok: false, error: errorMsg, fieldErrors: json.errors }
        }

        const successMsg = json.message ?? 'Tersimpan.'
        setSuccess(successMsg)
        return { ok: true, data: json.data, message: successMsg }
      } catch {
        const errorMsg = 'Tidak dapat menghubungi server.'
        setFormError(errorMsg)
        setSubmitting(false)
        return { ok: false, error: errorMsg }
      }
    },
    [defaultErrorMessage],
  )

  return {
    submitting,
    formError,
    fieldErrors,
    success,
    setSubmitting,
    setFormError,
    setFieldErrors,
    clearFieldError,
    submit,
  }
}
