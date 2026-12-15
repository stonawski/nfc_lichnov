import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PlaceholderPage } from '@/components/placeholder-page'
import { getPublishedArticle } from '@/lib/news'

export const revalidate = 300

// Nothing is prerendered at build time: each article renders on its first visit (ISR).
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return []
}

export async function generateMetadata({
  params,
}: PageProps<'/aktuality/[slug]'>): Promise<Metadata> {
  const article = await getPublishedArticle((await params).slug)
  if (!article) notFound()

  return {
    title: article.title,
    description: article.excerpt || `${article.title}. Aktuality z webu NFC Lichnov.`,
  }
}

export default async function ArticlePage({ params }: PageProps<'/aktuality/[slug]'>) {
  const article = await getPublishedArticle((await params).slug)
  if (!article) notFound()

  return <PlaceholderPage title={article.title} eyebrow="Aktuality" />
}
