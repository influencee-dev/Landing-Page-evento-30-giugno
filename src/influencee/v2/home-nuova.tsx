import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BadgeCheck, Banknote, Bot, CalendarDays, Check, FileText, Gift, Link2, ListChecks, MapPin, MessageCircle, Percent, Plug, Search, ShieldCheck, Sparkles, Store, PartyPopper, ShoppingCart, Megaphone, Rocket, Stethoscope } from 'lucide-react';
import { Button, Container, Eyebrow, GAP, Heading, Lead, Section, SectionHeader, TYPE, entrance, reveal, type Tone } from '../ds';
import { ReelWall } from '../rows/reels';
import { REELS } from '../site/data';
import { ITALY_STATS } from './citystats';
import { APP, FAQ, WHATSAPP, type QA } from './data';
import { ENV, asset } from './env';
import { CreatorList } from './creators';
import { AnswerBox, CategoryGrid, CtaDual, FaqSeo, HeroCenter, Plans, RegionGrid, WaIcon } from './rows';
import { PreventivoBand, ToolLead } from './tools';

/* ════════════════════════════════════════════════════════════════════
   ANTEPRIMA DELLA NUOVA HOME (route #/anteprima-home/, non è in allPaths:
   non entra nel plugin e non va online finché non sostituisce Home()).
   Proposta: da «piattaforma per trovare influencer» a «content factory»:
   un progetto, tre tipi di creator (influencer, UGC, blogger), pagamento
   in piattaforma. H1, title e blocchi che portano traffico restano.
   I profili qui sotto sono quelli già pubblici nella home di influencee.it
   (in produzione li inserisce WordPress, come oggi).
   ════════════════════════════════════════════════════════════════════ */

const UP = 'https://influencee.it/wp-content/uploads/2025/09/';
export const PEOPLE = [
  { n: 'Nonsonosasha', h: 'nonsonosasha', cat: 'Lifestyle', city: 'Bolzano', tier: 'Mid', f: '148K' },
  { n: 'Preziosa93', h: 'preziosa93', cat: 'Fitness e sport', city: 'Bolzano', tier: 'Mid', f: '105K' },
  { n: 'Samuele Cavicchi', h: 'samuele_cavicchi', cat: 'Arte e fotografia', city: 'Bolzano', tier: 'Mid', f: '64K' },
  { n: 'Emanuelcorso', h: 'emanuelcorso', cat: 'Arte e fotografia', city: 'Bolzano', tier: 'Mid', f: '52,2K' },
  { n: 'Nicolebuttafoco', h: 'nicolebuttafoco', cat: 'Moda', city: 'Belluno', tier: 'Micro', f: '30,1K' },
  { n: 'Vintageblackboard', h: 'vintageblackboard', cat: 'Viaggi', city: 'Belluno', tier: 'Micro', f: '27,8K' },
  { n: 'Lasbii', h: 'lasbii', cat: 'Lifestyle', city: 'Belluno', tier: 'Micro', f: '25,5K' },
  { n: 'Giorgiapril', h: 'giorgiapril', cat: 'Viaggi', city: 'Belluno', tier: 'Micro', f: '10K' },
].map((p) => ({ ...p, photo: `${UP}${p.h}-300x300.webp` }));

export const reel = (i: number) => asset(REELS[i % REELS.length].cover);
export const OLTRE = `oltre ${String(Math.floor((ITALY_STATS.n - 1) / 100) * 100).replace(/\B(?=(\d{3})+$)/g, '.')}`;
export const card = 'rounded-3xl bg-white ring-1 ring-line shadow-[0_18px_40px_-28px_rgba(29,29,31,0.25)]';
export const Face = ({ i, className = 'h-8 w-8' }: { i: number; className?: string }) => <img src={PEOPLE[i % PEOPLE.length].photo} alt="" loading="lazy" className={`rounded-full object-cover ring-2 ring-white ${className}`} />;

/* ─── Domande sotto ogni riga: sempre visibili (AEO), finiscono nel FAQPage ── */
export function RowFaq({ items, tone = 'white' }: { items: QA[]; tone?: Tone }) {
  const ink = tone === 'ink';
  return (
    <div className={`mt-14 grid grid-cols-1 gap-x-12 gap-y-8 border-t pt-10 md:grid-cols-2 ${ink ? 'border-white/15' : 'border-line'}`}>
      {items.map((it) => (
        <div key={it.q}>
          <h3 className="font-heading text-lg font-semibold tracking-tight">{it.q}</h3>
          <p className={`mt-2 text-[15px] leading-relaxed ${ink ? 'text-white/65' : 'text-mute'}`}>{it.a}</p>
        </div>
      ))}
    </div>
  );
}
export const More = ({ href, children, ink = false }: { href: string; children: React.ReactNode; ink?: boolean }) => (
  <a href={href} className={`inline-flex items-center gap-1.5 text-[15px] font-semibold ${ink ? 'text-acid' : 'text-brand-ink'}`}>
    {children} <ArrowRight className="h-4 w-4" />
  </a>
);

