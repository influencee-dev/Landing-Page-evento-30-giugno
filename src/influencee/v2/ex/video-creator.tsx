import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, Clock, Play } from 'lucide-react';
import { Button, Container, GAP, Section, SectionHeader, TYPE, reveal } from '../../ds';
import { track } from '../analytics';
import { APP, type QA } from '../data';
import { AnswerBox, CtaBandV2, FaqSeo, HeroPlatform, Related, Steps } from '../rows';
import type { ExPage } from './types';
import { VIDEO_ACADEMY, VIDEO_PRONTI, type VideoAcademy } from './video-creator-dati';

/* /academy-influencer-marketing/video-creator/ — pagina nuova (gennaio 2027): i 7 video «Academy creator».
   I video stanno su YouTube e si caricano solo al clic (youtube-nocookie.com): prima del clic nessuna chiamata a YouTube.
   Sotto ogni video c'è la trascrizione completa, utile a chi non può ascoltare e a Google.
   Tracciamento: il clic su «Guarda» manda `video_start` (video_title, video_index, video_provider, video_url);
   gli altri clic li misura già l'ascoltatore unico di analytics.ts. Piano: ../ANALYTICS-PIANO.md. */

const ytUrl = (v: VideoAcademy) => `https://www.youtube.com/watch?v=${v.youtube}`;

function Player({ v }: { v: VideoAcademy }) {
  const [on, setOn] = useState(false);
  const pronto = /^[\w-]{11}$/.test(v.youtube);
  if (on && pronto)
    return (
      <div className="aspect-video overflow-hidden rounded-3xl bg-ink">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1&rel=0&hl=it&cc_lang_pref=it`}
          title={`Video ${v.n} di 7: ${v.titolo}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  return (
    <button
      type="button"
      disabled={!pronto}
      onClick={() => {
        track('video_start', { video_title: v.titolo, video_index: v.n, video_provider: 'youtube', video_url: ytUrl(v) });
        setOn(true);
      }}
      aria-label={pronto ? `Guarda il video ${v.n}: ${v.titolo} (${v.durata})` : `Video ${v.n}: ${v.titolo}, in arrivo`}
      className="group relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-3xl bg-ink p-6 text-left text-white disabled:cursor-default sm:p-8"
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_90%_10%,rgba(255,31,143,0.35),transparent_55%),radial-gradient(ellipse_at_10%_100%,rgba(200,255,26,0.18),transparent_55%)]" />
      <span className="relative flex items-center justify-between gap-3">
        <span className={`${TYPE.label} text-acid`}>Video {v.n} di 7</span>
        <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
          <Clock className="h-3.5 w-3.5" />
          {v.durata}
        </span>
      </span>
      <span className="relative flex items-end justify-between gap-4">
        <span className="font-heading text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{v.titolo}</span>
        {pronto ? (
          <span className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-acid text-ink transition group-hover:scale-110">
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </span>
        ) : (
          <span className="flex-none rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">In arrivo</span>
        )}
      </span>
    </button>
  );
}

function VideoCard({ v, i }: { v: VideoAcademy; i: number }) {
  return (
    <motion.article {...reveal(i % 2)} id={`video-${v.n}`} className={`flex flex-col rounded-[2rem] bg-white p-3 ring-1 ring-line ${i === 0 ? 'lg:col-span-2' : ''}`}>
      <Player v={v} />
      <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
        <h3 className="font-heading text-xl font-semibold tracking-tight">{v.titolo}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-mute">{v.riassunto}</p>
        <details className="group mt-4 rounded-2xl bg-paper px-4 py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
            Leggi la trascrizione
            <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-ink/75">{v.trascrizione}</p>
        </details>
      </div>
    </motion.article>
  );
}

