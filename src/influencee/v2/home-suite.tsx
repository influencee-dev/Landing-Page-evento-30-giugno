import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, Check, GraduationCap, Link2, MapPin, Megaphone, Plug, Sparkles, Users, Video, X } from 'lucide-react';
import { Button, Container, Eyebrow, GAP, Heading, Lead, Section, SectionHeader, TYPE, entrance, reveal } from '../ds';
import { REELS } from '../site/data';
import { APP, FAQ, WHATSAPP } from './data';
import { asset } from './env';
import { AnswerBox, CategoryGrid, CtaDual, FaqSeo, Plans, RegionGrid, WaIcon } from './rows';
import { ToolLead } from './tools';
import { TEAM } from './team';
import { CampaignStack, Face, Listings, More, OLTRE, PEOPLE, RowFaq, reel } from './home-nuova';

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

/* ─── HERO: nero, evidenziazione verde acido, telefono con un reel vero ─ */
function Hero() {
  return (
    <Section tone="ink" pad="none" className="pt-12 sm:pt-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_10%,rgba(255,31,143,0.32),transparent_55%)]" />
      <Container className="relative grid grid-cols-1 items-center gap-10 pb-16 lg:grid-cols-[1.15fr_1fr] lg:pb-20">
        <motion.div {...reveal()}>
          <Eyebrow>Creator italiani per i contenuti del tuo brand</Eyebrow>
          <Heading as="h1" size="display" text={'La prima content factory\n*con piattaforma UGC e piattaforma influencer*'} className="mt-6 lg:!text-[4.1rem]" />
          <Lead className="mt-6 max-w-xl">Contenuti, creator e campagne in un posto solo: scegli UGC creator e influencer italiani per città, apri un progetto e gestisci consegne, contratto e pagamento.</Lead>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={APP.brand}>Prova gratis 3 giorni</Button>
            <Button href="#/preventivo-campagne/" variant="secondary">Calcola un preventivo</Button>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {[[OLTRE.replace('oltre ', '+'), 'creator italiani'], ['20', 'regioni, per città'], ['0 %', 'commissioni per il brand']].map(([v, l]) => (
              <p key={l} className="text-sm text-white/60"><span className="block font-heading text-2xl font-semibold text-white">{v}</span>{l}</p>
            ))}
          </div>
        </motion.div>
        <motion.div initial={entrance({ opacity: 0, y: 40 })} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8 }} className="relative mx-auto w-full max-w-[460px]">
          <img src={reel(5)} alt="" className="absolute -left-2 top-16 hidden h-72 w-40 -rotate-6 rounded-3xl object-cover opacity-70 sm:block" />
          <img src={reel(3)} alt="" className="absolute -right-2 top-24 hidden h-72 w-40 rotate-6 rounded-3xl object-cover opacity-70 sm:block" />
          <div className="relative mx-auto w-[250px] rounded-[42px] border-[6px] border-white/90 bg-ink p-1.5 shadow-[0_40px_120px_-20px_rgba(255,31,143,0.55)]">
            <div className="relative overflow-hidden rounded-[32px]">
              <img src={reel(0)} alt={`Reel realizzato per: ${REELS[0].label}`} className="aspect-[9/16] w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />
              <div className="absolute inset-x-3 top-3 flex items-center gap-2">
                <Face i={4} className="h-8 w-8" />
                <p className="text-[11px] font-semibold text-white">@{PEOPLE[4].h}<span className="block text-[9px] font-normal text-white/70">Video UGC · {PEOPLE[4].city}</span></p>
              </div>
              <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 p-3 text-ink">
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-mute">Progetto · Lancio menu autunno</p>
                <p className="mt-1 font-heading text-[15px] font-semibold">Contenuto approvato</p>
                <p className="mt-0.5 flex items-center gap-1 text-[10px] text-mute"><Check className="h-3 w-3 text-brand" /> Contratto generato · pagamento in piattaforma</p>
              </div>
            </div>
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}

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

export function HomeSuite() {
  return (
    <>
      <Hero />
      <About />
      <Suite />
      <Work />
      <Modes />
      <Project />
      <Listings />
      <BeforeAfter />
      <Plans compact />
      <Creators />
      <CategoryGrid />
      <RegionGrid />
      <ToolLead tool="demo_home" context="Home" eyebrow="Demo" title={'Ti mostriamo la piattaforma\n*con il tuo settore*'} lead="Lasciaci i contatti: in una call ti mostriamo creator del tuo settore e come si gestisce un progetto." bullets={['Creator del tuo settore e della tua zona', 'Progetto, contratto e pagamento', 'Nessun impegno']} cta="Richiedi la demo" />
      <FaqSeo items={[{ q: 'Cos’è Influencee?', a: 'Influencee è una content factory italiana con piattaforma UGC e piattaforma influencer: aziende e agenzie scelgono creator italiani per città e categoria, aprono un progetto e gestiscono contenuti, contratto e pagamento in un posto solo. I creator si iscrivono gratis.' }, FAQ.brand[0], FAQ.creator[0], FAQ.creator[1]]} />
      <CtaDual />
    </>
  );
}
