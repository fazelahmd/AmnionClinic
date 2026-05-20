'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  ArrowRight,
  Envelope,
  Eye,
  EyeSlash,
  LockKey,
  WarningCircle,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import styles from '@/styles/components/AdminLogin.module.css'

interface LoginFormProps {
  next?: string
}

export function LoginForm({ next }: LoginFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const json = (await res.json().catch(() => ({}))) as {
        error?: string
        data?: { id: string }
      }

      if (!res.ok || !json.data) {
        setError(json.error ?? 'Gagal masuk. Silakan coba lagi.')
        setSubmitting(false)
        return
      }

      router.replace(next ?? '/admin/dashboard')
      router.refresh()
    } catch {
      setError('Tidak dapat menghubungi server. Periksa koneksi Anda.')
      setSubmitting(false)
    }
  }

  return (
    <main className={styles.shell}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <Image
            src="/images/amnion-logo.webp"
            alt="Amnion Clinic"
            width={220}
            height={55}
            className={styles.logo}
            priority
          />
          <div className={styles.brandText}>
            <span className={styles.eyebrow}>Admin Panel</span>
            <h1 className={styles.title}>Masuk untuk melanjutkan</h1>
            <p className={styles.desc}>
              Kelola dokter, jadwal, booking, dan konten klinik dari satu tempat.
            </p>
          </div>
        </div>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <span className={styles.inputWrap}>
              <Envelope weight="regular" className={styles.icon} />
              <input
                type="email"
                name="email"
                autoComplete="username"
                placeholder="admin@amnionclinic.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={submitting}
                className={styles.input}
              />
            </span>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Kata sandi</span>
            <span className={styles.inputWrap}>
              <LockKey weight="regular" className={styles.icon} />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={submitting}
                className={styles.input}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className={styles.toggle}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                disabled={submitting}
              >
                {showPassword ? <EyeSlash weight="regular" /> : <Eye weight="regular" />}
              </button>
            </span>
          </label>

          {error ? (
            <div className={styles.error} role="alert">
              <WarningCircle weight="fill" />
              <span>{error}</span>
            </div>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            full
            disabled={submitting}
          >
            {submitting ? 'Memverifikasi…' : 'Masuk'}
            {!submitting ? <ArrowRight weight="regular" /> : null}
          </Button>

          <p className={styles.hint}>
            Akses panel ini hanya untuk tim Amnion Clinic. Jika lupa kata sandi,
            hubungi administrator sistem.
          </p>
        </form>
      </div>

      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} Amnion Clinic</span>
        <a href="/" className={styles.footerLink}>Kembali ke beranda</a>
      </footer>
    </main>
  )
}
