import type { MetadataRoute } from 'next'
import { SERVICE_SLUGS } from '@/lib/data/services'
import { getPublicArticles } from '@/lib/queries/public-articles'
import { getPublicDoctors } from '@/lib/queries/public-doctors'

export const revalidate = 300

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://amnionclinic.com'
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/layanan`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/dokter`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/kelas`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/booking`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/kontak`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/tentang-klinik`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ]

  const serviceRoutes: MetadataRoute.Sitemap = SERVICE_SLUGS.map((slug) => ({
    url: `${baseUrl}/layanan/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  const [doctors, articles] = await Promise.all([
    getPublicDoctors(),
    getPublicArticles(),
  ])

  const doctorRoutes: MetadataRoute.Sitemap = doctors.map((doctor) => ({
    url: `${baseUrl}/dokter/${doctor.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => {
    const published = new Date(article.publishedAt)
    return {
      url: `${baseUrl}/blog/${article.slug}`,
      lastModified: Number.isNaN(published.getTime()) ? now : published,
      changeFrequency: 'monthly',
      priority: 0.6,
    }
  })

  return [...staticRoutes, ...serviceRoutes, ...doctorRoutes, ...articleRoutes]
}