/* ─── HERO: la ricerca dell'app con i profili veri ──────────────────── */
export function ProductShot() {
  return (
    <div className="overflow-hidden rounded-[26px] bg-white text-left text-ink shadow-[0_40px_120px_-30px_rgba(255,31,143,0.45)] ring-1 ring-white/20">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <span className="flex gap-1.5">{[0, 1, 2].map((k) => <span key={k} className="h-2.5 w-2.5 rounded-full bg-line" />)}</span>
        <div className="flex flex-1 items-center gap-2 rounded-full bg-paper px-4 py-2 text-xs text-mute">
          <Search className="h-3.5 w-3.5" /> Cerca creator per nome, città o categoria
        </div>
        <span className="hidden rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold text-white sm:block">Aggiungi al progetto</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-[190px_1fr]">
        <aside className="hidden border-r border-line p-4 md:block">
          {[
            ['Tipo di creator', ['Influencer', 'UGC creator', 'Blogger']],
            ['Fascia', ['Nano', 'Micro', 'Mid', 'Macro']],
            ['Dove', ['Trentino-Alto Adige', 'Veneto']],
          ].map(([t, opts]) => (
            <div key={t as string} className="mb-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mute">{t as string}</p>
              <div className="mt-2 space-y-1.5">
                {(opts as string[]).map((o, i) => (
                  <span key={o} className="flex items-center gap-2 text-[12px]">
                    <span className={`flex h-3.5 w-3.5 items-center justify-center rounded ${i < 2 ? 'bg-brand text-white' : 'ring-1 ring-line'}`}>{i < 2 && <Check className="h-2.5 w-2.5" />}</span>
                    {o}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </aside>
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {['Influencer', 'UGC creator', 'Micro', 'Mid'].map((t) => (
                <span key={t} className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold text-brand-ink">{t} ×</span>
              ))}
            </div>
            <span className="text-[11px] text-mute">Ordina: follower ↓</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PEOPLE.map((c, i) => (
              <motion.div key={c.h} initial={entrance({ opacity: 0, y: 14 })} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.05 }} className={`overflow-hidden rounded-2xl bg-paper/70 ring-1 ring-line/60 ${i > 3 ? 'hidden sm:block' : ''}`}>
                <div className="relative aspect-[4/3]">
                  <img src={c.photo} alt={`${c.n}, creator ${c.cat.toLowerCase()} a ${c.city}`} className="absolute inset-0 h-full w-full object-cover" />
                  <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-semibold">{c.tier}</span>
                  <BadgeCheck className="absolute right-2 top-2 h-4 w-4 fill-brand text-white" />
                </div>
                <div className="p-2.5">
                  <p className="truncate text-[12px] font-semibold">{c.n}</p>
                  <p className="flex items-center gap-1 truncate text-[10px] text-mute"><MapPin className="h-2.5 w-2.5" /> {c.city} · {c.cat}</p>
                  <p className="mt-2 font-heading text-[14px] font-semibold leading-none">{c.f} <span className="text-[9px] font-normal text-mute">follower</span></p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Profili (in produzione: elenco inserito da WordPress) ─────────── */
function Talent() {
  if (ENV.embed) return <CreatorList title={'Influencer italiani\n*iscritti a Influencee*'} lead="Alcuni dei profili presenti nel sito: nella piattaforma li filtri per tipo, categoria, città e fascia di follower." filter={{ limit: 8 }} />;
  return (
    <Section tone="white" id="creator">
      <Container>
        <SectionHeader align="left" eyebrow="Creator" title={'Influencer italiani\n*iscritti a Influencee*'} lead="Alcuni dei profili presenti nel sito: nella piattaforma li filtri per tipo, categoria, città e fascia di follower." />
        <div className={`${GAP.header} grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4`}>
          {PEOPLE.map((p) => (
            <div key={p.h} className="overflow-hidden rounded-3xl bg-white ring-1 ring-line">
              <div className="relative h-[84px] bg-[linear-gradient(135deg,#E6007E_0%,#A3005E_55%,#0A0A0A_100%)]">
                <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold">{p.cat}</span>
              </div>
              <div className="relative z-[2] -mt-11 flex justify-center"><img src={p.photo} alt={`${p.n}, creator ${p.cat.toLowerCase()} a ${p.city}`} loading="lazy" className="h-[88px] w-[88px] rounded-full border-4 border-white object-cover" /></div>
              <p className="mt-3 text-center font-heading font-semibold">{p.n}</p>
              <p className="text-center text-xs text-mute">@{p.h}</p>
              <div className="mt-3 grid grid-cols-3 border-t border-line py-3 text-center text-[13px] font-semibold">
                <span>{p.f}<span className="block text-[10px] font-normal text-mute">follower</span></span>
                <span>{p.tier}<span className="block text-[10px] font-normal text-mute">fascia</span></span>
                <span>{p.city}<span className="block text-[10px] font-normal text-mute">città</span></span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8"><More href="#/influencer-italiani/">Tutti gli influencer italiani per regione e città</More></div>
      </Container>
    </Section>
  );
}

/* ─── ELENCHI: UGC creator Italia e influencer italiani per città ───── */
const CITTA = ['Milano', 'Roma', 'Napoli', 'Torino', 'Bologna', 'Firenze', 'Bari', 'Palermo'];
export function Listings() {
  const slug = (c: string) => c.toLowerCase();
  return (
    <Section tone="paper">
      <Container>
        <SectionHeader eyebrow="Elenchi" title={'Trova i creator\n*nella tua città*'} lead="Due elenchi pubblici, per regione e città: nella piattaforma li filtri anche per categoria e fascia di follower." />
        <div className={`${GAP.header} grid grid-cols-1 gap-5 lg:grid-cols-2`}>
          {[
            { t: 'UGC creator Italia', x: 'Creator che girano video per i canali del tuo brand: recensioni, unboxing, tutorial.', href: '#/ugc-creator-italia/', cta: 'Tutti gli UGC creator', base: '#/ugc-creator-italia/', r: [3, 6, 8], dark: false },
            { t: 'Influencer italiani', x: 'Creator che pubblicano sui loro profili, da nano a macro, in 20 regioni.', href: '#/influencer-italiani/', cta: 'Tutti gli influencer italiani', base: '#/influencer-', r: [0, 5, 10], dark: true },
          ].map((k) => (
            <div key={k.t} className={`overflow-hidden rounded-3xl p-7 sm:p-9 ${k.dark ? 'bg-ink text-white' : 'bg-white ring-1 ring-line'}`}>
              <div className="flex items-start justify-between gap-6">
                <div>
                  <h3 className={TYPE.h3}>{k.t}</h3>
                  <p className={`mt-2 max-w-sm text-sm leading-relaxed ${k.dark ? 'text-white/65' : 'text-mute'}`}>{k.x}</p>
                </div>
                <div className="hidden shrink-0 gap-2 sm:flex">{k.r.map((ri) => <img key={ri} src={reel(ri)} alt={`Reel realizzato per: ${REELS[ri % REELS.length].label}`} loading="lazy" className="h-28 w-[68px] rounded-xl object-cover" />)}</div>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {CITTA.map((c) => (
                  <a key={c} href={k.dark ? `${k.base}${slug(c)}/` : `${k.base}${slug(c)}/`} className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${k.dark ? 'bg-white/10 text-white' : 'bg-paper text-ink'}`}>{k.dark ? 'Influencer' : 'UGC creator'} {c}</a>
                ))}
              </div>
              <div className="mt-7"><More href={k.href} ink={k.dark}>{k.cta}</More></div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}

/* ─── CONTENT FACTORY: tre tipi di creator ──────────────────────────── */
const TYPES = [
  { tag: 'UGC creator', soon: '', t: 'Girano video per i tuoi canali', x: 'Recensioni, unboxing e tutorial in stile spontaneo che pubblichi tu: profili social, sito e inserzioni.', href: '#/piattaforma-ugc/', cta: 'Piattaforma UGC', r: [3, 6], tone: 'bg-acid/40' },
  { tag: 'Influencer', soon: '', t: 'Pubblicano sui loro profili', x: 'Il tuo prodotto arriva alla loro community: reel, storie e post firmati da una persona che il pubblico segue già.', href: '#/piattaforma-influencer/', cta: 'Piattaforma influencer', r: [0, 5], tone: 'bg-brand-soft' },
  { tag: 'Blogger', soon: 'In arrivo nel 2027', t: 'Scrivono articoli che restano', x: 'Recensioni e guide sul loro sito: contenuti che si trovano su Google anche dopo mesi e portano visite nel tempo.', href: '#/blog/', cta: 'Blogger', r: [4, 7], tone: 'bg-paper' },
];
function ContentFactory() {
  return (
    <Section tone="paper">
      <Container>
        <SectionHeader eyebrow="Content factory" title={'Piattaforma UGC e piattaforma influencer,\n*in un solo progetto*'} lead="Costruisci il progetto dei contenuti del tuo brand e scegli chi li realizza: influencer, UGC creator e blogger italiani, anche insieme nella stessa campagna." />
        <div className={`${GAP.header} grid grid-cols-1 gap-5 lg:grid-cols-3`}>
          {TYPES.map((k, i) => (
            <motion.a key={k.tag} href={k.href} {...reveal(i)} className={`${card} group flex flex-col overflow-hidden`}>
              <div className={`relative flex h-56 items-end justify-center gap-3 overflow-hidden px-6 pt-6 ${k.tone}`}>
                {k.r.map((ri, j) => (
                  <img key={ri} src={reel(ri)} alt={`Reel realizzato per: ${REELS[ri % REELS.length].label}`} loading="lazy" className={`w-[38%] rounded-t-2xl object-cover shadow-float ${j ? 'h-44' : 'h-52'}`} />
                ))}
                <span className="absolute left-5 top-5 flex -space-x-2">{[i * 2, i * 2 + 1, i * 2 + 3].map((f) => <Face key={f} i={f} />)}</span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <span className="flex items-center gap-2"><span className="w-fit rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-white">{k.tag}</span>{k.soon && <span className="rounded-full bg-acid px-3 py-1 text-[11px] font-semibold text-ink">{k.soon}</span>}</span>
                <h3 className={`mt-4 ${TYPE.h3}`}>{k.t}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-mute">{k.x}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand-ink">{k.cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </div>
            </motion.a>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            [BadgeCheck, 'Iscritti', 'Hanno scelto di ricevere proposte dai brand'],
            [ShieldCheck, 'Solo italiani', `${OLTRE} creator in 20 regioni`],
            [MessageCircle, 'Ti rispondono', 'Candidature e chat dentro la piattaforma'],
            [MapPin, 'Geolocalizzati', 'Li trovi per regione, provincia e città'],
          ].map(([Ic, t, x]) => (
            <div key={t as string} className="flex items-start gap-3 rounded-2xl bg-white p-5 ring-1 ring-line">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-acid text-ink">{React.createElement(Ic as React.ElementType, { className: 'h-5 w-5' })}</span>
              <p className="text-sm text-mute"><span className="block font-heading text-base font-semibold text-ink">{t as string}</span>{x as string}</p>
            </div>
          ))}
        </div>
        <RowFaq items={[
          { q: 'Che differenza c’è tra influencer, UGC creator e blogger?', a: 'L’influencer pubblica sul proprio profilo e ti porta il suo pubblico. L’UGC creator realizza video e foto che pubblichi tu sui tuoi canali. Il blogger scrive articoli sul suo sito, che restano trovabili su Google: su Influencee i blogger arrivano nel 2027. Influencer e UGC creator li scegli già oggi, anche insieme nello stesso progetto.' },
          { q: 'I creator di Influencee sono tutti italiani?', a: `Sì. Su Influencee ci sono ${OLTRE} creator italiani, cercabili per regione, provincia e città: utile per negozi, ristoranti, eventi e aperture.` },
        ]} />
      </Container>
    </Section>
  );
}

/* ─── PROGETTO DI CAMPAGNA: tre schermate semplificate, sovrapposte ─── */
function Screen({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl bg-white p-4 text-ink shadow-float ring-1 ring-line ${className}`}>
      <div className="flex items-center gap-2 border-b border-line pb-2.5">
        <span className="flex gap-1">{[0, 1, 2].map((k) => <span key={k} className="h-2 w-2 rounded-full bg-line" />)}</span>
        <span className="text-[11px] font-semibold text-mute">{title}</span>
      </div>
      <div className="pt-3">{children}</div>
    </div>
  );
}
export function CampaignStack() {
  return (
    <div className="relative mx-auto h-[560px] w-full max-w-[540px]">
      <div className="absolute inset-6 rounded-[36px] bg-gradient-to-br from-brand-soft via-white to-acid/40" />
      <Screen title="1 · Progetto" className="absolute left-0 top-0 w-[66%] -rotate-2">
        <p className="font-heading text-[15px] font-semibold">Lancio menu autunno</p>
        <p className="text-[11px] text-mute">Una campagna, tre tipi di contenuto</p>
        <div className="mt-3 space-y-1.5">
          {[['Reel influencer', '4'], ['Video UGC', '6'], ['Articolo blogger', '2']].map(([l, n], i) => (
            <div key={l} className="flex items-center justify-between rounded-xl bg-paper px-3 py-2 text-[12px]">
              <span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${['bg-brand', 'bg-acid', 'bg-ink'][i]}`} />{l}</span>
              <span className="font-semibold">{n}</span>
            </div>
          ))}
        </div>
      </Screen>
      <Screen title="2 · Creator" className="absolute right-0 top-[150px] z-10 w-[62%] rotate-2">
        <div className="space-y-2">
          {[0, 4, 1].map((pi, i) => (
            <div key={pi} className="flex items-center gap-2.5">
              <Face i={pi} className="h-9 w-9" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold">{PEOPLE[pi].n}</p>
                <p className="truncate text-[10px] text-mute">{PEOPLE[pi].city} · {PEOPLE[pi].f}</p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${i === 2 ? 'bg-paper text-mute' : 'bg-acid text-ink'}`}>{i === 2 ? 'Invitata' : 'Accettato'}</span>
            </div>
          ))}
        </div>
      </Screen>
      <Screen title="3 · Contenuti" className="absolute bottom-0 left-[6%] z-20 w-[70%] -rotate-1">
        <div className="grid grid-cols-4 gap-2">
          {[0, 3, 6, 10].map((ri, i) => (
            <div key={ri} className="relative overflow-hidden rounded-lg">
              <img src={reel(ri)} alt="" loading="lazy" className="aspect-[9/14] w-full object-cover" />
              <span className={`absolute inset-x-1 bottom-1 rounded-full py-0.5 text-center text-[8px] font-semibold ${i < 2 ? 'bg-acid text-ink' : 'bg-white/90 text-ink'}`}>{i < 2 ? 'Approvato' : 'In revisione'}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-ink px-3 py-2 text-[11px] text-white">
          <span>Contratto generato</span><FileText className="h-3.5 w-3.5 text-acid" />
        </div>
      </Screen>
    </div>
  );
}
function CampaignRow() {
  return (
    <Section tone="white">
      <Container>
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
          <motion.div {...reveal()}>
            <Eyebrow>Progetto di campagna</Eyebrow>
            <Heading text={'Crei una sola campagna\n*e gestisci ogni contenuto*'} className="mt-5" />
            <Lead className="mt-5 max-w-lg">Reel, video UGC e articoli stanno nello stesso progetto: brief, creator, termini, consegne e approvazioni in un unico posto, senza email sparse.</Lead>
            <ol className="mt-8 space-y-5">
              {[
                ['Apri il progetto', 'Obiettivo, contenuti che ti servono e come li paghi.'],
                ['Scegli i creator', 'Li inviti dalla ricerca o ricevi candidature al tuo annuncio.'],
                ['Approvi i contenuti', 'Consegne, richieste di modifica e contratto generato dai termini accettati.'],
              ].map(([t, x], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink font-heading text-sm font-semibold text-white">{i + 1}</span>
                  <p className="text-[15px] text-mute"><span className="block font-heading text-lg font-semibold text-ink">{t}</span>{x}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Button href={APP.brand}>Crea il tuo progetto</Button>
              <More href="#/funzionalita/gestione-campagne/">Come funziona la gestione campagne</More>
            </div>
          </motion.div>
          <CampaignStack />
        </div>
        <RowFaq items={[
          { q: 'Come si gestisce una campagna con i creator?', a: 'Su Influencee apri un progetto, indichi i contenuti che ti servono, inviti i creator o pubblichi un annuncio. Termini, consegne, richieste di modifica e approvazioni restano nella collaborazione, e il contratto si genera dai termini accettati da entrambi.' },
          { q: 'Posso usare influencer e UGC creator nella stessa campagna?', a: 'Sì. Nello stesso progetto puoi chiedere reel pubblicati dagli influencer e video UGC per i tuoi canali, ognuno con i suoi termini e le sue scadenze. Dal 2027 si aggiungono gli articoli dei blogger.' },
        ]} />
      </Container>
    </Section>
  );
}

/* ─── PAGAMENTI ─────────────────────────────────────────────────────── */
function PayRow() {
  return (
    <Section tone="paper">
      <Container>
        <SectionHeader eyebrow="Pagamenti" title={'Paghi i creator\n*come preferisci*'} lead="Scegli la formula per ogni collaborazione: resta scritta nei termini e nel contratto." />
        <div className={`${GAP.header} grid grid-cols-1 gap-5 md:grid-cols-3`}>
          {[
            [Banknote, 'A progetto', 'Un compenso concordato per i contenuti richiesti, con scadenze e diritti d’uso scritti nei termini.', 'bg-brand text-white'],
            [Gift, 'Cambio merce', 'Prodotti, servizi o ospitalità al posto del compenso: la formula più usata con i creator piccoli e locali.', 'bg-acid text-ink'],
            [Percent, 'Percentuale sulle vendite', 'Link tracciato e codice sconto: il creator guadagna sugli ordini che porta.', 'bg-ink text-white'],
          ].map(([Ic, t, x, c], i) => (
            <motion.div key={t as string} {...reveal(i)} className={`${card} p-7`}>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c}`}>{React.createElement(Ic as React.ElementType, { className: 'h-5 w-5' })}</span>
              <h3 className={`mt-6 ${TYPE.h3}`}>{t as string}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{x as string}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-5 flex flex-col items-start gap-5 rounded-3xl bg-ink p-7 text-white md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex -space-x-2"><Face i={0} className="h-10 w-10" /><Face i={4} className="h-10 w-10" /></span>
            <p className="text-sm text-white/70"><span className="block font-heading text-lg font-semibold text-white">Il pagamento passa dalla piattaforma</span>Paghi prima dell’inizio, l’importo resta bloccato e arriva al creator quando approvi il contenuto.</p>
          </div>
          <More href="#/amministrazione-pagamenti-influencer/" ink>Pagamenti e amministrazione</More>
        </div>
        <RowFaq items={[
          { q: 'Come si paga un influencer?', a: 'Con un compenso a progetto, con cambio merce (prodotti, servizi, ospitalità) oppure con una percentuale sulle vendite misurata da link tracciato e codice sconto. Su Influencee la formula scelta è scritta nei termini accettati e nel contratto.' },
          { q: 'Si può pagare un creator con i prodotti?', a: 'Sì, il cambio merce è previsto: lo indichi nell’offerta e resta scritto nell’accordo. È la formula più comune per attività locali e creator con pochi follower.' },
        ]} />
      </Container>
    </Section>
  );
}

/* ─── FUNZIONI ──────────────────────────────────────────────────────── */
const FEATURES: { ic: React.ElementType; t: string; x: string; href?: string; tag?: string }[] = [
  { ic: Search, t: 'Ricerca e ingaggio', x: 'Filtri per tipo, categoria, città e fascia; inviti diretti o annuncio pubblico.', href: '#/funzionalita/database-influencer/' },
  { ic: ListChecks, t: 'Liste creator', x: 'Salvi i profili per cliente o per progetto e li ritrovi aggiornati.', href: '#/funzionalita/database-influencer/' },
  { ic: Megaphone, t: 'Gestione campagne', x: 'Brief, termini in versioni, consegne e approvazioni.', href: '#/funzionalita/gestione-campagne/' },
  { ic: FileText, t: 'Contratto', x: 'Generato dai termini accettati da brand e creator.', href: '#/funzionalita/contratto-influencer/' },
  { ic: CalendarDays, t: 'Calendario', x: 'Scadenze e consegne di tutte le collaborazioni.', href: '#/funzionalita/calendario-campagne/' },
  { ic: Link2, t: 'Link tracciati e codici sconto', x: 'Click, visitatori unici e ordini per ogni contenuto.', href: '#/funzionalita/link-tracciati/' },
  { ic: BadgeCheck, t: 'Media kit e numeri verificati', x: 'Dati letti dai social collegati, con la data.', href: '#/funzionalita/media-kit/' },
  { ic: Sparkles, t: 'Ideazione della campagna con AI', x: 'Dal tuo obiettivo a una proposta di brief e contenuti.', href: '#/funzionalita/gestione-campagne/' },
  { ic: Plug, t: 'Collegamento MCP', x: 'Usi i dati di Influencee dentro il tuo assistente AI.', tag: 'Novità' },
];
function FeaturesRow() {
  return (
    <Section tone="white">
      <Container>
        <SectionHeader eyebrow="Funzioni" title={'Tutto quello che serve,\n*dalla ricerca al pagamento*'} />
        <div className={`${GAP.header} grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
          {FEATURES.map((f, i) => {
            const body = (
              <>
                <div className="flex items-center justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${['bg-brand text-white', 'bg-acid text-ink', 'bg-ink text-white'][i % 3]}`}><f.ic className="h-5 w-5" /></span>
                  {f.tag ? <span className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-semibold text-mute">{f.tag}</span> : <ArrowRight className="h-4 w-4 text-mute" />}
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold tracking-tight">{f.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-mute">{f.x}</p>
              </>
            );
            return f.href ? <a key={f.t} href={f.href} className={`${card} block p-6 transition hover:-translate-y-0.5`}>{body}</a> : <div key={f.t} className={`${card} p-6`}>{body}</div>;
          })}
        </div>
        <RowFaq items={[
          { q: 'Cosa fa una piattaforma di influencer marketing?', a: 'Riunisce in un posto la ricerca dei creator, l’invito o l’annuncio, l’accordo con il contratto, la consegna dei contenuti, il pagamento e la misurazione dei risultati con link tracciati e codici sconto.' },
          { q: 'Influencee serve anche alle agenzie?', a: 'Sì. Un’agenzia tiene liste di creator per cliente, apre più progetti in parallelo e usa gli stessi contratti e link tracciati per ogni collaborazione.' },
        ]} />
      </Container>
    </Section>
  );
}

/* ─── PROFESSIONAL ──────────────────────────────────────────────────── */
function ProRow() {
  return (
    <Section tone="ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_40%,rgba(255,31,143,0.22),transparent_55%)]" />
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <motion.div {...reveal()}>
            <Eyebrow>Profili professional</Eyebrow>
            <Heading text={'Professionisti che parlano\n*da esperti*'} className="mt-5" />
            <Lead className="mt-5 max-w-lg">Psicologi, dentisti, nutrizionisti e altri professionisti iscritti, che gestiamo noi nelle campagne: contenuti firmati da chi ha titolo per parlarne. Tra i primi in Italia a farlo.</Lead>
            <div className="mt-8"><More href="#/creator-professionisti/" ink>Creator professionisti</More></div>
          </motion.div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {[['Psicologi', 'Benessere e relazioni'], ['Dentisti', 'Salute orale e prevenzione'], ['Nutrizionisti', 'Alimentazione e sport']].map(([t, x], i) => (
              <div key={t} className="rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${['bg-brand text-white', 'bg-acid text-ink', 'bg-white text-ink'][i]}`}><Stethoscope className="h-5 w-5" /></span>
                <p className="mt-5 font-heading text-lg font-semibold">{t}</p>
                <p className="mt-1 text-sm text-white/60">{x}</p>
              </div>
            ))}
          </div>
        </div>
        <RowFaq tone="ink" items={[
          { q: 'Cosa sono i creator professionisti?', a: 'Sono professionisti con un titolo (psicologi, dentisti, nutrizionisti e altri) che creano contenuti sul proprio ambito. Nelle campagne portano competenza verificabile, utile nei settori salute, benessere e alimentazione.' },
          { q: 'Un medico può fare pubblicità sui social?', a: 'Sì, nel rispetto delle regole del proprio ordine e dell’obbligo di segnalare la collaborazione come pubblicità. Per questo le campagne con i professionisti le gestisce il team di Influencee.' },
        ]} />
      </Container>
    </Section>
  );
}

/* ─── AGENZIA: campagne gestite da noi ──────────────────────────────── */
function AgencyRow() {
  return (
    <Section tone="white">
      <Container>
        <SectionHeader eyebrow="Campagne gestite" title={'Agenzia di influencer marketing:\n*la campagna la gestiamo noi*'} lead="Il team di Influencee lavora come un’agenzia: scelta dei creator, accordi, contenuti e risultati, con un preventivo chiaro." />
        <div className={`${GAP.header} grid grid-cols-2 gap-4 lg:grid-cols-3`}>
          {[
            [PartyPopper, 'Eventi', 'Creator invitati, contenuti in diretta e dopo l’evento', 10],
            [Store, 'Aperture e inaugurazioni', 'Creator della zona per il giorno dell’apertura', 0],
            [Megaphone, 'Promozioni', 'Saldi, offerte a tempo e nuove stagioni', 5],
            [ShoppingCart, 'E-commerce', 'Video UGC per schede prodotto e inserzioni', 3],
            [Rocket, 'Lancio di prodotto', 'Più creator nella stessa settimana', 4],
            [MapPin, 'Attività locali', 'Ristoranti, palestre, farmacie, centri estetici', 1],
          ].map(([Ic, t, x, ri], i) => (
            <motion.div key={t as string} {...reveal(i % 3)} className={`${card} flex items-center gap-4 overflow-hidden p-4`}>
              <img src={reel(ri as number)} alt={`Reel realizzato per: ${REELS[(ri as number) % REELS.length].label}`} loading="lazy" className="hidden h-24 w-16 shrink-0 rounded-xl object-cover sm:block" />
              <div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand-ink">{React.createElement(Ic as React.ElementType, { className: 'h-4 w-4' })}</span>
                <h3 className="mt-3 font-heading text-base font-semibold tracking-tight sm:text-lg">{t as string}</h3>
                <p className="mt-1 text-[13px] leading-snug text-mute">{x as string}</p>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a href={WHATSAPP.href} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-6 text-[15px] font-semibold text-ink"><WaIcon /> Chiedi un preventivo su WhatsApp</a>
          <More href="#/agenzia-influencer/">Agenzia di influencer marketing</More>
          <More href="#/influencer-marketing-locale/">Campagne locali</More>
        </div>
        <RowFaq items={[
          { q: 'Quanto costa una campagna con gli influencer?', a: 'Dipende da numero di creator, fascia di follower, contenuti richiesti e diritti d’uso. Con il calcolatore di Influencee ottieni una stima in pochi passaggi e ricevi il preventivo via email.' },
          { q: 'Meglio un’agenzia o una piattaforma di influencer marketing?', a: 'La piattaforma conviene se hai tempo per scegliere i creator e seguire i contenuti. L’agenzia conviene per eventi, aperture e lanci con tempi stretti. Influencee offre entrambe: fai da te oppure campagna gestita dal team.' },
        ]} />
      </Container>
    </Section>
  );
}

export function HomeNuova() {
  return (
    <>
      <HeroCenter
        eyebrow="Creator italiani per i contenuti del tuo brand"
        title={'La prima content factory\n*con piattaforma UGC e piattaforma influencer*'}
        lead="Costruisci un progetto e scegli influencer, UGC creator e blogger italiani: li trovi per città, ti rispondono e gestisci contenuti, contratto e pagamento in un unico posto."
        actions={
          <>
            <Button href={APP.brand}>Prova gratis 3 giorni</Button>
            <Button href={APP.creator} variant="secondary">Sono un creator</Button>
          </>
        }
        note="Nessuna carta richiesta · solo creator italiani · i creator si iscrivono gratis"
        visual={<ProductShot />}
        floats={
          <>
            <motion.div initial={entrance({ opacity: 0, x: -24 })} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1 }} className="absolute -left-10 top-[52%] hidden w-44 overflow-hidden rounded-2xl bg-white p-2 text-left text-ink shadow-float lg:block xl:-left-20">
              <img src={reel(0)} alt="" className="aspect-[9/13] w-full rounded-xl object-cover" />
              <p className="mt-2 px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-mute">Video UGC</p>
              <p className="px-1 pb-1 text-[13px] font-semibold">Approvato ✓</p>
            </motion.div>
            <motion.div initial={entrance({ opacity: 0, x: 24 })} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 }} className="absolute -right-6 bottom-32 hidden w-56 rounded-2xl bg-ink p-4 text-left text-white shadow-float ring-1 ring-white/10 lg:block xl:-right-16">
              <p className="text-[10px] text-white/60">Progetto · Lancio menu autunno</p>
              <p className="mt-1 font-heading font-semibold">3 creator, 12 contenuti</p>
              <p className="mt-1 text-xs text-acid">Pagamento in piattaforma ✓</p>
            </motion.div>
          </>
        }
      />
      <AnswerBox
        q="Cos’è Influencee?"
        a="Influencee è la prima content factory italiana con piattaforma UGC e piattaforma influencer: un posto solo per produrre i contenuti di un brand. Aziende e agenzie aprono un progetto, scelgono influencer, UGC creator e blogger italiani per città e categoria, gestiscono accordo, contratto, consegne e pagamento, e misurano i risultati con i link tracciati. I creator si iscrivono gratis."
        points={['Influencer, UGC creator e blogger italiani', 'Un progetto per tutti i contenuti', 'Contratto e pagamento in piattaforma', 'Link tracciati e codici sconto']}
      />
      <ContentFactory />
      <ReelWall tone="white" eyebrow="Contenuti" title={'Reel veri,\n*fatti per brand veri*'} lead="Alcuni contenuti realizzati per attività italiane: ristoranti, palestre, farmacie, centri estetici." stats={[['UGC', 'video per i canali del brand'], ['Influencer', 'post sui profili dei creator'], ['Locale', 'campagne per negozi ed eventi']]} />
      <Talent />
      <Listings />
      <CampaignRow />
      <PayRow />
      <FeaturesRow />
      <ProRow />
      <AgencyRow />
      <PreventivoBand page="home" origin="Home" tone="paper" title={'Calcola il preventivo\n*della campagna gestita*'} />
      <CategoryGrid />
      <RegionGrid />
      <Plans compact />
      <ToolLead tool="demo_home" context="Home" eyebrow="Demo" title={'Ti mostriamo la piattaforma\n*con il tuo settore*'} lead="Lasciaci i contatti: in una call ti mostriamo creator del tuo settore e come si gestisce una campagna." bullets={['Creator del tuo settore e della tua zona', 'Progetto, contratto e pagamento', 'Nessun impegno']} cta="Richiedi la demo" />
      <FaqSeo items={[FAQ.piattaforma[0], FAQ.brand[0], FAQ.creator[0], FAQ.creator[1]]} />
      <CtaDual />
    </>
  );
}
