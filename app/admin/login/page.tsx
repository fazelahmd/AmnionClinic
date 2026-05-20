import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAdminFromCookies } from '@/lib/auth'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = {
  title: 'Masuk · Amnion Admin',
  description: 'Halaman masuk panel admin Amnion Clinic.',
  robots: { index: false, follow: false },
}

interface PageProps {
  searchParams?: { next?: string }
}

export default function AdminLoginPage({ searchParams }: PageProps) {
  const existing = getAdminFromCookies()
  const next = sanitizeNext(searchParams?.next)

  if (existing) {
    redirect(next ?? '/admin/dashboard')
  }

  return <LoginForm next={next} />
}

function sanitizeNext(input: string | undefined): string | undefined {
  if (!input) return undefined
  if (!input.startsWith('/admin')) return undefined
  if (input.startsWith('//')) return undefined
  return input
}
