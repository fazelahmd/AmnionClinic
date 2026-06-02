import {
  PUBLIC_CONTENT_DEFAULTS,
  type PublicSiteContent,
} from '@/lib/public-content/defaults'
import { sanitizeText } from '@/lib/sanitize'

type JsonRecord = Record<string, unknown>

function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function cloneDefaults(): PublicSiteContent {
  return JSON.parse(JSON.stringify(PUBLIC_CONTENT_DEFAULTS)) as PublicSiteContent
}

function mergeValue(defaultValue: unknown, incoming: unknown): unknown {
  if (Array.isArray(defaultValue)) {
    if (!Array.isArray(incoming)) return defaultValue

    const sample = defaultValue[0]
    if (!isRecord(sample)) return incoming

    return incoming.map((item, index) => {
      const fallback = defaultValue[index] ?? sample
      return mergeValue(fallback, item)
    })
  }

  if (isRecord(defaultValue)) {
    const incomingRecord = isRecord(incoming) ? incoming : {}
    const output: JsonRecord = {}
    for (const [key, value] of Object.entries(defaultValue)) {
      output[key] = mergeValue(value, incomingRecord[key])
    }
    return output
  }

  if (typeof defaultValue === 'string') {
    return typeof incoming === 'string' ? incoming : defaultValue
  }

  if (typeof defaultValue === 'number') {
    return typeof incoming === 'number' && Number.isFinite(incoming) ? incoming : defaultValue
  }

  if (typeof defaultValue === 'boolean') {
    return typeof incoming === 'boolean' ? incoming : defaultValue
  }

  return incoming ?? defaultValue
}

function sanitizeByDefault(defaultValue: unknown, incoming: unknown): unknown {
  if (Array.isArray(defaultValue)) {
    if (!Array.isArray(incoming)) return defaultValue
    const sample = defaultValue[0]
    if (sample === undefined) {
      return incoming
        .map((item) => sanitizeText(item, { maxLength: 400, multiline: true }))
        .filter(Boolean)
        .slice(0, 40)
    }
    return incoming
      .slice(0, Math.max(defaultValue.length, 40))
      .map((item) => sanitizeByDefault(sample, item))
  }

  if (isRecord(defaultValue)) {
    const incomingRecord = isRecord(incoming) ? incoming : {}
    const output: JsonRecord = {}
    for (const [key, value] of Object.entries(defaultValue)) {
      output[key] = sanitizeByDefault(value, incomingRecord[key])
    }
    return output
  }

  if (typeof defaultValue === 'string') {
    return sanitizeText(incoming, { maxLength: 2000, multiline: true })
  }

  if (typeof defaultValue === 'number') {
    return typeof incoming === 'number' && Number.isFinite(incoming) ? incoming : defaultValue
  }

  if (typeof defaultValue === 'boolean') {
    return typeof incoming === 'boolean' ? incoming : defaultValue
  }

  return incoming ?? defaultValue
}

export function mergePublicContent(incoming: unknown): PublicSiteContent {
  return mergeValue(cloneDefaults(), incoming) as PublicSiteContent
}

export function sanitizePublicContent(incoming: unknown): PublicSiteContent {
  return sanitizeByDefault(cloneDefaults(), incoming) as PublicSiteContent
}