function Playlist({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-[2rem] bg-white p-5 text-ink shadow-2xl ${className}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">Academy creator</p>
      <p className="font-heading text-lg font-semibold tracking-tight">7 video · circa 8 minuti</p>
      <ol className="mt-4 grid gap-2">
        {VIDEO_ACADEMY.map((v, i) => (
          <li key={v.n} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${i === 0 ? 'bg-acid' : 'bg-paper'}`}>
            <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-sm font-semibold ${i === 0 ? 'bg-ink text-white' : 'bg-white'}`}>{v.n}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">{v.titolo}</span>
            <span className="text-xs text-mute">{v.durata}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const FAQ_VIDEO: QA[] = [
  { q: 'I video dell’Academy sono gratuiti?', a: 'Sì. Si guardano gratis e senza registrazione, qui o sul canale YouTube di Influencee.' },
  { q: 'Servono tanti follower per iscriversi a Influencee?', a: 'No. Ti iscrivi gratis se hai almeno 18 anni, come UGC creator, influencer o blogger, anche più di uno. I brand cercano per categoria, città e fascia di follower.' },
  { q: 'Cosa sono i video UGC?', a: 'Sono video che giri per un brand e che il brand usa sui suoi canali o nelle inserzioni: non devi pubblicarli sul tuo profilo.' },
  { q: 'Quanto trattiene Influencee sulle collaborazioni?', a: 'Iscriversi è gratis. Quando una collaborazione ha un compenso, Influencee trattiene una percentuale: la vedi scritta nei termini della collaborazione prima di accettare.' },
  { q: 'Come vengo pagato?', a: 'Il brand paga prima che tu cominci e i soldi restano bloccati su Influencee. Ti arrivano quando il contenuto è approvato.' },
];

function VideoCreatorPage() {
  return (
    <>
      <HeroPlatform
        crumbs={[{ label: 'Risorse' }, { label: 'Academy influencer marketing', href: '#/academy-influencer-marketing/' }, { label: 'Video per creator' }]}
        eyebrow="Academy creator"
        title={'Diventa creator con Influencee:\n*7 video per iniziare*'}
        lead="Giorgia Palazzo, tra i fondatori di Influencee, ti spiega in 7 video brevi come farti trovare dai brand, preparare il media kit, candidarti alle offerte e lavorare senza sorprese. Gratis, senza registrazione."
        actions={
          <>
            <Button onClick={() => document.getElementById('video-1')?.scrollIntoView({ behavior: 'smooth' })}>Guarda il primo video</Button>
            <Button href={APP.creator} variant="secondary">
              Crea il profilo gratis
            </Button>
          </>
        }
        visual={<Playlist className="mx-auto max-w-[460px]" />}
        note="7 video · circa 8 minuti · con la trascrizione"
      />
      <AnswerBox
        q="Cosa imparo con i video dell’Academy creator?"
        a="In circa 8 minuti vedi tutto il percorso su Influencee: il profilo con i social collegati, il media kit con la data, le offerte di lavoro e le richieste UGC, la collaborazione dai termini al pagamento e i link tracciati per dimostrare i risultati."
        points={['Profilo e social collegati', 'Media kit aggiornato', 'Offerte e video UGC', 'Pagamento protetto']}
      />
      <Section tone="paper" pad="none" className="py-20 sm:py-28">
        <Container>
          <SectionHeader eyebrow="I 7 video" title={'Guardali in ordine\n*uno alla volta*'} lead="Ogni video dura circa un minuto. Il video parte solo quando premi play." />
          <div className={`${GAP.header} grid grid-cols-1 ${GAP.grid} lg:grid-cols-2`} data-track-zone="video_academy">
            {VIDEO_ACADEMY.map((v, i) => (
              <VideoCard key={v.n} v={v} i={i} />
            ))}
          </div>
        </Container>
      </Section>
      <Steps
        title={'Dopo i video\n*passa alla pratica*'}
        lead="Quattro passi per arrivare alla prima collaborazione."
        steps={[
          { t: 'Crea il profilo', x: 'Email e link: niente password. Scegli se sei UGC, influencer o blogger.' },
          { t: 'Collega i social', x: 'Numeri, foto e bio arrivano da soli e compare la spunta rosa.' },
          { t: 'Genera il media kit', x: 'Con i numeri di adesso e la data in copertina.' },
          { t: 'Candidati', x: 'Alle offerte della tua categoria e della tua città.' },
        ]}
        action={<Button href={APP.creator}>Crea il profilo gratis</Button>}
      />
      <FaqSeo tone="paper" items={FAQ_VIDEO} />
      <Related
        links={[
          { label: 'Academy', text: 'Guide e tool gratuiti', href: '#/academy-influencer-marketing/' },
          { label: 'Diventa creator', text: 'Iscrizione gratuita', href: '#/diventa-creator/' },
          { label: 'Offerte di lavoro', text: 'Le collaborazioni aperte', href: '#/offerte-lavoro-influencer/' },
          { label: 'Tool gratuiti', text: 'Engagement e costo di un post', href: '#/social-media-tool/' },
        ]}
      />
      <CtaBandV2 tone="soft" title={'Hai visto come funziona:\n*ora tocca a te*'} lead="Crea il profilo gratis e candidati alle offerte dei brand." primary={{ label: 'Crea il profilo gratis', href: APP.creator }} secondary={{ label: 'Vai alle offerte', href: '#/offerte-lavoro-influencer/' }} />
    </>
  );
}

export const PAGE: ExPage = {
  path: '/academy-influencer-marketing/video-creator/',
  ready: VIDEO_PRONTI,
  titles: ['Diventa creator: 7 video gratuiti dell’Academy Influencee', 'Academy creator: 7 video gratuiti per iniziare', 'Video per creator: Academy Influencee'],
  meta: {
    label: 'Video per creator',
    type: 'page',
    kw: 'video corso creator gratuito',
    description: 'Sette video brevi e gratuiti per diventare creator: profilo, media kit, offerte di lavoro e UGC, collaborazioni e pagamento. Con trascrizione.',
    crumbs: [{ label: 'Risorse' }, { label: 'Academy influencer marketing', href: '#/academy-influencer-marketing/' }, { label: 'Video per creator' }],
    faq: FAQ_VIDEO,
    videos: VIDEO_ACADEMY.filter((v) => v.youtube && v.caricato).map((v) => ({ name: v.titoloYoutube, description: v.riassunto, youtube: v.youtube, uploadDate: v.caricato, duration: v.durataIso, transcript: v.trascrizione })),
  },
  el: () => <VideoCreatorPage />,
};
