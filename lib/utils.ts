/**
 * Conditionally join className strings.
 * Skips falsy values; flattens arrays.
 */
export function cn(...inputs: Array<string | number | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ')
}

/**
 * Format rupiah dari integer (mis. 50000 → "Rp 50.000").
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Bangun WhatsApp URL dengan pesan opsional.
 */
export function whatsappUrl(phone: string, message?: string): string {
  const cleaned = phone.replace(/[^\d]/g, '')
  const base = `https://wa.me/${cleaned}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/**
 * Inisial dari nama (mis. "Dhimas Naufal" → "DN").
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/**
 * Slug dari string Bahasa Indonesia.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}
