import { CheckCircle, WarningCircle } from '@phosphor-icons/react'
import styles from '@/styles/components/admin/DoctorForm.module.css'

interface FormAlertsProps {
  formError: string | null
  success: string | null
}

/**
 * Alert pair untuk admin form: merah (error) + hijau (success). Render kondisional —
 * tidak menghasilkan elemen kalau keduanya null.
 */
export function FormAlerts({ formError, success }: FormAlertsProps) {
  return (
    <>
      {formError ? (
        <div className={styles.alert} role="alert">
          <WarningCircle weight="fill" />
          <span>{formError}</span>
        </div>
      ) : null}
      {success ? (
        <div className={styles.alertSuccess} role="status">
          <CheckCircle weight="fill" />
          <span>{success}</span>
        </div>
      ) : null}
    </>
  )
}
