/**
 * Social section on the home page (DESIGN.md v2, 7, Sociální sítě a e-shop). The profiles
 * themselves come from `src/config/club.ts`; these are only the words around them.
 */

import type { SocialNetwork } from '@/config/club'
import { bindShortWords } from '@/lib/typography'

export const socialsText = {
  eyebrow: 'NFC online',
  title: 'Navštivte nás na',
  accent: 'sociálních sítích.',
  lead: bindShortWords(
    'Fotbal v Lichnově žije i mimo hřiště. Sledujte novinky, fotky a videa z dění v klubu.',
  ),
}

/** One line per network under the profile handle. */
export const socialDescriptions: Record<SocialNetwork, string> = {
  facebook: bindShortWords('Novinky, pozvánky na zápasy a akce klubu.'),
  instagram: bindShortWords('Fotky a chvíle ze zápasů i z kabiny.'),
  tiktok: bindShortWords('Krátká videa z dění v klubu.'),
}
