'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { MagnifyingGlass, X } from '@phosphor-icons/react'
import styles from '@/styles/components/admin/AdminBooking.module.css'

interface BookingSearchFormProps {
  defaultValue?: string
  status?: string
}

export function BookingSearchForm({ defaultValue = '', status }: BookingSearchFormProps) {
  const router = useRouter()
  const [value, setValue] = useState(defaultValue)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    const trimmed = value.trim()
    if (trimmed.length >= 2) params.set('q', trimmed)
    const qs = params.toString()
    router.push(`/admin/booking${qs ? `?${qs}` : ''}`)
  }

  function clear() {
    setValue('')
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    const qs = params.toString()
    router.push(`/admin/booking${qs ? `?${qs}` : ''}`)
  }

  return (
    <form className={styles.search} onSubmit={submit} role="search">
      <MagnifyingGlass weight="regular" className={styles.searchIcon} />
      <input
        type="search"
        name="q"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Cari nama, nomor WA, atau layanan…"
        className={styles.searchInput}
        autoComplete="off"
        spellCheck={false}
      />
      {value ? (
        <button type="button" onClick={clear} className={styles.searchClear} aria-label="Bersihkan pencarian">
          <X weight="regular" />
        </button>
      ) : null}
    </form>
  )
}
