import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPrisma } from '@/lib/db'
import { BlogForm, type BlogFormInitial } from '../BlogForm'

export const metadata: Metadata = {
  title: 'Edit Artikel · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  params: { slug: string }
}

function toDateInputValue(date: Date | null): string | null {
  if (!date) return null
  const yyyy = date.getUTCFullYear()
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(date.getUTCDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

async function loadArticle(slug: string): Promise<BlogFormInitial | null> {
  try {
    const prisma = getPrisma()
    const article = await prisma.article.findUnique({
      where: { slug },
      select: {
        slug: true,
        title: true,
        excerpt: true,
        content: true,
        coverUrl: true,
        category: true,
        isPublished: true,
        publishedAt: true,
      },
    })
    if (!article) return null
    return {
      slug: article.slug,
      originalSlug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      coverUrl: article.coverUrl,
      category: article.category,
      isPublished: article.isPublished,
      publishedAt: toDateInputValue(article.publishedAt),
    }
  } catch {
    return null
  }
}

export default async function AdminBlogEditPage({ params }: PageProps) {
  const article = await loadArticle(params.slug)
  if (!article) notFound()
  return <BlogForm mode="edit" initial={article} />
}
