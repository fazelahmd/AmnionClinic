import type { Metadata } from 'next'
import { ArticleCategory } from '@prisma/client'
import { BlogForm, type BlogFormInitial } from '../BlogForm'

export const metadata: Metadata = {
  title: 'Tulis Artikel · Amnion Admin',
  robots: { index: false, follow: false },
}

const EMPTY: BlogFormInitial = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  coverUrl: null,
  category: ArticleCategory.KEHAMILAN,
  isPublished: false,
  publishedAt: null,
}

export default function AdminBlogNewPage() {
  return <BlogForm mode="create" initial={EMPTY} />
}
