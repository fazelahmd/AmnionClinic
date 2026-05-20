import { NextResponse } from 'next/server'
import { adminCookieClearOptions } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST() {
  const response = NextResponse.json(
    { message: 'Logout berhasil.' },
    { status: 200 },
  )
  response.cookies.set({ ...adminCookieClearOptions(), value: '' })
  return response
}
