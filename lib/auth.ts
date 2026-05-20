import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken'

export const ADMIN_COOKIE_NAME = 'amnion_admin_token'

export interface AdminTokenPayload {
  sub: string
  email: string
  name: string
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function getSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET is not configured (min 32 characters).')
  }
  return secret
}

function getExpiresIn(): SignOptions['expiresIn'] {
  return (process.env.JWT_EXPIRES_IN ?? '8h') as SignOptions['expiresIn']
}

export function signAdminToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, getSecret(), {
    expiresIn: getExpiresIn(),
    issuer: 'amnion-clinic',
  })
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getSecret(), {
      issuer: 'amnion-clinic',
    }) as JwtPayload | string

    if (typeof decoded === 'string' || !decoded.sub || !decoded.email) {
      return null
    }

    return {
      sub: String(decoded.sub),
      email: String(decoded.email),
      name: typeof decoded.name === 'string' ? decoded.name : '',
    }
  } catch {
    return null
  }
}

/**
 * Server-component helper. Reads cookie via next/headers and returns the
 * decoded admin payload, or null. Throws only on misconfiguration.
 */
export function getAdminFromCookies(): AdminTokenPayload | null {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value
  if (!token) return null
  return verifyAdminToken(token)
}

/**
 * Route-handler helper. Throws ApiError 401 if request is not an authenticated admin.
 */
export function requireAdmin(request: NextRequest | Request): AdminTokenPayload {
  const token = readCookie(request, ADMIN_COOKIE_NAME)
  if (!token) throw new ApiError(401, 'Unauthorized')
  const payload = verifyAdminToken(token)
  if (!payload) throw new ApiError(401, 'Unauthorized')
  return payload
}

function readCookie(request: NextRequest | Request, name: string): string | undefined {
  if ('cookies' in request && typeof (request as NextRequest).cookies?.get === 'function') {
    return (request as NextRequest).cookies.get(name)?.value
  }
  const header = request.headers.get('cookie')
  if (!header) return undefined
  for (const part of header.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=')
    if (rawKey === name) return decodeURIComponent(rest.join('='))
  }
  return undefined
}

/**
 * Cookie options for setting the admin JWT. Keep HttpOnly + SameSite=Lax.
 */
export function adminCookieOptions(maxAgeSeconds: number) {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
  }
}

export function adminCookieClearOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 0,
  }
}

/**
 * Convert JWT_EXPIRES_IN to seconds (best-effort). Supports formats like
 * "8h", "30m", "1d", or a plain number of seconds.
 */
export function expiresInSeconds(): number {
  const raw = process.env.JWT_EXPIRES_IN ?? '8h'
  const match = /^(\d+)([smhd])?$/.exec(raw.trim())
  if (!match) return 8 * 60 * 60
  const n = Number(match[1])
  const unit = match[2] ?? 's'
  switch (unit) {
    case 's': return n
    case 'm': return n * 60
    case 'h': return n * 60 * 60
    case 'd': return n * 24 * 60 * 60
    default:  return 8 * 60 * 60
  }
}
