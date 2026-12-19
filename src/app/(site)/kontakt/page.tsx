import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import type { Metadata } from 'next'

import { DarkPanel } from '@/components/club/dark-panel'
import { ExploreGrid } from '@/components/club/explore-card'
import { personRowLinkClass, PersonRows } from '@/components/club/person-rows'
import { SocialCards } from '@/components/club/social-cards'
import { ContactForm } from '@/components/forms/contact-form'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { InfoTile } from '@/components/ui/info-tile'
import { PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { club, clubEmailHref, clubMapUrl, clubPhoneHref } from '@/config/club'
import { contactLead, contactRoutes, visitCall } from '@/content/contact'
import { contactFormTexts } from '@/content/forms'
import { cx } from '@/lib/cx'

export const metadata: Metadata = {
  title: 'Kontakt',
  description: 'Kontakt na NFC Lichnov: adresa hřiště, e-mail a telefon.',
  alternates: { canonical: '/kontakt' },
}

/** At 320 px the address wraps after the „@" rather than inside a word. */
const [emailUser, emailDomain] = club.email.split('@')
const emailValue = (
  <>
    {emailUser}@<wbr />
    {emailDomain}
  </>
)

const FORM_ID = 'napiste-nam'
const ROUTES_ID = 'kam-se-obratit'
const SOCIAL_ID = 'socialni-site'
const VISIT_ID = 'na-zapas'

/** „Lichnov 286, 742 75 Lichnov" with the postcode kept on one line. */
const address = `${club.address.street}, ${club.address.zip.replace(' ', ' ')} ${club.address.city}`

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Kontakt" title="Ozvěte se" accent="klubu." lead={contactLead} />

      {/* No surface of its own: below 1024 px the hero photo runs on behind the tiles. */}
      <Container className="pb-16 md:pb-24">
        <h2 className="sr-only">Spojení na klub</h2>
        <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
          <InfoTile icon={Mail} label="E-mail" value={emailValue} href={clubEmailHref} />
          <InfoTile icon={Phone} label="Telefon" value={club.phone} href={clubPhoneHref} />
          <InfoTile icon={MapPin} label="Adresa hřiště" value={address}>
            <ButtonLink href={clubMapUrl} external variant="link" size="sm">
              Otevřít na Mapy.cz
            </ButtonLink>
          </InfoTile>
        </div>
      </Container>

      <section
        id={FORM_ID}
        aria-labelledby={`${FORM_ID}-nadpis`}
        className="bg-white py-16 md:py-24"
      >
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
            <SectionHeading
              id={`${FORM_ID}-nadpis`}
              eyebrow={contactFormTexts.eyebrow}
              title={contactFormTexts.title}
              accent={contactFormTexts.accent}
              lead={contactFormTexts.lead}
              className="lg:sticky lg:top-28 lg:self-start"
            />
            <ContactForm />
          </div>
        </Container>
      </section>

      <section aria-labelledby={ROUTES_ID} className="bg-sand-100 py-16 md:py-24">
        <Container>
          <SectionHeading
            id={ROUTES_ID}
            eyebrow="Kam se obrátit"
            title="Správný kontakt"
            accent="bez hledání."
            lead="Na tréninky, nábor dětí i spolupráci s klubem máme vlastní stránky."
          />
          <ExploreGrid links={contactRoutes} surface="card" className="mt-8" />
        </Container>
      </section>

      <section aria-labelledby={SOCIAL_ID} className="bg-white py-16 md:py-24">
        <Container>
          <SectionHeading
            id={SOCIAL_ID}
            eyebrow="Sociální sítě"
            title="Navštivte nás na"
            accent="sociálních sítích."
          />
          <SocialCards className="mt-8" />
        </Container>
      </section>

      <section aria-labelledby={VISIT_ID} className="bg-sand-100 py-16 md:py-24">
        <Container>
          <DarkPanel
            id={VISIT_ID}
            eyebrow="Chystáte se k nám?"
            title={visitCall.title}
            accent={visitCall.accent}
            text={
              <p>
                Hřiště najdete na adrese {address}. {visitCall.text}
              </p>
            }
            actions={
              <>
                <ButtonLink href={clubMapUrl} external variant="on-dark" iconStart={MapPin}>
                  Otevřít mapu
                </ButtonLink>
                <ButtonLink href="/zapasy" variant="ghost" iconEnd={ArrowRight}>
                  Program zápasů
                </ButtonLink>
              </>
            }
            aside={
              <div className="rounded-lg border border-white/16 bg-white/6 p-6 sm:rounded-xl md:p-8">
                <p className="mb-6 type-eyebrow text-mint">Klubové údaje</p>
                <PersonRows
                  onDark
                  rows={[
                    { role: 'Spolek', value: club.legalName },
                    { role: 'IČO', value: club.ico },
                    { role: 'Sídlo', value: address },
                    {
                      role: 'E-mail',
                      value: (
                        <a
                          href={clubEmailHref}
                          className={cx(
                            personRowLinkClass,
                            'underline decoration-mint decoration-2 underline-offset-4 hover:text-mint focus-visible:outline-white',
                          )}
                        >
                          {club.email}
                        </a>
                      ),
                    },
                  ]}
                />
              </div>
            }
          />
        </Container>
      </section>
    </>
  )
}
