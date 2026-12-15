import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PlaceholderPage } from '@/components/placeholder-page'
import { getPublishedGallery } from '@/lib/galleries'

export const revalidate = 3600

// Nothing is prerendered at build time: each gallery renders on its first visit (ISR).
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return []
}

export async function generateMetadata({
  params,
}: PageProps<'/galerie/[slug]'>): Promise<Metadata> {
  const gallery = await getPublishedGallery((await params).slug)
  if (!gallery) notFound()

  return {
    title: gallery.title,
    description: gallery.description || `Fotografie: ${gallery.title}. Galerie NFC Lichnov.`,
  }
}

export default async function GalleryPage({ params }: PageProps<'/galerie/[slug]'>) {
  const gallery = await getPublishedGallery((await params).slug)
  if (!gallery) notFound()

  return <PlaceholderPage title={gallery.title} eyebrow="Galerie" />
}
