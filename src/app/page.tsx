import Image from 'next/image'

import { Container } from '@/components/container'
import { formatDateTime } from '@/lib/kickoff'
import { getNextMatch } from '@/lib/matches'

export const revalidate = 300

async function nextMatchLine() {
  try {
    const match = await getNextMatch('muzi')
    if (!match) return 'Příští zápas mužů zatím není v rozpisu.'
    return `Příští zápas: ${match.home.name} vs ${match.away.name}, ${formatDateTime(match.kickoff)}`
  } catch (error) {
    console.error(error)
    return 'Rozpis zápasů se teď nepodařilo načíst.'
  }
}

export default async function HomePage() {
  const line = await nextMatchLine()

  return (
    <Container className="flex flex-col items-start gap-8 py-16 md:py-24">
      <Image src="/brand/logo.svg" alt="Znak NFC Lichnov" width={112} height={112} preload />
      <h1 className="text-display-xl text-forest">NFC Lichnov</h1>
      <p className="text-body-lg tabular-nums">{line}</p>
    </Container>
  )
}
