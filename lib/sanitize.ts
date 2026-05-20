import DOMPurify from 'isomorphic-dompurify'

interface SanitizeOptions {
  maxLength?: number
  multiline?: boolean
}

export function sanitizeText(value: unknown, options: SanitizeOptions = {}) {
  const maxLength = options.maxLength ?? 500
  const raw = typeof value === 'string' ? value : ''
  const stripped = DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  })

  const normalized = options.multiline
    ? stripped.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n')
    : stripped.replace(/\s+/g, ' ')

  return normalized.trim().slice(0, maxLength)
}

export function sanitizePhone(value: unknown) {
  return sanitizeText(value, { maxLength: 24 }).replace(/[^\d+]/g, '')
}

const ALLOWED_HTML_TAGS = [
  'p',
  'h2',
  'h3',
  'strong',
  'b',
  'ul',
  'ol',
  'li',
  'a',
  'blockquote',
  'br',
]

const ALLOWED_HTML_ATTR = ['href', 'target', 'rel', 'style']

const ALLOWED_TEXT_ALIGN = new Set(['left', 'center', 'right', 'justify'])

/**
 * Tightening DOMPurify: walaupun "style" diizinkan, kita strip semuanya
 * kecuali text-align dengan nilai yang sudah di-allowlist.
 */
function pruneStyleAttribute(html: string): string {
  return html.replace(/\sstyle="([^"]*)"/gi, (_match, raw: string) => {
    const declarations = raw
      .split(';')
      .map((d) => d.trim())
      .filter(Boolean)

    const kept: string[] = []
    for (const decl of declarations) {
      const colon = decl.indexOf(':')
      if (colon === -1) continue
      const prop = decl.slice(0, colon).trim().toLowerCase()
      const value = decl.slice(colon + 1).trim().toLowerCase()
      if (prop === 'text-align' && ALLOWED_TEXT_ALIGN.has(value)) {
        kept.push(`text-align: ${value}`)
      }
    }

    return kept.length > 0 ? ` style="${kept.join('; ')}"` : ''
  })
}

interface SanitizeHtmlOptions {
  maxLength?: number
}

/**
 * Allow a small subset of HTML tags untuk rich-text body (mis. konten blog).
 * Italic (em/i) sengaja TIDAK diizinkan — sesuai aturan zero-italic.
 * Inline style hanya menerima `text-align: left|center|right|justify`.
 */
export function sanitizeHtml(value: unknown, options: SanitizeHtmlOptions = {}): string {
  const maxLength = options.maxLength ?? 50_000
  const raw = typeof value === 'string' ? value : ''
  const clean = DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: ALLOWED_HTML_TAGS,
    ALLOWED_ATTR: ALLOWED_HTML_ATTR,
    ALLOW_DATA_ATTR: false,
  })
  const pruned = pruneStyleAttribute(clean)
  return pruned.trim().slice(0, maxLength)
}
