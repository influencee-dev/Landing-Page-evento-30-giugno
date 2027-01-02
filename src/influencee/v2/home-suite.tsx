import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, Check, GraduationCap, Link2, MapPin, Megaphone, Plug, Sparkles, Users, Video, X } from 'lucide-react';
import { Button, Container, Eyebrow, GAP, Heading, Lead, Section, SectionHeader, TYPE, entrance, reveal } from '../ds';
import { REELS } from '../site/data';
import { APP, FAQ } from './data';
import { asset } from './env';
import { CategoryGrid, CtaDual, FaqSeo, HeroCenter, Plans, RegionGrid } from './rows';
import { ToolLead } from './tools';
import { TEAM } from './team';
import { CampaignStack, Face, Listings, More, OLTRE, PEOPLE, ProductShot, RowFaq, reel } from './home-nuova';

/* ════════════════════════════════════════════════════════════════════
   ANTEPRIMA HOME «SUITE» (route #/anteprima-home-2/, fuori da allPaths).
   Struttura a moduli: hero con telefono, frase di presentazione + tre
   riquadri, suite di prodotti a mosaico, reel, modi di lavorare, elenchi,
   prima/dopo, prezzi, creator e team, FAQ. Colori e font di Influencee;
   le parole evidenziate cambiano colore, non diventano corsive.
   ════════════════════════════════════════════════════════════════════ */

const tile = 'rounded-[28px] bg-white ring-1 ring-line';
const Kicker = ({ children, ink = false }: { children: React.ReactNode; ink?: boolean }) => (
  <p className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] ${ink ? 'text-white/70' : 'text-mute'}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-brand" />
    {children}
  </p>
);
/** Titolo a due toni: la parte tra asterischi cambia colore, stesso font. */
const Two = ({ text, className = '', hi = 'text-brand' }: { text: string; className?: string; hi?: string }) => {
  const [a, b] = text.split('*');
  return (
    <h3 className={`font-heading font-semibold tracking-[-0.025em] leading-[1.08] ${className}`}>
      {a}
      <span className={hi}>{b}</span>
    </h3>
  );
};
const Soon = () => <span className="rounded-full bg-acid px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink">In arrivo</span>;

