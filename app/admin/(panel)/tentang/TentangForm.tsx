'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowDown,
  ArrowUp,
  FloppyDisk,
  Plus,
  Trash,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { FormAlerts } from '@/components/admin/FormAlerts'
import { FormField } from '@/components/admin/FormField'
import {
  ABOUT_ICON_KEYS,
  resolveIcon,
  type AboutIconKey,
} from '@/lib/about-icons'
import type {
  AboutListItem,
  PublicAboutContent,
  TrustStat,
} from '@/lib/about-defaults'
import { useAdminFormSubmit } from '@/lib/hooks/useAdminFormSubmit'
import formStyles from '@/styles/components/admin/DoctorForm.module.css'
import styles from '@/styles/components/admin/AboutForm.module.css'

const MAX_TRUST_STATS = 4
const MAX_PHILOSOPHY_ITEMS = 6
const MAX_VISION_FEATURES = 4

interface TentangFormProps {
  initial: PublicAboutContent
}

export function TentangForm({ initial }: TentangFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [heroEyebrow, setHeroEyebrow] = useState(initial.heroEyebrow)
  const [heroTitleLine1, setHeroTitleLine1] = useState(initial.heroTitleLine1)
  const [heroTitleLine2, setHeroTitleLine2] = useState(initial.heroTitleLine2)
  const [heroTitleAccent, setHeroTitleAccent] = useState(initial.heroTitleAccent)
  const [heroDesc, setHeroDesc] = useState(initial.heroDesc)
  const [trustStats, setTrustStats] = useState<TrustStat[]>(initial.trustStats)

  const [philosophyEyebrow, setPhilosophyEyebrow] = useState(initial.philosophyEyebrow)
  const [philosophyTitleLine1, setPhilosophyTitleLine1] = useState(initial.philosophyTitleLine1)
  const [philosophyTitleLine2, setPhilosophyTitleLine2] = useState(initial.philosophyTitleLine2)
  const [philosophyDesc, setPhilosophyDesc] = useState(initial.philosophyDesc)
  const [philosophyItems, setPhilosophyItems] = useState<AboutListItem[]>(initial.philosophyItems)

  const [visionEyebrow, setVisionEyebrow] = useState(initial.visionEyebrow)
  const [visionTitleLine1, setVisionTitleLine1] = useState(initial.visionTitleLine1)
  const [visionTitleLine2, setVisionTitleLine2] = useState(initial.visionTitleLine2)
  const [visionDesc, setVisionDesc] = useState(initial.visionDesc)
  const [visionFeatures, setVisionFeatures] = useState<AboutListItem[]>(initial.visionFeatures)

  const {
    submitting,
    formError,
    fieldErrors: errors,
    success,
    setSubmitting,
    submit,
  } = useAdminFormSubmit({ defaultErrorMessage: 'Gagal menyimpan.' })

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const payload = {
      heroEyebrow,
      heroTitleLine1,
      heroTitleLine2,
      heroTitleAccent,
      heroDesc,
      trustStats,
      philosophyEyebrow,
      philosophyTitleLine1,
      philosophyTitleLine2,
      philosophyDesc,
      philosophyItems,
      visionEyebrow,
      visionTitleLine1,
      visionTitleLine2,
      visionDesc,
      visionFeatures,
    }

    const result = await submit({ url: '/api/about', method: 'PATCH', body: payload })
    if (!result.ok) return

    startTransition(() => router.refresh())
    setSubmitting(false)
  }

  return (
    <form className={formStyles.form} onSubmit={onSubmit} noValidate>
      <header className={formStyles.header}>
        <div className={formStyles.headerMeta}>
          <span className={formStyles.eyebrow}>Halaman Publik</span>
          <h2 className={formStyles.title}>Tentang Klinik</h2>
        </div>
      </header>

      <FormAlerts formError={formError} success={success} />

      <div className={styles.sections}>
        {/* HERO */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <div>
              <div className={styles.sectionEyebrow}>Section 1</div>
              <h3 className={styles.sectionTitle}>Hero (atas halaman)</h3>
            </div>
          </div>

          <FormField label="Eyebrow" error={errors.heroEyebrow} required>
            <input
              type="text"
              value={heroEyebrow}
              onChange={(e) => setHeroEyebrow(e.target.value)}
              className={formStyles.input}
              maxLength={80}
            />
          </FormField>

          <div className={styles.row3}>
            <FormField label="Judul baris 1" error={errors.heroTitleLine1} required>
              <input
                type="text"
                value={heroTitleLine1}
                onChange={(e) => setHeroTitleLine1(e.target.value)}
                className={formStyles.input}
                maxLength={80}
              />
            </FormField>
            <FormField label="Judul baris 2" error={errors.heroTitleLine2} required>
              <input
                type="text"
                value={heroTitleLine2}
                onChange={(e) => setHeroTitleLine2(e.target.value)}
                className={formStyles.input}
                maxLength={80}
              />
            </FormField>
            <FormField
              label="Kata aksen (warna rose)"
              error={errors.heroTitleAccent}
              required
              hint="Kata terakhir yang akan ditampilkan dengan warna rose."
            >
              <input
                type="text"
                value={heroTitleAccent}
                onChange={(e) => setHeroTitleAccent(e.target.value)}
                className={formStyles.input}
                maxLength={40}
              />
            </FormField>
          </div>

          <FormField label="Deskripsi" error={errors.heroDesc} required>
            <textarea
              value={heroDesc}
              onChange={(e) => setHeroDesc(e.target.value)}
              className={formStyles.textarea}
              maxLength={600}
              rows={4}
            />
          </FormField>

          <FormField
            label={`Trust stats (${trustStats.length}/${MAX_TRUST_STATS})`}
            error={errors.trustStats}
            hint="Maks 4 angka penting yang tampil di bawah CTA Hero (mis. 2019, 12 Spesialis, 15K+ Keluarga)."
          >
            <div className={styles.items}>
              {trustStats.map((stat, i) => (
                <div key={i} className={styles.itemCard} style={{ gridTemplateColumns: '1fr 2fr auto' }}>
                  <div>
                    <span className={styles.itemNum}>#{i + 1}</span>
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) =>
                        setTrustStats((p) => p.map((s, idx) => (idx === i ? { ...s, value: e.target.value } : s)))
                      }
                      className={formStyles.input}
                      placeholder="2019"
                      maxLength={24}
                      style={{ marginTop: 4 }}
                    />
                  </div>
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) =>
                      setTrustStats((p) => p.map((s, idx) => (idx === i ? { ...s, label: e.target.value } : s)))
                    }
                    className={formStyles.input}
                    placeholder="Label (mis. Berdiri di Bintaro)"
                    maxLength={80}
                  />
                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      onClick={() =>
                        setTrustStats((p) => moveItem(p, i, -1))
                      }
                      disabled={i === 0}
                      className={styles.itemBtn}
                      aria-label="Pindah ke atas"
                    >
                      <ArrowUp weight="bold" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTrustStats((p) => moveItem(p, i, 1))
                      }
                      disabled={i === trustStats.length - 1}
                      className={styles.itemBtn}
                      aria-label="Pindah ke bawah"
                    >
                      <ArrowDown weight="bold" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrustStats((p) => p.filter((_, idx) => idx !== i))}
                      className={`${styles.itemBtn} ${styles.itemBtnDanger}`}
                      aria-label="Hapus"
                    >
                      <Trash weight="regular" />
                    </button>
                  </div>
                </div>
              ))}
              {trustStats.length < MAX_TRUST_STATS ? (
                <button
                  type="button"
                  className={styles.addBtn}
                  onClick={() =>
                    setTrustStats((p) => [...p, { value: '', label: '' }])
                  }
                >
                  <Plus weight="regular" /> Tambah Trust Stat
                </button>
              ) : null}
            </div>
          </FormField>
        </section>

        {/* FILOSOFI */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <div>
              <div className={styles.sectionEyebrow}>Section 2</div>
              <h3 className={styles.sectionTitle}>Filosofi Kami (6 kartu)</h3>
            </div>
          </div>

          <FormField label="Eyebrow" error={errors.philosophyEyebrow} required>
            <input
              type="text"
              value={philosophyEyebrow}
              onChange={(e) => setPhilosophyEyebrow(e.target.value)}
              className={formStyles.input}
              maxLength={80}
            />
          </FormField>

          <div className={styles.row2}>
            <FormField label="Judul baris 1" error={errors.philosophyTitleLine1} required>
              <input
                type="text"
                value={philosophyTitleLine1}
                onChange={(e) => setPhilosophyTitleLine1(e.target.value)}
                className={formStyles.input}
                maxLength={80}
              />
            </FormField>
            <FormField label="Judul baris 2" error={errors.philosophyTitleLine2} required>
              <input
                type="text"
                value={philosophyTitleLine2}
                onChange={(e) => setPhilosophyTitleLine2(e.target.value)}
                className={formStyles.input}
                maxLength={80}
              />
            </FormField>
          </div>

          <FormField label="Deskripsi" error={errors.philosophyDesc} required>
            <textarea
              value={philosophyDesc}
              onChange={(e) => setPhilosophyDesc(e.target.value)}
              className={formStyles.textarea}
              maxLength={600}
              rows={3}
            />
          </FormField>

          <ItemListField
            label={`Kartu Filosofi (${philosophyItems.length}/${MAX_PHILOSOPHY_ITEMS})`}
            hint="Maks 6 kartu. Setiap kartu: ikon + judul + deskripsi singkat."
            items={philosophyItems}
            max={MAX_PHILOSOPHY_ITEMS}
            error={errors.philosophyItems}
            setItems={setPhilosophyItems}
          />
        </section>

        {/* VISI & MISI */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <div>
              <div className={styles.sectionEyebrow}>Section 3</div>
              <h3 className={styles.sectionTitle}>Visi &amp; Misi (sisi kanan foto)</h3>
            </div>
          </div>

          <FormField label="Eyebrow" error={errors.visionEyebrow} required>
            <input
              type="text"
              value={visionEyebrow}
              onChange={(e) => setVisionEyebrow(e.target.value)}
              className={formStyles.input}
              maxLength={80}
            />
          </FormField>

          <div className={styles.row2}>
            <FormField label="Judul baris 1" error={errors.visionTitleLine1} required>
              <input
                type="text"
                value={visionTitleLine1}
                onChange={(e) => setVisionTitleLine1(e.target.value)}
                className={formStyles.input}
                maxLength={80}
              />
            </FormField>
            <FormField label="Judul baris 2" error={errors.visionTitleLine2} required>
              <input
                type="text"
                value={visionTitleLine2}
                onChange={(e) => setVisionTitleLine2(e.target.value)}
                className={formStyles.input}
                maxLength={80}
              />
            </FormField>
          </div>

          <FormField label="Paragraf utama" error={errors.visionDesc} required>
            <textarea
              value={visionDesc}
              onChange={(e) => setVisionDesc(e.target.value)}
              className={formStyles.textarea}
              maxLength={600}
              rows={4}
            />
          </FormField>

          <ItemListField
            label={`Item Visi/Misi/Nilai (${visionFeatures.length}/${MAX_VISION_FEATURES})`}
            hint="Default: Visi · Misi · Nilai. Maks 4 item."
            items={visionFeatures}
            max={MAX_VISION_FEATURES}
            error={errors.visionFeatures}
            setItems={setVisionFeatures}
          />
        </section>
      </div>

      <footer className={formStyles.footer}>
        <Button type="submit" variant="primary" size="md" disabled={submitting}>
          <FloppyDisk weight="regular" />
          {submitting ? 'Menyimpan…' : 'Simpan Perubahan'}
        </Button>
      </footer>
    </form>
  )
}

