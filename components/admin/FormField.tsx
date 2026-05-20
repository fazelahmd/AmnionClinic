import type { ReactNode } from 'react'
import styles from '@/styles/components/admin/DoctorForm.module.css'

interface FormFieldProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}

/**
 * Field wrapper standar untuk admin form: label di atas, control di tengah,
 * lalu error message atau hint di bawah. Error mengalahkan hint kalau keduanya ada.
 */
export function FormField({ label, hint, error, required, children }: FormFieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}
        {required ? <span className={styles.required} aria-hidden> *</span> : null}
      </label>
      {children}
      {error ? <p className={styles.errorMsg}>{error}</p> : null}
      {hint && !error ? <p className={styles.hint}>{hint}</p> : null}
    </div>
  )
}