/* ─── PRESENTAZIONE: frase grande + tre riquadri ────────────────────── */
function About() {
  return (
    <Section tone="paper">
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.42fr_1fr]">
          <h2 className="flex items-start gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-mute"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand" />Cos’è Influencee?</h2>
          <p className="font-heading text-[1.7rem] font-semibold leading-[1.18] tracking-[-0.02em] text-ink/35 sm:text-[2.2rem]">
            Influencee è la content factory dei creator italiani: piattaforma UGC e piattaforma influencer in un posto solo. Scegli chi realizza i contenuti del tuo brand, <span className="text-brand">segui il progetto dalla proposta al pagamento.</span>
          </p>
        </div>
        <div className={`${GAP.header} grid grid-cols-1 gap-5 md:grid-cols-3`}>
          {[1, 3].map((ri) => (
            <div key={ri} className="relative h-[340px] overflow-hidden rounded-[28px]">
              <img src={reel(ri)} alt={`Reel realizzato per: ${REELS[ri].label}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <p className="absolute inset-x-5 bottom-5 flex items-center gap-2 text-[12px] font-semibold text-white"><span className="h-2 w-2 rounded-full bg-acid" />{REELS[ri].sector} · realizzato per {REELS[ri].label.toLowerCase()}</p>
            </div>
          ))}
          <div className="relative flex h-[340px] flex-col justify-between overflow-hidden rounded-[28px] bg-brand p-7 text-white">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">Creator iscritti</p>
              <p className="mt-3 font-heading text-6xl font-semibold tracking-tight">{OLTRE.replace('oltre ', '+')}</p>
            </div>
            <div>
              <p className="text-sm text-white/85">Influencer e UGC creator italiani, cercabili per regione, provincia e città.</p>
              <div className="mt-4 flex items-center gap-3"><span className="flex -space-x-2">{[0, 1, 2, 4].map((i) => <Face key={i} i={i} />)}</span><a href="#/influencer-italiani/" className="text-[13px] font-semibold underline">Vedi i profili</a></div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ─── SUITE: sei prodotti a mosaico ─────────────────────────────────── */
function Suite() {
  return (
    <Section tone="paper" pad="none" className="pb-20 sm:pb-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker>I prodotti</Kicker>
            <h2 className="mt-4 font-heading text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">Sei prodotti. <span className="text-brand">Una content factory.</span></h2>
          </div>
          <p className="max-w-xs text-sm text-mute">Ogni prodotto ha la sua pagina: li usi da soli o insieme, nello stesso progetto.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Piattaforma UGC: riquadro grande */}
          <a href="#/piattaforma-ugc/" className="group relative grid grid-cols-1 overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#FF1F8F_0%,#E6007E_60%,#A3005E_100%)] p-7 text-white sm:grid-cols-2 lg:col-span-2">
            <div className="flex flex-col justify-between">
              <div>
                <Kicker ink>Piattaforma UGC</Kicker>
                <Two text="Video UGC *per i tuoi canali.*" hi="text-acid" className="mt-4 text-3xl sm:text-4xl" />
              </div>
              <div>
                <p className="mt-6 max-w-xs text-sm text-white/85">Recensioni, unboxing e tutorial girati da UGC creator italiani: li pubblichi tu su social, sito e inserzioni.</p>
                <span className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-ink">Piattaforma UGC <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </div>
            </div>
            <div className="relative mt-6 flex items-end justify-center gap-3 sm:mt-0">
              <img src={reel(3)} alt={`Reel realizzato per: ${REELS[3].label}`} loading="lazy" className="h-60 w-[42%] rounded-2xl object-cover shadow-float" />
              <img src={reel(6)} alt={`Reel realizzato per: ${REELS[6].label}`} loading="lazy" className="h-48 w-[36%] rounded-2xl object-cover shadow-float" />
              <span className="absolute left-2 top-2 rounded-2xl bg-white px-3 py-2 text-[11px] font-semibold text-ink shadow-float">Diritti d’uso nei termini</span>
            </div>
          </a>
          <a href="#/funzionalita/gestione-campagne/" className={`${tile} flex flex-col justify-between p-7`}>
            <div className="flex flex-col items-start gap-2">
              {['Idea', 'Brief', 'Contenuti'].map((w, i) => <span key={w} className={`rounded-xl px-4 py-2 font-heading text-lg font-semibold ${['bg-brand text-white', 'bg-ink text-white', 'bg-acid text-ink'][i]}`} style={{ marginLeft: i * 22 }}>{w}</span>)}
            </div>
            <div className="mt-8"><div className="flex items-center gap-2"><Kicker>Campagne con AI</Kicker><Soon /></div><Two text="Dall’obiettivo *al brief.*" className="mt-3 text-2xl" /></div>
          </a>
          <a href="#/funzionalita/calendario-campagne/" className={`${tile} flex flex-col justify-between p-7`}>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 21 }).map((_, i) => <span key={i} className={`aspect-square rounded-md ${[2, 5, 9, 12, 16, 19].includes(i) ? 'bg-brand' : [7, 14].includes(i) ? 'bg-acid' : 'bg-paper'}`} />)}
            </div>
            <div className="mt-8"><div className="flex items-center gap-2"><Kicker>Piano editoriale</Kicker><Soon /></div><Two text="Pianifichi il mese. *Non salti un post.*" className="mt-3 text-2xl" /></div>
          </a>
          <a href="#/piattaforma-influencer/" className={`${tile} group grid grid-cols-1 gap-6 p-7 sm:grid-cols-2 lg:col-span-2`}>
            <div className="flex flex-col justify-between">
              <div><Kicker>Piattaforma influencer</Kicker><Two text="Creator che il tuo pubblico *segue già.*" className="mt-4 text-3xl sm:text-4xl" /></div>
              <div>
                <p className="mt-6 max-w-xs text-sm text-mute">Cerchi influencer italiani per categoria, città e fascia di follower; li inviti o pubblichi un annuncio.</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand-ink">Piattaforma influencer <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5 self-center">
              {PEOPLE.slice(0, 6).map((p) => (
                <div key={p.h} className="overflow-hidden rounded-2xl bg-paper">
                  <img src={p.photo} alt={`${p.n}, creator ${p.cat.toLowerCase()} a ${p.city}`} loading="lazy" className="aspect-square w-full object-cover" />
                  <p className="truncate px-2 pt-1.5 text-[10px] font-semibold">{p.n}</p>
                  <p className="flex items-center gap-0.5 truncate px-2 pb-2 text-[9px] text-mute"><MapPin className="h-2.5 w-2.5" />{p.city} · {p.f}</p>
                </div>
              ))}
            </div>
          </a>
          <a href="#/funzionalita/link-tracciati/" className={`${tile} flex flex-col justify-between p-7`}>
            <div className="rounded-2xl bg-paper p-4">
              <p className="flex items-center gap-2 text-[11px] text-mute"><Link2 className="h-3.5 w-3.5" /> influencee.it/r/menu-autunno</p>
              <div className="mt-3 flex h-16 items-end gap-1.5">{[30, 45, 38, 60, 52, 78, 70, 92].map((h, i) => <span key={i} className={`flex-1 rounded-t ${i > 5 ? 'bg-brand' : 'bg-line'}`} style={{ height: `${h}%` }} />)}</div>
            </div>
            <div className="mt-8"><Kicker>Link tracciati</Kicker><Two text="Sai quanti click *porta ogni contenuto.*" className="mt-3 text-2xl" /></div>
          </a>
          <div className="flex flex-col justify-between rounded-[28px] bg-ink p-7 text-white lg:col-span-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-acid text-ink"><Plug className="h-5 w-5" /></span>
              {['Cerca creator a Bologna', 'Apri una campagna', 'Leggi i risultati'].map((t) => <span key={t} className="rounded-full bg-white/10 px-3.5 py-2 text-[12px] font-semibold">{t}</span>)}
            </div>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
              <div><Kicker ink>Collegamento MCP</Kicker><Two text="Influencee dentro *il tuo assistente AI.*" hi="text-acid" className="mt-3 text-2xl sm:text-3xl" /></div>
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold">Novità</span>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ─── TRE MODI DI LAVORARE ──────────────────────────────────────────── */
function Modes() {
  const items = [
    { n: '01', ic: Users, t: 'Fai da te', x: 'Entri in piattaforma, cerchi i creator, apri il progetto e segui tutto tu. Gratis per iniziare.', href: APP.brand, cta: 'Prova gratis' },
    { n: '02', ic: Video, t: 'Content factory', x: 'Ci dici quanti contenuti ti servono ogni mese: li producono i creator, tu approvi.', href: '#/contenuti-ugc/', cta: 'Contenuti UGC' },
    { n: '03', ic: Megaphone, t: 'Gestita dal team', x: 'Eventi, aperture, lanci: il team di Influencee sceglie i creator e segue la campagna come un’agenzia.', href: '#/agenzia-influencer/', cta: 'Agenzia di influencer marketing' },
  ];
  return (
    <Section tone="paper">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><Kicker>Come lavori con noi</Kicker><h2 className="mt-4 font-heading text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">Tre modi. <span className="text-brand">Scegli il tuo.</span></h2></div>
          <p className="max-w-xs text-sm text-mute">Puoi cambiare quando vuoi: gli stessi creator, lo stesso progetto.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {items.map((it, i) => (
            <motion.a key={it.n} href={it.href} {...reveal(i)} className={`${tile} group flex min-h-[260px] flex-col justify-between p-7`}>
              <span className={`flex h-11 w-11 items-center justify-center rounded-full ${['bg-brand text-white', 'bg-acid text-ink', 'bg-ink text-white'][i]}`}><it.ic className="h-5 w-5" /></span>
              <div>
                <p className="font-heading text-2xl font-semibold tracking-tight"><span className="text-brand">{it.n}</span> {it.t}</p>
                <p className="mt-3 text-sm leading-relaxed text-mute">{it.x}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-ink">{it.cta} <ArrowUpRight className="h-4 w-4" /></span>
              </div>
            </motion.a>
          ))}
        </div>
        <RowFaq items={[
          { q: 'Meglio un’agenzia o una piattaforma di influencer marketing?', a: 'La piattaforma conviene se hai tempo per scegliere i creator e seguire i contenuti. L’agenzia conviene per eventi, aperture e lanci con tempi stretti. Influencee offre entrambe: fai da te oppure campagna gestita dal team.' },
          { q: 'Che differenza c’è tra piattaforma UGC e piattaforma influencer?', a: 'Nella piattaforma UGC i creator girano video che pubblichi tu sui tuoi canali. Nella piattaforma influencer i creator pubblicano sui loro profili e ti portano il loro pubblico. Su Influencee le usi insieme, nello stesso progetto.' },
        ]} />
      </Container>
    </Section>
  );
}

/* ─── REEL: telefono al centro ──────────────────────────────────────── */
function Work() {
  return (
    <Section tone="white">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><Kicker>I contenuti</Kicker><h2 className="mt-4 font-heading text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">Reel veri. <span className="text-brand">Fatti per brand veri.</span></h2></div>
          <p className="max-w-xs text-sm text-mute">Contenuti realizzati per attività italiane: ristoranti, palestre, farmacie, centri estetici.</p>
        </div>
        <div className="mt-12 flex items-center justify-center gap-4">
          {[4, 1, 0, 3, 10].map((ri, i) => (
            <div key={ri} className={`relative shrink-0 overflow-hidden ${i === 2 ? 'w-[230px] rounded-[38px] border-[6px] border-ink' : `w-[190px] rounded-3xl ${i === 0 || i === 4 ? 'hidden lg:block lg:opacity-60' : 'hidden sm:block'}`}`}>
              <img src={reel(ri)} alt={`Reel realizzato per: ${REELS[ri % REELS.length].label}`} loading="lazy" className={`w-full object-cover ${i === 2 ? 'aspect-[9/16]' : 'aspect-[9/14]'}`} />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10"><p className="text-[11px] font-semibold text-white">{REELS[ri % REELS.length].label}</p><p className="text-[10px] text-white/70">{REELS[ri % REELS.length].sector}</p></div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}

/* ─── PRIMA / DOPO: come cambia il lavoro (niente numeri inventati) ─── */
function BeforeAfter() {
  const col = (after: boolean, rows: string[]) => (
    <div className={`rounded-[28px] p-7 ${after ? 'bg-white ring-2 ring-brand' : 'bg-white ring-1 ring-line'}`}>
      <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${after ? 'bg-brand text-white' : 'bg-paper text-mute'}`}>{after ? 'Con Influencee' : 'Senza'}</span>
      <ul className="mt-6 space-y-3.5">
        {rows.map((r) => (
          <li key={r} className="flex items-start gap-3 text-[15px]"><span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${after ? 'bg-acid text-ink' : 'bg-paper text-mute'}`}>{after ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}</span><span className={after ? '' : 'text-mute'}>{r}</span></li>
        ))}
      </ul>
      {after && <div className="mt-7"><CampaignMini /></div>}
    </div>
  );
  return (
    <Section tone="white">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><Kicker>Perché Influencee</Kicker><h2 className="mt-4 font-heading text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">Stesso brand. <span className="text-brand">Un altro modo di lavorare.</span></h2></div>
        </div>
        <div className="mt-10 grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          {col(false, ['Creator cercati a mano su Instagram e TikTok', 'Accordi presi in chat, senza niente di scritto', 'Contenuti e correzioni sparsi tra email e messaggi', 'Bonifici uno per uno, a fiducia', 'Nessun dato su cosa ha portato ogni contenuto'])}
          {col(true, ['Creator italiani filtrati per tipo, città e fascia', 'Termini accettati da entrambi e contratto generato', 'Consegne e approvazioni dentro il progetto', 'Pagamento in piattaforma, sbloccato quando approvi', 'Link tracciati e codici sconto per ogni contenuto'])}
        </div>
      </Container>
    </Section>
  );
}
const CampaignMini = () => (
  <div className="grid grid-cols-4 gap-2">
    {[0, 3, 6, 10].map((ri) => <img key={ri} src={reel(ri)} alt="" loading="lazy" className="aspect-[9/13] w-full rounded-xl object-cover" />)}
  </div>
);

/* ─── CREATOR E TEAM ────────────────────────────────────────────────── */
function Creators() {
  const crew = TEAM.filter((p) => p.photo).slice(0, 8);
  return (
    <Section tone="paper">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><Kicker>Per i creator</Kicker><h2 className="mt-4 font-heading text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">Sei un creator? <span className="text-brand">Ne facciamo un lavoro.</span></h2></div>
          <p className="max-w-xs text-sm text-mute">Non solo proposte dai brand: ti seguiamo nel costruire la tua attività.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.25fr_0.9fr]">
          <div className="relative min-h-[380px] overflow-hidden rounded-[28px]">
            <img src={reel(8)} alt={`Reel realizzato per: ${REELS[8 % REELS.length].label}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <p className="absolute inset-x-6 bottom-6 font-heading text-xl font-semibold text-white">Iscrizione gratuita, profilo che i brand trovano.</p>
          </div>
          <div className={`${tile} p-7`}>
            <ul className="divide-y divide-line">
              {[
                [BadgeCheck, 'Media kit', 'Con i numeri aggiornati, in PDF o con un link'],
                [CalendarDays, 'Piano editoriale', 'Costruito insieme, con i nostri strumenti'],
                [GraduationCap, 'Academy e consulenza', 'Corsi gratuiti e consulenze su profilo, prezzi e contratti'],
                [Sparkles, 'Programma Ambassador', 'Cinque creator al mese, anche con pochi follower'],
              ].map(([Ic, t, x]) => (
                <li key={t as string} className="flex items-center gap-4 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-ink">{React.createElement(Ic as React.ElementType, { className: 'h-4 w-4' })}</span>
                  <p className="text-sm text-mute"><span className="block font-heading text-base font-semibold text-ink">{t as string}</span>{x as string}</p>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-5"><Button href={APP.creator}>Iscriviti gratis</Button><More href="#/diventa-creator/">Influencee per i creator</More></div>
          </div>
          <a href="#/team/" className="flex flex-col justify-between rounded-[28px] bg-brand p-7 text-white">
            <div className="flex flex-wrap gap-2">{crew.map((p) => <img key={p.name} src={asset(p.photo!)} alt={p.name} loading="lazy" className="h-14 w-14 rounded-full object-cover ring-2 ring-white" />)}</div>
            <div className="mt-8"><Two text="Dietro ogni progetto *c’è una persona.*" hi="text-acid" className="text-2xl" /><span className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-ink">Conosci il team <ArrowRight className="h-4 w-4" /></span></div>
          </a>
        </div>
      </Container>
    </Section>
  );
}

/* ─── PROGETTO (schermate) ──────────────────────────────────────────── */
function Project() {
  return (
    <Section tone="white">
      <Container>
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <Kicker>Il progetto</Kicker>
            <h2 className="mt-4 font-heading text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">Una sola campagna. <span className="text-brand">Ogni tipo di contenuto.</span></h2>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-mute">Reel degli influencer e video UGC stanno nello stesso progetto: brief, creator, termini, consegne e approvazioni, senza email sparse.</p>
            <div className="mt-8 flex flex-wrap items-center gap-5"><Button href={APP.brand}>Crea il tuo progetto</Button><More href="#/funzionalita/gestione-campagne/">Gestione campagne</More></div>
          </div>
          <CampaignStack />
        </div>
      </Container>
    </Section>
  );
}

/* ─── Righe riprese dal modello SocialFold: titolo centrato, pannelli ── */
const Center = ({ tag, title, hi, lead }: { tag: string; title: string; hi: string; lead: string }) => (
  <div className="mx-auto max-w-2xl text-center">
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold ring-1 ring-line"><span className="h-2 w-2 rounded-full bg-brand" />{tag}</span>
    <h2 className="mt-5 font-heading text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">{title} <span className="text-brand">{hi}</span></h2>
    <p className="mt-4 text-[17px] leading-relaxed text-mute">{lead}</p>
  </div>
);

/* Campagne: scheda orizzontale, reel a sinistra e dati a destra */
function Cases() {
  const items = [
    { ri: 0, plat: 'Reel · contenuto del creator', chips: ['1 creator', 'Attività locale'], x: 'Un creator racconta il locale e il piatto: il ristorante ripubblica il reel sui suoi canali.' },
    { ri: 1, plat: 'Reel · contenuto del creator', chips: ['1 creator', 'Attività locale'], x: 'Una lezione ripresa dal vivo: la palestra mostra il corso con la voce di chi lo prova.' },
    { ri: 3, plat: 'Video UGC · per i canali del brand', chips: ['1 creator', 'Attività locale'], x: 'Il trattamento spiegato in prima persona: un video che il centro usa su social e inserzioni.' },
  ];
  return (
    <Section tone="white">
      <Container>
        <Center tag="Campagne" title="Contenuti veri," hi="per attività vere." lead="Alcuni contenuti realizzati dai creator di Influencee per attività italiane." />
        <div className="mx-auto mt-12 max-w-4xl space-y-5">
          {items.map((it, i) => {
            const r = REELS[it.ri % REELS.length];
            return (
              <motion.div key={it.ri} {...reveal(i)} className="grid grid-cols-1 gap-6 rounded-[28px] bg-paper p-3 ring-1 ring-line sm:grid-cols-[0.85fr_1fr]">
                <div className="relative h-56 overflow-hidden rounded-[20px] sm:h-60">
                  <img src={reel(it.ri)} alt={`Reel realizzato per: ${r.label}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wide">{it.plat}</span>
                  <span className="absolute right-3 top-3 rounded-2xl bg-acid px-3 py-2 text-[11px] font-semibold text-ink">{it.chips[0]}</span>
                </div>
                <div className="flex flex-col justify-center p-3 sm:pr-8">
                  <span className="w-fit rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-line">{r.sector}</span>
                  <h3 className="mt-3 font-heading text-3xl font-semibold tracking-tight">{r.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{it.x}</p>
                  <div className="mt-5 border-t border-line pt-4"><More href="#/contenuti-ugc/">Vedi i contenuti</More></div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}

/* Rete di creator: schede a ventaglio con foto, categoria e città */
function Network() {
  const fan = [5, 1, 0, 4, 2];
  const rot = ['-rotate-[10deg] translate-y-8', '-rotate-[5deg] translate-y-2', '', 'rotate-[5deg] translate-y-2', 'rotate-[10deg] translate-y-8'];
  return (
    <Section tone="paper">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_60%,rgba(255,31,143,0.10),transparent_50%),radial-gradient(ellipse_at_80%_40%,rgba(204,255,0,0.16),transparent_50%)]" />
      <Container className="relative">
        <Center tag="La rete dei creator" title="Trova i creator giusti" hi="per il tuo brand." lead={`${OLTRE.charAt(0).toUpperCase()}${OLTRE.slice(1)} creator italiani, cercabili per categoria, città e fascia di follower.`} />
        <div className="mt-14 flex items-start justify-center gap-3 sm:gap-5">
          {fan.map((pi, i) => {
            const p = PEOPLE[pi];
            return (
              <div key={p.h} className={`w-[150px] shrink-0 rounded-3xl bg-white p-2.5 shadow-float sm:w-[180px] ${rot[i]} ${i === 0 || i === 4 ? 'hidden md:block' : ''} ${i === 1 || i === 3 ? 'hidden sm:block' : ''}`}>
                <img src={p.photo} alt={`${p.n}, creator ${p.cat.toLowerCase()} a ${p.city}`} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover" />
                <p className="mt-2.5 px-1 font-heading text-[15px] font-semibold">{p.cat}</p>
                <p className="flex items-center gap-1 px-1 pb-1 text-[11px] text-mute"><MapPin className="h-3 w-3" />{p.city} · {p.f} follower</p>
              </div>
            );
          })}
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-center gap-5"><Button href="#/funzionalita/database-influencer/">Cerca tra i creator</Button><More href="#/influencer-italiani/">Influencer italiani per regione e città</More></div>
      </Container>
    </Section>
  );
}

/* Quattro passi, ognuno con una piccola schermata */
function Steps() {
  const mock = 'rounded-2xl bg-white p-3.5 shadow-[0_14px_30px_-18px_rgba(29,29,31,0.35)] ring-1 ring-line';
  const steps = [
    { t: 'Apri il progetto', x: 'Obiettivo, contenuti che ti servono e come li paghi.', bg: 'bg-brand-soft', m: (
      <div className={mock}><p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-mute">Brief della campagna</p>{['Obiettivo · lancio menu', 'Dove · Bologna', 'Contenuti · 3 reel, 2 video UGC'].map((l) => <p key={l} className="mt-2 flex items-center gap-1.5 rounded-lg bg-paper px-2 py-1.5 text-[11px]"><Check className="h-3 w-3 text-brand" />{l}</p>)}</div>) },
    { t: 'Scegli i creator', x: 'Li inviti dalla ricerca o ricevi candidature al tuo annuncio.', bg: 'bg-acid/40', m: (
      <div className={mock}><p className="flex justify-between text-[9px] font-semibold uppercase tracking-[0.14em] text-mute"><span>Lista creator</span><span>3 scelti</span></p><div className="mt-3 flex -space-x-2">{[0, 4, 1].map((i) => <Face key={i} i={i} className="h-11 w-11" />)}</div><p className="mt-3 w-fit rounded-full bg-acid px-2.5 py-1 text-[10px] font-semibold">Termini accettati</p></div>) },
    { t: 'Approvi i contenuti', x: 'Consegne e richieste di modifica dentro il progetto.', bg: 'bg-paper', m: (
      <div className={mock}><p className="flex justify-between text-[9px] font-semibold uppercase tracking-[0.14em] text-mute"><span>Reel 01</span><span className="text-brand">In revisione</span></p><img src={reel(6)} alt="" loading="lazy" className="mt-2 h-24 w-full rounded-xl object-cover" /><p className="mt-2 text-[10px] font-semibold text-brand-ink">Pronto da approvare</p></div>) },
    { t: 'Leggi i risultati', x: 'Click e codici sconto per ogni contenuto, poi paghi in piattaforma.', bg: 'bg-ink text-white', m: (
      <div className={mock}><p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-mute">Click dai link tracciati</p><div className="mt-3 flex h-20 items-end gap-1.5">{[35, 48, 42, 64, 58, 90, 76].map((h, i) => <span key={i} className={`flex-1 rounded-t ${i === 5 ? 'bg-brand' : 'bg-brand-soft'}`} style={{ height: `${h}%` }} />)}</div></div>) },
  ];
  return (
    <Section tone="white">
      <Container>
        <Center tag="Come funziona" title="Dalla prima idea" hi="al giorno del lancio." lead="Reel degli influencer e video UGC nello stesso progetto: brief, creator, consegne e pagamento, senza email sparse." />
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((st, i) => (
            <motion.div key={st.t} {...reveal(i)} className={`flex flex-col rounded-[28px] p-4 ${st.bg}`}>
              <span className="mx-auto -mt-7 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-ink ring-1 ring-line">Passo 0{i + 1}</span>
              <div className="mt-3 text-ink">{st.m}</div>
              <h3 className="mt-5 px-1 font-heading text-lg font-semibold">{st.t}</h3>
              <p className={`mt-1.5 px-1 pb-2 text-sm leading-relaxed ${i === 3 ? 'text-white/70' : 'text-mute'}`}>{st.x}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-5"><Button href={APP.brand}>Crea il tuo progetto</Button><More href="#/funzionalita/gestione-campagne/">Gestione campagne</More></div>
      </Container>
    </Section>
  );
}

/* Per i creator: tre schede in stile post */
function CreatorPosts() {
  const posts = [
    { pi: 4, ri: 8, tag: 'Media kit', t: 'Il tuo media kit, con i numeri aggiornati', x: 'In PDF o con un link, pronto da mandare ai brand.', href: '#/funzionalita/media-kit/' },
    { pi: 1, ri: 10, tag: 'Piano editoriale', t: 'Un piano editoriale costruito insieme', x: 'Con i nostri strumenti e una consulenza sul tuo profilo.', href: '#/diventa-creator/' },
    { pi: 6, ri: 5, tag: 'Academy', t: 'Corsi gratuiti e consulenze', x: 'Prezzi, contratti e come impostare la tua attività.', href: '#/academy/' },
  ];
  return (
    <Section tone="paper">
      <Container>
        <Center tag="Per i creator" title="Sei un creator?" hi="Ne facciamo un lavoro." lead="Non solo proposte dai brand: ti seguiamo nel costruire la tua attività." />
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {posts.map((po, i) => (
            <motion.a key={po.tag} href={po.href} {...reveal(i)} className={`${tile} group block p-3`}>
              <div className="flex items-center gap-2.5 px-1 pb-3"><Face i={po.pi} className="h-9 w-9" /><p className="text-[12px] font-semibold">{PEOPLE[po.pi].h}<span className="block text-[11px] font-normal text-mute">{PEOPLE[po.pi].cat} · {PEOPLE[po.pi].city}</span></p></div>
              <div className="relative h-52 overflow-hidden rounded-2xl">
                <img src={reel(po.ri)} alt={`Reel realizzato per: ${REELS[po.ri % REELS.length].label}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[11px] font-semibold">{po.tag}</span>
              </div>
              <h3 className="mt-4 px-1 font-heading text-lg font-semibold leading-snug">{po.t}</h3>
              <p className="mt-1.5 px-1 pb-2 text-sm text-mute">{po.x}</p>
            </motion.a>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-5"><Button href={APP.creator}>Iscriviti gratis</Button><More href="#/diventa-creator/">Influencee per i creator</More></div>
      </Container>
    </Section>
  );
}

/* Guide: tre articoli del blog */
function Guides() {
  const arts = [
    { t: 'Come calcolare il costo degli influencer', x: 'Da cosa dipende il prezzo e come farsi un’idea prima di chiedere un preventivo.', href: '#/come-calcolare-il-costo-degli-influencer/', ri: 2 },
    { t: 'Come funziona il pagamento degli influencer', x: 'Compenso fisso, cambio merce, percentuale: quando conviene ciascuno.', href: '#/come-funziona-il-pagamento-degli-influencer/', ri: 7 },
    { t: 'Come impostare una collaborazione con gli influencer', x: 'Brief, accordi scritti, consegne e diritti d’uso, passo per passo.', href: '#/come-impostare-una-collaborazione-con-gli-influencer/', ri: 9 },
  ];
  return (
    <Section tone="white">
      <Container>
        <Center tag="Guide" title="Idee per lavorare meglio" hi="con i creator." lead="Dal blog di Influencee: guide pratiche per brand e agenzie." />
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {arts.map((a, i) => (
            <motion.a key={a.href} href={a.href} {...reveal(i)} className={`${tile} group block p-3`}>
              <div className="h-44 overflow-hidden rounded-2xl"><img src={reel(a.ri)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
              <h3 className="mt-4 px-1 font-heading text-lg font-semibold leading-snug">{a.t}</h3>
              <p className="mt-1.5 px-1 text-sm text-mute">{a.x}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 px-1 pb-2 text-[14px] font-semibold text-brand-ink">Leggi la guida <ArrowUpRight className="h-4 w-4" /></span>
            </motion.a>
          ))}
        </div>
        <div className="mt-8 text-center"><More href="#/blog/">Tutte le guide del blog</More></div>
      </Container>
    </Section>
  );
}

export function HomeSuite() {
  return (
    <>
      <HeroCenter
        eyebrow="Creator italiani per i contenuti del tuo brand"
        title={'La prima content factory\n*con piattaforma UGC e piattaforma influencer*'}
        lead="Costruisci un progetto e scegli influencer e UGC creator italiani: li trovi per città, ti rispondono e gestisci contenuti, contratto e pagamento in un unico posto."
        actions={<><Button href={APP.brand}>Prova gratis 3 giorni</Button><Button href={APP.creator} variant="secondary">Sono un creator</Button></>}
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
      <About />
      <Suite />
      <Work />
      <Cases />
      <Modes />
      <Project />
      <Steps />
      <Network />
      <Listings />
      <BeforeAfter />
      <Plans compact />
      <Creators />
      <CreatorPosts />
      <FaqSeo items={[{ q: 'Cos’è Influencee?', a: 'Influencee è una content factory italiana con piattaforma UGC e piattaforma influencer: aziende e agenzie scelgono creator italiani per città e categoria, aprono un progetto e gestiscono contenuti, contratto e pagamento in un posto solo. I creator si iscrivono gratis.' }, FAQ.brand[0], FAQ.creator[0], FAQ.creator[1]]} />
      <Guides />
      <CategoryGrid />
      <RegionGrid />
      <ToolLead tool="demo_home" context="Home" eyebrow="Demo" title={'Ti mostriamo la piattaforma\n*con il tuo settore*'} lead="Lasciaci i contatti: in una call ti mostriamo creator del tuo settore e come si gestisce un progetto." bullets={['Creator del tuo settore e della tua zona', 'Progetto, contratto e pagamento', 'Nessun impegno']} cta="Richiedi la demo" />
      <CtaDual />
    </>
  );
}