function moveItem<T>(arr: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir
  if (target < 0 || target >= arr.length) return arr
  const next = [...arr]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

interface ItemListFieldProps {
  label: string
  hint?: string
  error?: string
  items: AboutListItem[]
  max: number
  setItems: (updater: (prev: AboutListItem[]) => AboutListItem[]) => void
}

function ItemListField({ label, hint, error, items, max, setItems }: ItemListFieldProps) {
  return (
    <FormField label={label} hint={hint} error={error}>
      <div className={styles.items}>
        {items.map((item, i) => {
          const Icon = resolveIcon(item.iconKey)
          return (
            <div key={i} className={styles.itemCard}>
              <div className={styles.itemHead}>
                <span className={styles.itemNum}>#{i + 1}</span>
                <div className={styles.iconPicker}>
                  <span className={styles.iconPreview} aria-hidden>
                    <Icon weight="regular" />
                  </span>
                  <select
                    value={item.iconKey}
                    onChange={(e) =>
                      setItems((p) =>
                        p.map((it, idx) =>
                          idx === i ? { ...it, iconKey: e.target.value as AboutIconKey } : it,
                        ),
                      )
                    }
                    className={formStyles.input}
                    style={{ minWidth: 130 }}
                  >
                    {ABOUT_ICON_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.itemBody}>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    setItems((p) =>
                      p.map((it, idx) => (idx === i ? { ...it, title: e.target.value } : it)),
                    )
                  }
                  className={formStyles.input}
                  placeholder="Judul kartu"
                  maxLength={80}
                />
                <textarea
                  value={item.desc}
                  onChange={(e) =>
                    setItems((p) =>
                      p.map((it, idx) => (idx === i ? { ...it, desc: e.target.value } : it)),
                    )
                  }
                  className={formStyles.textarea}
                  placeholder="Deskripsi singkat..."
                  maxLength={280}
                  rows={2}
                />
              </div>

              <div className={styles.itemActions}>
                <button
                  type="button"
                  onClick={() => setItems((p) => moveItem(p, i, -1))}
                  disabled={i === 0}
                  className={styles.itemBtn}
                  aria-label="Pindah ke atas"
                >
                  <ArrowUp weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => setItems((p) => moveItem(p, i, 1))}
                  disabled={i === items.length - 1}
                  className={styles.itemBtn}
                  aria-label="Pindah ke bawah"
                >
                  <ArrowDown weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))}
                  className={`${styles.itemBtn} ${styles.itemBtnDanger}`}
                  aria-label="Hapus"
                >
                  <Trash weight="regular" />
                </button>
              </div>
            </div>
          )
        })}
        {items.length < max ? (
          <button
            type="button"
            className={styles.addBtn}
            onClick={() =>
              setItems((p) => [...p, { iconKey: 'Heart', title: '', desc: '' }])
            }
          >
            <Plus weight="regular" /> Tambah Item
          </button>
        ) : null}
      </div>
    </FormField>
  )
}

