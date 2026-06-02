interface SanitizeOptions {
  maxLength?: number
  multiline?: boolean
}


const ENTITY_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}


function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
    const key = entity.toLowerCase()
    if (key[0] === '#') {
      const isHex = key[1] === 'x'
      const code = Number.parseInt(key.slice(isHex ? 2 : 1), isHex ? 16 : 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : match
    }
    return ENTITY_MAP[key] ?? match
  })
}

function stripTags(value: string): string {
  return value
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]*>/g, '')
}

export function sanitizeText(value: unknown, options: SanitizeOptions = {}) {
  const maxLength = options.maxLength ?? 500
  const raw = typeof value === 'string' ? value : ''
  const stripped = decodeEntities(stripTags(raw))

  const normalized = options.multiline
    ? stripped.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n')
    : stripped.replace(/\s+/g, ' ')

  return normalized.trim().slice(0, maxLength)
}

export function sanitizePhone(value: unknown) {
  return sanitizeText(value, { maxLength: 24 }).replace(/[^\d+]/g, '')
}

const ALLOWED_HTML_TAGS = new Set([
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
])

const VOID_TAGS = new Set(['br'])
const ALLOWED_TEXT_ALIGN = new Set(['left', 'center', 'right', 'justify'])

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function getAttr(rawAttrs: string, name: string): string | null {
  const re = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i')
  const match = rawAttrs.match(re)
  if (!match) return null
  return match[2] ?? match[3] ?? match[4] ?? ''
}

function cleanHref(value: string | null): string | null {
  if (!value) return null
  const href = decodeEntities(value).trim()
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href
  if (/^(\/|#|\?)/.test(href)) return href
  return null
}

function cleanTextAlign(value: string | null): string | null {
  if (!value) return null
  const declarations = value
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean)

  for (const decl of declarations) {
    const colon = decl.indexOf(':')
    if (colon === -1) continue
    const prop = decl.slice(0, colon).trim().toLowerCase()
    const val = decl.slice(colon + 1).trim().toLowerCase()
    if (prop === 'text-align' && ALLOWED_TEXT_ALIGN.has(val)) {
      return `text-align: ${val}`
    }
  }
  return null
}

function sanitizeAllowedTag(tagName: string, rawAttrs: string, closing: boolean): string {
  const tag = tagName.toLowerCase()
  if (!ALLOWED_HTML_TAGS.has(tag)) return ''
  if (closing) return VOID_TAGS.has(tag) ? '' : `</${tag}>`
  if (VOID_TAGS.has(tag)) return `<${tag}>`

  const attrs: string[] = []
  const style = cleanTextAlign(getAttr(rawAttrs, 'style'))
  if (style) attrs.push(`style="${escapeAttr(style)}"`)

  if (tag === 'a') {
    const href = cleanHref(getAttr(rawAttrs, 'href'))
    if (href) attrs.push(`href="${escapeAttr(href)}"`)

    const target = getAttr(rawAttrs, 'target')
    if (target === '_blank') {
      attrs.push('target="_blank"', 'rel="noopener noreferrer"')
    }
  }

  return attrs.length > 0 ? `<${tag} ${attrs.join(' ')}>` : `<${tag}>`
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
  const withoutDangerousBlocks = raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|svg|math)\b[\s\S]*?<\/\1>/gi, '')

  const clean = withoutDangerousBlocks.replace(
    /<\/?\s*([a-z][a-z0-9-]*)\b([^>]*)>/gi,
    (_match, tagName: string, rawAttrs: string) => {
      const closing = /^<\//.test(_match)
      return sanitizeAllowedTag(tagName, rawAttrs, closing)
    },
  )

  return clean.trim().slice(0, maxLength)
}
