import Image from 'next/image'

import { formatKickoff } from '@/lib/kickoff'
import { getNextMatch } from '@/lib/matches'

export const revalidate = 300

async function nextMatchLine() {
  try {
    const match = await getNextMatch('muzi')
    if (!match) return 'Příští zápas mužů zatím není v rozpisu.'
    return `Příští zápas: ${match.home_team_name} vs ${match.away_team_name}, ${formatKickoff(match.playing_at)}`
  } catch (error) {
    console.error(error)
    return 'Rozpis zápasů se teď nepodařilo načíst.'
  }
}

export default async function HomePage() {
  const line = await nextMatchLine()

  return (
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col items-start justify-center gap-8 px-6 py-16">
      <Image src="/brand/logo.svg" alt="Znak NFC Lichnov" width={112} height={112} preload />
      <h1 className="text-display-xl text-forest">NFC Lichnov</h1>
      <p className="text-body-lg tabular-nums">{line}</p>
    </main>
  )
}
