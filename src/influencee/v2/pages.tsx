import React from 'react';
import { motion } from 'motion/react';
import { Button, Container, Section, SectionHeader, entrance } from '../ds';
import { HeroReels, ReelWall, WorkReelCard } from '../rows/reels';
import { REELS } from '../site/data';
import { CAT_STORY } from './catstory';
import { CITY_LOCAL, REGION_LOCAL, SECTOR, DEMONYM_FIRST, IDEE } from './local';
import { CITY_STATS, REGION_STATS, REGION_PROV, REGION_DI, ITALY_STATS, ITALY_REGIONS, dataIt, migliaia, type CityStats } from './citystats';
import { APP, CATEGORIES, SUBCATEGORIES, subcategoriesOf, cityPath, regionPath, CREATOR_TYPES, FACTS, FAQ, MARKET, REGIONS, SITE, WHATSAPP, type QA } from './data';
import { AnnunciMock, CalendarMock, CollabMock, ContractMock, DiscoveryMock, KitMock, TrustMock, LinkMock, ProfileMock, SearchMock, SignupMock } from './mocks';
import {
  AnswerBox,
  AudienceRow,
  CardGrid,
  CategoryGrid,
  CtaBandV2,
  CostChart,
  CtaDual,
  DemoForm,
  ErCalculator,
  FactsBand,
  FaqSeo,
  FeatureSplit,
  HeroCenter,
  HeroPlatform,
  ManagedRow,
  Plans,
  Prose,
  RegionGrid,
  LinkHub,
  Related,
  Steps,
  TiersRow,
  type Crumb,
  type FeatureItem,
  AudienceCtx,
  type Audience,
} from './rows';
import { TeamPage } from './team';
import { ProgettiPage } from './progetti';
import { CreatorDirectory, CreatorList } from './creators';
import { pageTypeOf } from './analytics';
import { SUB_STORY } from './substory';
import { EX_PAGES, exPage } from './ex';
import { CostCalcPanel, PreventivoBand, PreventivoPopup, PreventivoWidget, ToolLead, EmojiTool, FakeFollowerPanel, FakeSignalsGrid, FF_RULES, JobsBoard, PostJobForm, ToolsHubGrid } from './tools';

/* ════════════════════════════════════════════════════════════════════
   PAGINE v2 — ogni route restituisce contenuto + metadati SEO.
   Gli URL (path dopo #) sono quelli definitivi del sito: dove esisteva
   già una pagina indicizzata lo slug resta identico.
   ════════════════════════════════════════════════════════════════════ */

export interface Meta {
  path: string;
  title: string; // ≤ 60 caratteri
  description: string; // ≤ 155 caratteri
  kw: string; // keyword principale
  label: string; // nome breve (sipario, breadcrumb)
  crumbs?: Crumb[];
  faq?: QA[];
  type?: 'home' | 'software' | 'page' | 'pricing' | 'tool';
  modified?: string; // AAAA-MM-GG: dateModified nel JSON-LD (dati aggiornati)
}
export interface Resolved {
  meta: Meta;
  el: React.ReactNode;
}

/* ─── Blocchi funzione riusati in più pagine ────────────────────── */
const F = {
  ricerca: {
    eyebrow: 'Database influencer',
    title: 'Cerca tra i creator italiani con filtri veri',
    text: 'Dieci gruppi di filtri: categoria, città e regione, fascia di follower, tipo di creator, piattaforma, engagement, crescita, badge di fiducia. Salvi la ricerca come lista e la lista si aggiorna da sola.',
    bullets: ['Vista a riquadri, tabella o mappa', 'Liste salvate e preferiti', 'Export CSV con Premium'],
    visual: <SearchMock />,
    href: '#/funzionalita/database-influencer/',
    cta: 'Come funziona la ricerca',
  },
  scheda: {
    eyebrow: 'Scheda creator',
    title: 'Numeri con la loro fonte, non promesse',
    text: 'Per ogni piattaforma: follower, engagement rispetto alla fascia, crescita a 30 e 90 giorni, contenuti recenti e brand citati con #adv. Ogni dato dice se è dichiarato, autenticato, osservato o stimato, e quando è stato aggiornato.',
    bullets: ['Badge Verificato da account collegato', 'Prezzi indicativi dichiarati dal creator', 'Contatti solo se il creator è contattabile'],
    visual: <ProfileMock />,
  },
  campagne: {
    eyebrow: 'Campagne e collaborazioni',
    title: 'Dal brief al contratto, senza email sparse',
    text: 'Scegli l’obiettivo e come trovare i creator: ti guidiamo noi, pubblichi un annuncio o li scegli tu. Brief, termini, consegne e approvazioni stanno nella collaborazione, e il contratto si genera dai termini accettati da entrambi.',
    bullets: ['Termini in versioni: attiva solo con doppia accettazione', 'Consegne, richieste di modifica e scadenze', 'Contratto generato e valutazione finale'],
    visual: <CollabMock />,
    href: '#/funzionalita/gestione-campagne/',
    cta: 'Scopri la gestione campagne',
  },
  link: {
    eyebrow: 'Link tracciati',
    title: 'Sai quanti click porta ogni contenuto',
    text: 'Ogni contenuto ha il suo link con i parametri UTM già inseriti: click e visitatori unici, senza salvare indirizzi IP e con i bot esclusi. Puoi creare link anche per bio, newsletter, QR e volantini.',
    bullets: [`${FACTS.freeLinks} link attivi gratis, illimitati con Premium`, 'QR scaricabile', 'Pagina risultati per ogni collaborazione'],
    visual: <LinkMock />,
    href: '#/funzionalita/link-tracciati/',
    cta: 'Scopri i link tracciati',
  },
  kit: {
    eyebrow: 'Media kit',
    title: 'Il media kit che si aggiorna da solo',
    text: 'Il creator ha un media kit con i suoi numeri, i contenuti in vetrina e le collaborazioni, con la data dei dati sempre visibile. Si scarica in PDF e si condivide con un link pubblico.',
    bullets: ['Numeri presi dagli account collegati', 'Contenuti in vetrina scelti dal creator', 'Link pubblico solo con il consenso del creator'],
    visual: <KitMock />,
    href: '#/funzionalita/media-kit/',
    cta: 'Scopri il media kit',
  },
  annunci: {
    eyebrow: 'Annunci',
    title: 'Pubblica un annuncio, i creator si candidano',
    text: 'L’annuncio veloce va online subito nella bacheca pubblica: descrivi cosa cerchi, il compenso e la scadenza. I creator iscritti si candidano e tu scegli.',
    bullets: ['Compenso, cambio merce, affiliazione, ospitalità', 'Bacheca pubblica indicizzata', 'Candidature in un’unica lista'],
    visual: <AnnunciMock />,
    href: '#/pubblica-offerta-lavoro/',
    cta: 'Vedi come funzionano gli annunci',
  },
} satisfies Record<string, FeatureItem>;

const brandCtas = (
  <>
    <Button href={APP.brand}>Prova gratis 3 giorni</Button>
    <Button href="#/prezzi/" variant="secondary">
      Vedi i prezzi
    </Button>
  </>
);
const creatorCtas = (
  <>
    <Button href={APP.creator}>Iscriviti gratis</Button>
    <Button href="#/offerte-lavoro-influencer/" variant="secondary">
      Vedi gli annunci
    </Button>
  </>
);

const FACTS_BAND = [
  { v: '100%', l: 'creator italiani' },
  { v: String(FACTS.categories), l: 'categorie e 5 fasce di follower' },
  { v: `${FACTS.trialDays} gg`, l: 'di Premium in prova, senza carta' },
  { v: '0 %', l: 'di commissione per il brand' },
];

/* ─── HOME ──────────────────────────────────────────────────────── */
function Home() {
  return (
    <>
      <HeroCenter
        eyebrow="Piattaforma di influencer marketing"
        title={'La piattaforma di influencer marketing\n*per trovare creator italiani*'}
        lead="Cerca influencer e UGC creator in Italia con filtri e numeri verificabili, lancia campagne, firma l’accordo e conta i click di ogni contenuto. Tutto in un unico posto."
        actions={
          <>
            <Button href={APP.brand}>Prova gratis 3 giorni</Button>
            <Button href={APP.creator} variant="secondary">
              Sono un creator
            </Button>
          </>
        }
        note="Nessuna carta richiesta · solo creator italiani · i creator si iscrivono gratis"
        visual={<DiscoveryMock />}
        floats={
          <>
            <motion.div initial={entrance({ opacity: 0, x: -24 })} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1 }} className="absolute -left-10 top-[58%] hidden w-56 rounded-2xl bg-white p-4 text-left text-ink shadow-float lg:block xl:-left-16">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mute">Lista salvata</p>
              <p className="mt-1 font-heading font-semibold">Food creator Bologna</p>
              <p className="mt-1 text-xs text-mute">Si aggiorna da sola quando entrano nuovi profili</p>
            </motion.div>
            <motion.div initial={entrance({ opacity: 0, x: 24 })} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 }} className="absolute -right-6 bottom-36 hidden w-52 rounded-2xl bg-ink p-4 text-left text-white shadow-float ring-1 ring-white/10 lg:block xl:-right-16">
              <p className="text-[10px] text-white/60">Collaborazione</p>
              <p className="mt-1 font-heading font-semibold">Termini v3 accettati</p>
              <p className="mt-1 text-xs text-acid">Contratto generato ✓</p>
            </motion.div>
          </>
        }
      />
      <AnswerBox
        q="Cos’è influencee?"
        a="Influencee è una piattaforma italiana di influencer marketing. Le aziende e le agenzie trovano creator italiani con filtri e numeri verificabili, pubblicano annunci o invitano i profili scelti, gestiscono accordo, contratto e contenuti e misurano i click con i link tracciati. I creator si iscrivono gratis e ricevono proposte."
        points={['Ricerca per categoria, città e fascia di follower', 'Annunci pubblici e inviti diretti', 'Contratto generato dai termini accettati', 'Link tracciati per ogni contenuto']}
      />
      <FeatureSplit eyebrow="Come funziona" title={'Tutto il lavoro con i creator,\n*in un unico posto*'} items={[F.ricerca, F.campagne, F.link]} />
      <FactsBand items={FACTS_BAND} />
      <ReelWall tone="white" eyebrow="Contenuti" title={'Reel veri,\n*fatti per brand veri*'} lead="Alcuni contenuti realizzati per attività italiane: ristoranti, palestre, farmacie, centri estetici." stats={[['UGC', 'video per i canali del brand'], ['Influencer', 'post sui profili dei creator'], ['Locale', 'campagne per negozi ed eventi']]} />
      <AudienceRow
        tone="white"
        items={[
          { tag: 'Aziende', title: 'Fai da te, con i dati', text: 'Cerchi i creator, pubblichi un annuncio e gestisci la collaborazione senza intermediari e senza commissioni sul brand.', href: '#/influencer-marketing-aziende/', cta: 'Per le aziende', visual: <SearchMock locked={false} /> },
          { tag: 'Agenzie', title: 'Più clienti, meno Excel', text: 'Liste per cliente, campagne parallele, contratti standard e link tracciati per ogni collaborazione.', href: '#/piattaforma-agenzie/', cta: 'Per le agenzie', visual: <LinkMock />, dark: true },
          { tag: 'Creator', title: 'Il tuo lavoro in ordine', text: 'Media kit aggiornato, proposte dai brand, contratti e scadenze in un posto solo. Iscrizione gratuita.', href: '#/diventa-creator/', cta: 'Per i creator', visual: <KitMock /> },
        ]}
      />
      <CreatorList title={'Creator italiani\n*su Influencee*'} lead="Alcuni dei profili presenti nel sito: nella piattaforma li filtri per categoria, città, fascia di follower ed engagement." filter={{ limit: 8 }} />
      <CategoryGrid />
      <Plans compact />
      <ToolLead tool="demo_home" context="Home" eyebrow="Demo" title={'Ti mostriamo la piattaforma\n*con il tuo settore*'} lead="Lasciaci i contatti: in una call ti mostriamo creator del tuo settore e come si gestisce una campagna." bullets={['Creator del tuo settore e della tua zona', 'Campagne, contratto e link tracciati', 'Nessun impegno']} cta="Richiedi la demo" />
      <PreventivoBand page="home" origin="Home" tone="white" title={'Vuoi che la campagna\n*la gestiamo noi?* Calcola il preventivo'} />
      <FaqSeo items={[...FAQ.piattaforma.slice(0, 2), FAQ.brand[0], FAQ.creator[0], FAQ.creator[1]]} />
      <ManagedRow />
      <CtaDual />
    </>
  );
}

/* ─── PIATTAFORMA (panoramica) — URL già indicizzato ────────────── */
function Platform() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Piattaforma influencer' }]} eyebrow="Piattaforma influencer" title={'La piattaforma per l’influencer marketing\n*in Italia*'} lead="Ricerca dei creator, campagne, contratti, contenuti e link tracciati: un solo strumento per brand e agenzie, con dati che dichiarano sempre la loro fonte." actions={brandCtas} visual={<CollabMock className="mx-auto max-w-[520px]" />} />
      <AnswerBox q="Cosa fa una piattaforma per influencer?" a="Una piattaforma per influencer mette in contatto aziende e creator e organizza tutto il lavoro: trovare i profili adatti, proporre la collaborazione, firmare l’accordo, ricevere e approvare i contenuti e misurarne i risultati. Su influencee tutto questo avviene in un unico posto, solo con creator italiani." />
      <FeatureSplit items={[F.ricerca, F.scheda, F.campagne, F.link, F.kit]} />
      <TiersRow tone="paper" />
      <FaqSeo items={FAQ.piattaforma} />
      <Related links={[
        { label: 'Per le aziende', text: 'Come un brand usa influencee da solo', href: '#/influencer-marketing-aziende/' },
        { label: 'Per le agenzie', text: 'Gestire più clienti e campagne', href: '#/piattaforma-agenzie/' },
        { label: 'Prezzi', text: 'Gratis, mensile, trimestrale o annuale', href: '#/prezzi/' },
        { label: 'Benchmark engagement', text: 'Valori di riferimento per fascia', href: '#/benchmark-engagement-rate/' },
      ]} />
      <CtaDual />
    </>
  );
}

/* ─── Pagine funzione ───────────────────────────────────────────── */
function FeaturePage({ crumb, eyebrow, title, lead, visual, answer, items, faq, related }: { crumb: string; eyebrow: string; title: string; lead: string; visual: React.ReactNode; answer: { q: string; a: string; points?: string[] }; items: FeatureItem[]; faq: QA[]; related: { label: string; text: string; href: string }[] }) {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: crumb }]} eyebrow={eyebrow} title={title} lead={lead} actions={brandCtas} visual={visual} />
      <AnswerBox {...answer} />
      <FeatureSplit items={items} />
      <FaqSeo items={faq} />
      <Related links={related} />
      <CtaBandV2 title={'Provalo con\n*il tuo brand*'} lead={`${FACTS.trialDays} giorni di Premium gratis, senza carta.`} primary={{ label: 'Registra la tua azienda', href: APP.brand }} secondary={{ label: 'Vedi i prezzi', href: '#/prezzi/' }} />
    </>
  );
}

const FEATURE_FAQ = {
  ricerca: [
    { q: 'Come trovare influencer per la mia azienda?', a: 'Su influencee filtri i creator italiani per categoria, città, fascia di follower, tipo e piattaforma, poi confronti le schede: engagement rispetto alla fascia, crescita e contenuti recenti. Puoi salvare la ricerca come lista che si aggiorna da sola.' },
    { q: 'La ricerca è gratuita?', a: `Sì: con il piano gratuito vedi in chiaro i primi ${FACTS.freeResults} risultati di ogni ricerca. Con Premium vedi tutti i risultati, usi tutti i filtri, i contatti e l’export CSV.` },
    { q: 'Cosa significa il badge Verificato?', a: 'Il creator ha collegato un suo account con il login ufficiale della piattaforma social, oppure è stato verificato dallo staff. Il badge Premium lo assegna solo lo staff.' },
  ],
  campagne: [
    { q: 'Come si gestisce una campagna con gli influencer?', a: 'Definisci obiettivo, brief, target, offerta e termini. Poi inviti i creator o pubblichi un annuncio. Quando brand e creator accettano la stessa versione dei termini la collaborazione è attiva: il creator consegna, tu approvi o chiedi modifiche, e il contratto viene generato in automatico.' },
    { q: 'Posso offrire prodotti invece di un compenso?', a: 'Sì: oltre al compenso in denaro puoi offrire cambio merce, affiliazione, formula ibrida, ospitalità o un evento.' },
    { q: 'Cosa succede se il creator propone condizioni diverse?', a: 'Ogni controproposta crea una nuova versione dei termini e azzera le accettazioni: la collaborazione parte solo quando entrambi accettano la stessa versione.' },
  ],
  link: [
    { q: 'Come si misurano i risultati di un influencer?', a: 'Con un link tracciato per ogni contenuto: conti click e visitatori unici e li confronti tra creator. Su influencee i link hanno i parametri UTM già inseriti, quindi li ritrovi anche in Google Analytics.' },
    { q: 'I link tracciati sono gratuiti?', a: `Sì, fino a ${FACTS.freeLinks} link attivi insieme. Con Premium non ci sono limiti.` },
    { q: 'Salvate i dati personali di chi clicca?', a: 'No: non salviamo l’indirizzo IP e i bot vengono esclusi dal conteggio.' },
  ],
  kit: [
    { q: 'Cos’è un media kit per influencer?', a: 'È la presentazione del creator per i brand: numeri dei profili, pubblico, contenuti migliori e collaborazioni passate. Su influencee si compila da solo con i dati degli account collegati e mostra la data dell’ultimo aggiornamento.' },
    { q: 'Posso condividere il media kit fuori da influencee?', a: 'Sì, con un link pubblico che attivi tu, oppure scaricandolo in PDF.' },
    { q: 'Quanto costa il media kit?', a: 'È incluso gratis nel profilo del creator.' },
  ],
};

/* ─── Aziende ───────────────────────────────────────────────────── */
function Brands() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Influencer marketing per aziende' }]} eyebrow="Per le aziende" title={'Influencer marketing\n*per aziende*, senza intermediari'} lead="Trova i creator adatti al tuo pubblico, pubblica un annuncio o invitali direttamente e segui la collaborazione fino ai click. Nessuna commissione per il brand." actions={brandCtas} visual={<SearchMock className="mx-auto max-w-[520px]" />} />
      <AnswerBox q="Come fa un’azienda a lavorare con gli influencer?" a="Si parte dall’obiettivo (farsi conoscere, vendere online, contenuti UGC, promuovere un locale o un evento), si scelgono creator coerenti per categoria, zona e fascia di follower, si concordano compenso e contenuti in un accordo scritto e si misura il risultato con link tracciati. Influencee raccoglie tutti questi passaggi." />
      <Steps title={'Quattro obiettivi,\n*una sola procedura*'} lead="Nella nuova campagna scegli l’obiettivo e il modo di trovare i creator: ti guidiamo, pubblichi un annuncio o scegli tu." steps={[
        { t: 'Far conoscere il brand', x: 'Influencer della tua categoria che parlano al tuo pubblico.' },
        { t: 'Vendere online', x: 'Link tracciati per contare i click di ogni contenuto.' },
        { t: 'Contenuti UGC', x: 'Video per i tuoi canali e le tue inserzioni.' },
        { t: 'Locale o evento', x: 'Creator della tua città per aperture, menu ed eventi.' },
      ]} />
      <FeatureSplit tone="white" items={[F.ricerca, F.annunci, F.campagne, F.link]} />
      <ReelWall eyebrow="Esempi" title={'Contenuti per\n*attività come la tua*'} lead="Reel realizzati per ristoranti, palestre, farmacie e centri estetici italiani." stats={[['Food', 'ristoranti e prodotti'], ['Fitness', 'palestre e corsi'], ['Salute', 'farmacie e benessere']]} />
      <Plans compact tone="paper" />
      <ManagedRow />
      <PreventivoBand page="aziende" origin="Influencer marketing per aziende" title={'Preferisci delegare?\n*Calcola il preventivo* della campagna gestita'} />
      <FaqSeo items={FAQ.brand} />
      <Related links={[
        { label: 'Micro influencer', text: 'Perché funzionano per le PMI', href: '#/micro-influencer/' },
        { label: 'Influencer per città', text: 'Campagne locali in tutta Italia', href: '#/influencer-italiani/' },
        { label: 'Benchmark engagement', text: 'Valori di riferimento prima di scegliere', href: '#/benchmark-engagement-rate/' },
      ]} />
      <CtaDual />
    </>
  );
}

/* ─── Agenzie ───────────────────────────────────────────────────── */
function Agencies() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Piattaforma per agenzie' }]} eyebrow="Per le agenzie" title={'La piattaforma per agenzie\n*di influencer marketing*'} lead="Liste di creator per ogni cliente, campagne in parallelo, accordi e contratti standard, link tracciati e una pagina risultati per ogni collaborazione." actions={brandCtas} visual={<LinkMock className="mx-auto max-w-[500px]" />} />
      <AnswerBox q="Perché un’agenzia dovrebbe usare una piattaforma?" a="Perché riduce il lavoro manuale: la ricerca dei creator avviene con filtri e liste salvate, la trattativa e il contratto stanno nella collaborazione e i click arrivano da link tracciati invece che da screenshot. Si gestiscono più clienti senza fogli di calcolo e catene di email." />
      <CardGrid tone="white" title={'Cosa cambia\n*per la tua agenzia*'} items={[
        { t: 'Liste per cliente', x: 'Salvi una ricerca per ogni cliente: la lista si aggiorna da sola quando entrano nuovi creator.' },
        { t: 'Campagne parallele', x: 'Calendario unico di campagne e scadenze, con l’etichetta "In ritardo" sulle consegne.' },
        { t: 'Accordi standard', x: 'Termini in versioni, doppia accettazione e contratto generato: meno revisioni legali ripetitive.' },
        { t: 'Export e report', x: 'Export CSV dei risultati di ricerca e pagina risultati per ogni collaborazione.' },
        { t: 'Benchmark per fascia', x: 'Valori di riferimento di engagement per confrontare i profili prima della proposta.' },
        { t: 'Nessuna commissione', x: 'Abbonamento fisso, nessuna percentuale sul budget dei tuoi clienti.' },
      ]} />
      <FeatureSplit tone="paper" items={[F.ricerca, F.campagne]} />
      <ManagedRow />
      <Plans compact />
      <FaqSeo items={[FAQ.brand[0], FAQ.piattaforma[1], FAQ.piattaforma[2], FEATURE_FAQ.campagne[2]]} />
      <CtaBandV2 title={'Porta i tuoi clienti\n*su influencee*'} primary={{ label: 'Registra l’agenzia', href: APP.brand }} secondary={{ label: 'Scrivici', href: '#/contatti-influencee/' }} />
    </>
  );
}

/* ─── Micro influencer (keyword 480/mese) ───────────────────────── */
function Micro() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Micro influencer' }]} eyebrow="Micro influencer" title={'Micro influencer:\n*cosa sono e come trovarli*'} lead="I micro influencer hanno tra 10.000 e 50.000 follower: community più raccolte, costi più accessibili e spesso un engagement più alto dei grandi profili." actions={brandCtas} visual={<ProfileMock className="mx-auto max-w-[460px]" />} />
      <AnswerBox q="Chi sono i micro influencer?" a="Un micro influencer è un creator con un pubblico tra 10.000 e 50.000 follower. Sotto i 10.000 si parla di nano influencer, sopra i 50.000 di mid e macro. Sono adatti a PMI, campagne locali e lanci di nicchia perché parlano a community specifiche e hanno costi più bassi." points={['Fascia micro: 10.000 – 50.000 follower', 'Ideali per campagne locali e di nicchia', 'Spesso più engagement della media', 'Su influencee si filtrano per fascia']} />
      <TiersRow highlight="micro" title={'Quanti follower ha\n*un micro influencer?*'} />
      <Prose blocks={[
        { h: 'Perché scegliere i micro influencer', p: ['Un pubblico più piccolo è spesso un pubblico più attento: i contenuti ricevono più commenti e salvataggi in proporzione ai follower, e la raccomandazione suona più personale.', 'Per un’attività locale contano anche la città e la categoria: un food creator della tua zona porta clienti più facilmente di un profilo nazionale con milioni di follower.'] },
        { h: 'Quanto costa un micro influencer', p: ['Non esiste un listino unico: il compenso dipende da formato, numero di contenuti, diritti d’uso ed esclusiva. Molte collaborazioni con micro influencer usano anche cambio merce, affiliazione o ospitalità.', 'Su influencee molti creator dichiarano un prezzo indicativo per reel, storia e post, visibile nella scheda, e il compenso finale si concorda nella collaborazione.'] },
        { h: 'Come trovare micro influencer in Italia', p: ['Filtra per fascia Micro, poi aggiungi categoria, regione o città. Confronta l’engagement con quello della stessa fascia: è il modo corretto per capire se un profilo funziona.', 'In alternativa pubblica un annuncio nella bacheca: i micro influencer interessati si candidano e tu scegli.'] },
      ]} aside={<div className="grid grid-cols-2 gap-3"><WorkReelCard r={REELS.find((r) => r.id === 'fitness-scegli-corso')!} delay={0} className="" /><WorkReelCard r={REELS.find((r) => r.id === 'food-sushi-umore')!} delay={1} className="mt-10" /><WorkReelCard r={REELS.find((r) => r.id === 'salute-farmacia-influenza')!} delay={2} className="" /><WorkReelCard r={REELS.find((r) => r.id === 'fitness-posturale')!} delay={3} className="mt-10" /></div>} />
      <FaqSeo items={[
        { q: 'Quanti follower deve avere un micro influencer?', a: 'Tra 10.000 e 50.000. Con meno di 10.000 follower si parla di nano influencer.' },
        { q: 'I micro influencer funzionano per le piccole aziende?', a: 'Sì, soprattutto per attività locali e prodotti di nicchia: costano meno, parlano a community specifiche e permettono di testare più creator con lo stesso budget.' },
        { q: 'Come contatto un micro influencer?', a: 'Su influencee lo inviti a una campagna o gli scrivi in chat dalla sua scheda; con Premium vedi anche i contatti dei creator che li hanno resi disponibili.' },
        FAQ.brand[0],
      ]} />
      <Related links={[
        { label: 'Influencer per città', text: 'Trova creator della tua zona', href: '#/influencer-italiani/' },
        { label: 'UGC creator', text: 'Contenuti per i tuoi canali', href: '#/ugc-creator/' },
        { label: 'Benchmark engagement', text: 'Valori di riferimento per fascia', href: '#/benchmark-engagement-rate/' },
      ]} />
      <CtaDual />
    </>
  );
}

/* ─── Creator (hero nera con reel, regola delle pagine creator) ──── */
function CreatorJoin() {
  return (
    <>
      <HeroReels crumbs={<CrumbsDark items={[{ label: 'Diventa creator' }]} />} eyebrow="Per i creator" title={'Collaborazioni con i brand,\n*iscriviti gratis*'} lead="Crea il tuo profilo in pochi minuti, collega i social e ricevi proposte da aziende italiane. Media kit, contratti e scadenze in un posto solo." actions={creatorCtas} />
      <AnswerBox q="Come si ottengono collaborazioni con i brand?" a="Serve un profilo chiaro (chi sei, cosa crei, dove sei), numeri verificabili e un modo semplice per farsi trovare. Su influencee ti iscrivi gratis, colleghi Instagram, TikTok o YouTube in sola lettura e i brand ti trovano nella ricerca. Puoi anche candidarti agli annunci aperti." />
      <FeatureSplit title={'Cosa ottieni\n*da creator*'} items={[
        { eyebrow: 'Iscrizione', title: 'Pochi minuti, nessuna password', text: 'Accedi con Google o con un link via email, scrivi chi sei e colleghi i social. Il profilo si completa passo passo e collegando un social ottieni il badge Verificato.', bullets: ['Google o link magico via email', 'Social collegati in sola lettura', 'Badge Verificato automatico'], visual: <SignupMock /> },
        { ...F.kit, href: undefined },
        { eyebrow: 'Proposte', title: 'Proposte chiare, contratti veri', text: 'I brand ti invitano alle campagne o ti candidi agli annunci. Termini, consegne e scadenze sono nella collaborazione e il contratto nasce dalle condizioni che hai accettato.', bullets: ['Controproposte con versioni dei termini', 'Calendario delle scadenze', 'Valutazione a fine collaborazione'], visual: <CollabMock /> },
      ]} />
      <CardGrid tone="paper" title={'Quattro modi\n*di essere creator*'} lead="Scegli il tipo che ti rappresenta, puoi indicare fino a 5 categorie." items={CREATOR_TYPES.map((t) => ({ t: t.name, x: t.text }))} cols={4} />
      <Steps title={'Come iscriversi\n*in 4 passi*'} steps={[
        { t: 'Accedi', x: 'Con Google o con un link via email, senza password.' },
        { t: 'Chi sei', x: 'Nome e comune. Serve avere almeno 18 anni.' },
        { t: 'I tuoi social', x: 'Collega Instagram, TikTok, YouTube o LinkedIn, oppure inserisci gli handle.' },
        { t: 'Bonus', x: 'Tipo di creator, categorie, prezzo indicativo e modalità che accetti.' },
      ]} action={<Button href={APP.creator}>Inizia l’iscrizione</Button>} />
      <FaqSeo items={FAQ.creator} />
      <Related links={[
        { label: 'UGC creator', text: 'Lavorare con i brand senza tanti follower', href: '#/ugc-creator/' },
        { label: 'Annunci di collaborazione', text: 'Le offerte aperte dei brand', href: '#/offerte-lavoro-influencer/' },
        { label: 'Media kit', text: 'Il tuo media kit sempre aggiornato', href: '#/funzionalita/media-kit/' },
      ]} />
      <CtaBandV2 tone="soft" title={'Il tuo lavoro da creator,\n*finalmente in ordine*'} primary={{ label: 'Iscriviti gratis', href: APP.creator }} />
    </>
  );
}

/* ─── UGC creator (keyword 4.400/mese) ──────────────────────────── */
function Ugc() {
  return (
    <>
      <HeroReels crumbs={<CrumbsDark items={[{ label: 'UGC creator' }]} />} eyebrow="UGC creator" title={'UGC creator:\n*cos’è e come diventarlo*'} lead="Gli UGC creator realizzano video e foto che i brand pubblicano sui propri canali e nelle inserzioni. Non servono tanti follower: serve saper raccontare un prodotto." actions={creatorCtas} />
      <AnswerBox q="Cosa fa un UGC creator?" a="Un UGC creator (user generated content creator) produce contenuti in stile spontaneo, come recensioni, unboxing, tutorial e prove prodotto, che il brand usa sui suoi profili e nelle pubblicità. A differenza dell’influencer non pubblica necessariamente sul proprio profilo: viene pagato per il contenuto e per i diritti d’uso." points={['Non servono follower', 'Conta la qualità del video', 'Compenso per contenuto e diritti d’uso', 'Profilo UGC dedicato su influencee']} />
      <Prose blocks={[
        { h: 'UGC creator e influencer: la differenza', p: ['L’influencer viene scelto per il suo pubblico: il valore è la visibilità sui suoi profili. L’UGC creator viene scelto per i contenuti: il brand li pubblica dove vuole, spesso come inserzioni.', 'Per questo un UGC creator può lavorare anche con pochi follower, purché sappia girare video chiari, credibili e adatti al formato verticale.'] },
        { h: 'Come diventare UGC creator in Italia', p: ['Prepara qualche video di prova su prodotti che usi davvero: unboxing, tutorial, prima e dopo, recensione onesta. Sono il tuo portfolio.', 'Crea un profilo su influencee scegliendo il tipo UGC: indica le categorie (fino a 5), il prezzo indicativo per un video e le modalità che accetti. Poi candidati agli annunci che cercano UGC.'] },
        { h: 'Quanto guadagna un UGC creator', p: ['Dipende da durata del video, numero di varianti, diritti d’uso e durata della licenza. Molti brand propongono compenso in denaro, altri cambio merce o formule ibride.', 'Il consiglio: indica un prezzo indicativo chiaro nel profilo e specifica sempre nei termini per quanto tempo e dove il brand può usare il contenuto.'] },
      ]} aside={<div className="grid grid-cols-2 gap-3"><WorkReelCard r={REELS.find((r) => r.id === 'beauty-body-project')!} delay={0} className="" /><WorkReelCard r={REELS.find((r) => r.id === 'food-salse-zero')!} delay={1} className="mt-10" /><WorkReelCard r={REELS.find((r) => r.id === 'casa-legno')!} delay={2} className="" /><WorkReelCard r={REELS.find((r) => r.id === 'servizi-fornitore')!} delay={3} className="mt-10" /></div>} />
      <FaqSeo items={[
        { q: 'Serve la partita IVA per fare l’UGC creator?', a: 'Dipende da quanto e con che continuità lavori: per collaborazioni occasionali può bastare la prestazione occasionale, per un’attività continuativa serve la partita IVA. Chiedi conferma al tuo commercialista. Su influencee puoi indicare la partita IVA nel profilo.' },
        { q: 'Dove trovo brand che cercano UGC creator?', a: 'Nella bacheca annunci di influencee: i brand pubblicano offerte con compenso e scadenza e i creator iscritti si candidano.' },
        FAQ.creator[1],
        FAQ.creator[0],
      ]} />
      <CtaBandV2 tone="soft" title={'Crea il tuo profilo\n*da UGC creator*'} primary={{ label: 'Iscriviti gratis', href: APP.creator }} secondary={{ label: 'Vedi gli annunci', href: '#/offerte-lavoro-influencer/' }} />
    </>
  );
}

/* ─── Offerte di lavoro (ex bacheca WP Job Manager, URL indicizzato) ─ */
const JOBS_FAQ: QA[] = [
  { q: 'Come farsi sponsorizzare da un brand?', a: 'Iscriviti gratis, collega Instagram o TikTok per avere il badge Verificato e indica categorie, città e prezzi indicativi. Poi candidati alle offerte aperte: i brand vedono i tuoi numeri e possono anche invitarti direttamente a una campagna.' },
  { q: 'Dove trovo offerte di lavoro per influencer?', a: 'Nella bacheca di influencee: le aziende pubblicano collaborazioni pagate, in cambio merce o con percentuale sulle vendite e i creator si candidano gratis dall’app con il loro profilo.' },
  { q: 'Serve avere tanti follower per candidarsi?', a: 'No. Molte offerte cercano nano e micro influencer o UGC creator, che girano video per i canali del brand senza pubblicarli sul proprio profilo: per gli UGC creator conta la qualità dei video, non i follower.' },
  { q: 'Candidarsi costa qualcosa?', a: 'No, per i creator l’iscrizione e le candidature sono gratuite.' },
  FAQ.creator[3],
];
function JobsPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Creator' }, { label: 'Offerte di lavoro' }]} eyebrow="Bacheca aggiornata dai brand" title={'Offerte di lavoro per\n*influencer* e UGC creator'} lead="Collaborazioni pagate, cambio merce e percentuale sulle vendite pubblicate dalle aziende. Candidati gratis con il tuo profilo." actions={<><Button href={APP.annunci}>Vedi le offerte aperte</Button><Button href="#/pubblica-offerta-lavoro/" variant="secondary">Sei un’azienda? Pubblica</Button></>} visual={<AnnunciMock className="mx-auto max-w-[520px]" />} />
      <JobsBoard />
      <ToolLead tool="offerte_lavoro" tone="white" eyebrow="Avvisi" title={'Ricevi le nuove offerte\n*della tua categoria*'} lead="Lasciaci email e categoria: ti scriviamo quando un brand pubblica un’offerta adatta a te." bullets={['Solo offerte della tua categoria', 'Collaborazioni pagate, cambio merce, % sulle vendite', 'Ti cancelli quando vuoi']} cta="Avvisami" phone="no" withCategory />
      <AnswerBox q="Come trovare lavoro come influencer?" a="Crea un profilo con categoria, città e social collegati, poi candidati alle offerte dei brand nella bacheca. Su influencee le aziende vedono i tuoi numeri verificati e possono anche invitarti direttamente a una campagna, senza candidatura." points={['Profilo gratuito', 'Social collegati = badge Verificato', 'Candidature dall’app', 'Contratto e pagamento concordati nei termini']} />
      <Steps title={'Dalla candidatura\n*alla collaborazione*'} steps={[
        { t: 'Crea il profilo', x: 'Gratis, con categoria e città.' },
        { t: 'Candidati', x: 'Alle offerte giuste per te.' },
        { t: 'Il brand sceglie', x: 'E ti propone i termini.' },
        { t: 'Lavorate insieme', x: 'Consegne, contratto e link tracciati.' },
      ]} />
      <FaqSeo items={JOBS_FAQ} />
      <Related links={[{ label: 'UGC creator', text: 'Cos’è e come diventarlo', href: '#/ugc-creator/' }, { label: 'Costo di un influencer', text: 'Quanto chiedere per un post', href: '#/social-media-tool/costo-influencer/' }, { label: 'Media kit', text: 'Presentati ai brand', href: '#/funzionalita/media-kit/' }]} />
      <CtaDual />
    </>
  );
}

const POST_FAQ: QA[] = [
  { q: 'Pubblicare un annuncio per influencer è gratis?', a: 'Sì. Compili l’offerta in 3 passi e il team ti ricontatta per pubblicarla; con l’account aziendale gratuito le candidature arrivano nell’app. Il Premium serve per funzioni avanzate come la ricerca completa nel database.' },
  { q: 'Come contattare un influencer?', a: 'Su influencee scrivi al creator in chat dalla sua scheda, lo inviti a una campagna oppure pubblichi un annuncio e aspetti le candidature. Termini, consegne e contratto restano nella stessa collaborazione.' },
  { q: 'Che tipo di compenso posso offrire?', a: 'Compenso in denaro, cambio merce, percentuale sulle vendite, formula ibrida, ospitalità o evento. La formula scelta viene scritta nei termini della collaborazione.' },
  { q: 'Come scelgo tra i candidati?', a: 'Ogni candidatura porta al profilo del creator con categoria, città, fascia di follower ed engagement, e indica la fonte dei dati. Scegli e avvii la collaborazione dalla candidatura.' },
  FAQ.brand[0],
];
function PostJobPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Aziende' }, { label: 'Pubblica offerta' }]} eyebrow="Gratis per le aziende" title={'Pubblica un *annuncio*\nper trovare influencer'} lead="Descrivi la collaborazione, ricevi le candidature dei creator italiani e scegli tu. In 3 passi, senza commissioni." actions={<><Button onClick={() => document.getElementById('pubblica')?.scrollIntoView({ behavior: 'smooth' })}>Prepara l’offerta</Button><Button href={WHATSAPP.href} variant="secondary">La gestite voi?</Button></>} visual={<AnnunciMock className="mx-auto max-w-[520px]" />} />
      <PostJobForm />
      <AnswerBox q="Come si trova un influencer per un’azienda?" a="Pubblica un’offerta con cosa cerchi, compenso e scadenza, oppure cerca direttamente nel database per categoria, città e fascia di follower e invita i creator. Su influencee puoi fare entrambe le cose, e gestire termini, contratto e link tracciati nella stessa collaborazione." />
      <FaqSeo items={POST_FAQ} />
      <ManagedRow />
      <Related links={[{ label: 'Database influencer', text: 'Cerca e invita i creator', href: '#/funzionalita/database-influencer/' }, { label: 'Quanto costa un influencer', text: 'Calcola il budget', href: '#/social-media-tool/costo-influencer/' }, { label: 'Contratto influencer', text: 'Generato dai termini', href: '#/funzionalita/contratto-influencer/' }]} />
    </>
  );
}

/* ─── Tool gratuiti: hub, fake follower, emoticon ──────────────── */
const HUB_FAQ: QA[] = [
  { q: 'I tool di influencee sono gratuiti?', a: 'Sì, tutti i tool di questa pagina sono gratuiti e si usano senza registrazione, direttamente dal browser.' },
  { q: 'I tool leggono i dati dai profili social?', a: 'No. Inserisci tu i numeri pubblici del profilo e il calcolo avviene nel browser, senza salvare nulla. Sulla piattaforma, invece, i creator verificati collegano il proprio account e i dati arrivano dalla fonte ufficiale.' },
  { q: 'Quale tool uso prima di pagare un influencer?', a: 'Il fake follower checker per controllare la qualità del pubblico, il calcolo dell’engagement rate per confrontarlo con la sua fascia e il calcolatore del costo per capire se la richiesta è in linea con il mercato.' },
];
function ToolsHubPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Risorse' }, { label: 'Tool gratuiti' }]} eyebrow="Gratis · senza registrazione" title={'Tool gratuiti per\n*influencer marketing*'} lead="Controlla i fake follower, calcola engagement e costo di un creator, trova offerte di collaborazione. Tutto dal browser, con soglie e fonti dichiarate." actions={<><Button onClick={() => document.getElementById('tool')?.scrollIntoView({ behavior: 'smooth' })}>Scegli un tool</Button><Button href={APP.brand} variant="secondary">Prova la piattaforma</Button></>} visual={<FakeFollowerPanel className="mx-auto max-w-[520px]" />} />
      <ToolsHubGrid />
      <AnswerBox q="Quali strumenti servono per l’influencer marketing?" a="Per scegliere un creator servono tre verifiche: qualità del pubblico (fake follower), engagement rispetto alla fascia di follower e costo in linea con il mercato. Poi servono strumenti per gestire la campagna: contratto, scadenze e link tracciati per misurare i risultati." points={['Fake follower checker', 'Calcolo engagement rate', 'Calcolatore costo', 'Piattaforma per gestire le campagne']} />
      <ToolLead tool="hub_tool" tone="white" eyebrow="Nuovi tool" title={'Ti avvisiamo quando escono\n*nuovi tool gratuiti*'} lead="Stiamo restaurando altri tool: preventivo social, piano editoriale, anteprima post. Ti scriviamo quando sono pronti." bullets={['Tool gratuiti, senza registrazione', 'Nessuno spam', 'Ti cancelli quando vuoi']} cta="Avvisami" phone="no" />
      <FaqSeo items={HUB_FAQ} />
      <CtaDual />
    </>
  );
}

const FF_FAQ: QA[] = [
  { q: 'Come capire se un influencer ha follower falsi?', a: 'Controlla tre numeri: engagement rate molto sotto la media della sua fascia, crescita improvvisa di follower senza un contenuto virale e visualizzazioni basse rispetto ai follower. Un solo segnale non basta: conta quando ne compaiono più insieme.' },
  { q: 'Il tool legge i dati da Instagram?', a: 'No. Inserisci tu i numeri pubblici del profilo (follower, like, commenti, visualizzazioni) e il calcolo avviene nel browser. Non serve il login a Instagram e non salviamo nulla.' },
  { q: 'Che soglie usa il fake follower checker?', a: `Engagement sotto il ${FF_RULES.erRisk * 100}% della media della fascia, crescita oltre il ${FF_RULES.growthRisk}% in 30 giorni, check sponsor sotto l’1,5%, visualizzazioni dei reel sotto il ${FF_RULES.viewsRisk}% dei follower e commenti sotto l’${FF_RULES.commentsRisk}% dei like. Sono soglie indicative per una prima verifica.` },
  { q: 'Che differenza c’è tra follower falsi e reach a pagamento?', a: 'I follower falsi gonfiano il numero di follower; la reach a pagamento gonfia le visualizzazioni di un contenuto con la pubblicità. Il check sponsor (interazioni ÷ visualizzazioni) aiuta a riconoscere la seconda.' },
  { q: 'Come vedere se i follower di un profilo sono veri?', a: 'Apri un campione di follower: profili senza foto né post, commenti generici o in lingue diverse da quella del creator e picchi di follower in giorni senza contenuti sono i segnali tipici. Poi inserisci i numeri del profilo nel checker per confrontarli con la media della sua fascia.' },
  { q: 'Come scoprire chi compra like su Instagram?', a: `Guarda il rapporto tra commenti e like: migliaia di like con quasi nessun commento (sotto l’${FF_RULES.commentsRisk}%) sono il segnale più tipico di like acquistati. Conferma con il check sponsor: interazioni basse rispetto alle visualizzazioni indicano reach comprata con la pubblicità.` },
  { q: 'Cosa succede se compri follower?', a: 'Il numero di follower sale ma le interazioni no: l’engagement rate scende sotto la media della fascia e le visualizzazioni dei reel restano basse rispetto ai follower. Sono proprio i segnali che un brand controlla prima di pagare una collaborazione.' },
  { q: 'Come evito i fake follower nelle mie campagne?', a: 'Lavora con creator che hanno collegato il proprio account: su influencee il badge Verificato indica che i dati arrivano dal login ufficiale di Instagram o TikTok, o da una verifica dello staff.' },
];
function FakeFollowerPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Tool gratuiti', href: '#/social-media-tool/' }, { label: 'Fake follower' }]} eyebrow="Tool gratuito" title={'Fake follower Instagram:\n*controlla* i follower falsi'} lead="Inserisci i numeri pubblici del profilo: il tool li confronta con la media della sua fascia di follower e ti mostra i segnali di rischio, uno per uno." note="Nessun login a Instagram · nessun dato salvato · soglie dichiarate" actions={<Button href="#/creator-verificati/" variant="secondary">Come verifichiamo i creator</Button>} visual={<FakeFollowerPanel className="mx-auto max-w-[540px]" />} />
      <ToolLead tool="fake_follower" eyebrow="Secondo parere" title={'Vuoi che controlliamo noi\n*questo profilo?*'} lead="Lasciaci i contatti: il team guarda il profilo con te e ti propone creator verificati della stessa fascia e categoria." bullets={['Controllo a mano dei follower', 'Alternative verificate nella stessa categoria', 'Nessun impegno']} cta="Chiedi il controllo" />
      <AnswerBox q="Come capire se un influencer ha follower falsi?" a={FF_FAQ[0].a} points={['Engagement vs media di fascia', 'Picchi di crescita', 'Visualizzazioni / follower', 'Check sponsor']} />
      <FakeSignalsGrid />
      <FeatureSplit items={[{ eyebrow: 'Creator verificati', title: 'Su influencee i dati arrivano dall’account collegato', text: 'Il badge Verificato vuol dire che il creator ha collegato Instagram o TikTok con il login ufficiale, o che lo staff ha verificato il profilo. Ogni numero nella scheda indica la sua fonte e la data di aggiornamento.', bullets: ['Badge Verificato', 'Engagement sulla mediana degli ultimi 90 giorni', 'Data di aggiornamento visibile'], visual: <TrustMock />, href: '#/creator-verificati/', cta: 'Scopri la verifica' }]} />
      <FaqSeo items={FF_FAQ} />
      <Related links={[{ label: 'Calcolo engagement rate', text: 'Con check sponsor', href: '#/come-calcolare-engagement-rate/' }, { label: 'Quanto costa un influencer', text: 'Calcolatore del costo', href: '#/social-media-tool/costo-influencer/' }, { label: 'Follower gratis: perché evitarli', text: 'Guida per i creator', href: `${SITE.url}/instagram-follower-gratis-perche-evitarli-e-come-crescere-davvero/` }]} />
      <CtaDual />
    </>
  );
}

const EMOJI_FAQ: QA[] = [
  { q: 'Come mettere le emoji su Instagram?', a: 'Copia l’emoji con un clic in questa pagina e incollala nella caption, nella bio o in un commento. Puoi anche comporre tutto il testo nel riquadro “Il tuo testo” e copiarlo in una volta sola.' },
  { q: 'Come si copiano le emoticon?', a: 'Clicca un’emoticon: viene copiata negli appunti e aggiunta al riquadro “Il tuo testo”. Poi incolla dove vuoi, oppure copia tutto il testo insieme.' },
  { q: 'Le emoticon funzionano su Instagram e TikTok?', a: 'Sì: sono caratteri Unicode, non immagini, quindi funzionano su Instagram, TikTok, WhatsApp, Facebook e LinkedIn. L’aspetto cambia un po’ in base al telefono.' },
  { q: 'Quante emoticon usare in una caption?', a: 'Poche e coerenti con il tono del brand: servono a dare ritmo e a guidare l’occhio, ad esempio a inizio riga negli elenchi o accanto alla call to action.' },
];
function EmojiPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Tool gratuiti', href: '#/social-media-tool/' }, { label: 'Emoticon da copiare' }]} eyebrow="Tool gratuito" title={'Emoticon ed emoji\nda *copiare* e incollare'} lead="Faccine, cuori, mani, cibo, viaggi e simboli per caption, bio e messaggi. Un clic per copiare, poi incolli dove vuoi." actions={<Button onClick={() => document.getElementById('emoticon')?.scrollIntoView({ behavior: 'smooth' })}>Scegli le emoticon</Button>} visual={<div className="mx-auto grid max-w-[460px] grid-cols-4 gap-3">{['😍', '🔥', '✨', '🙌', '❤️', '😂', '🎉', '💯'].map((e, i) => <div key={e} className={`flex aspect-square items-center justify-center rounded-3xl text-5xl ${i % 3 === 0 ? 'bg-acid' : i % 3 === 1 ? 'bg-white' : 'bg-white/10'}`}>{e}</div>)}</div>} />
      <EmojiTool />
      <ToolLead tool="emoticon" tone="white" eyebrow="Nuovi tool" title={'Ti avvisiamo quando escono\n*nuovi tool gratuiti*'} lead="Calcolatori, template e strumenti per creator e social media manager: ti scriviamo solo quando c’è qualcosa di nuovo." bullets={['Tool gratuiti, senza registrazione', 'Nessuno spam', 'Ti cancelli quando vuoi']} cta="Avvisami" phone="no" />
      <FaqSeo items={EMOJI_FAQ} />
      <Related links={[{ label: 'Tutti i tool gratuiti', text: 'Per social media manager e creator', href: '#/social-media-tool/' }, { label: 'Offerte per influencer', text: 'Collaborazioni con i brand', href: '#/offerte-lavoro-influencer/' }, { label: 'Diventa creator', text: 'Iscrizione gratuita', href: '#/diventa-creator/' }]} />
    </>
  );
}

/* ─── Benchmark (lead magnet) ───────────────────────────────────── */
function Benchmark() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Benchmark engagement rate' }]} eyebrow="Strumento gratuito" title={'Engagement rate:\n*valori di riferimento per fascia*'} lead="Come si calcola l’engagement rate, perché va confrontato con la fascia di follower e come verificare in pochi secondi se un post sponsorizzato rende." actions={<><Button href={APP.check}>Fai il check sponsor</Button><Button href={APP.benchmark} variant="secondary">Apri il benchmark</Button></>} visual={<ProfileMock className="mx-auto max-w-[460px]" />} />
      <AnswerBox q="Come si calcola l’engagement rate?" a="L’engagement rate è il rapporto tra interazioni e follower. Su influencee usiamo la mediana delle interazioni (like, commenti, condivisioni e salvataggi) su reel e video degli ultimi 90 giorni, esclusa l’ultima settimana, divisa per i follower. Con meno di 5 video il valore non viene calcolato." points={['Mediana, non media: un post virale non falsa il dato', 'Ultimi 90 giorni, esclusa l’ultima settimana', 'Confronto con la stessa fascia di follower', 'Benchmark pubblico solo con almeno 30 profili']} />
      <TiersRow tone="paper" title={'Confronta l’engagement\n*nella stessa fascia*'} lead="Un 3% può essere ottimo per un macro influencer e basso per un nano: per questo il benchmark mostra 25° percentile, mediana e 75° percentile per fascia." />
      <FaqSeo items={[
        { q: 'Qual è un buon engagement rate su Instagram?', a: 'Dipende dalla fascia di follower e dalla categoria: i profili più piccoli hanno di solito valori più alti. Confronta il creator con la mediana della sua fascia invece che con un numero unico.' },
        { q: 'Cos’è il check sponsor?', a: 'Uno strumento gratuito che divide le interazioni di un contenuto per le sue visualizzazioni. Sotto l’1,5% la reach arriva probabilmente da pubblicità; tra 1,9% e 2,7% è una media organica sana; sopra il 2,7% il contenuto va molto bene in modo organico.' },
        { q: 'Il benchmark è gratuito?', a: 'Sì, il benchmark pubblico è consultabile senza registrazione. Mostra solo valori aggregati, mai dati di singoli creator.' },
      ]} />
      <CtaBandV2 title={'Vuoi i valori\n*per il tuo settore?*'} lead="Con un account vedi compensi ed engagement per fascia e categoria, con l’origine di ogni valore." primary={{ label: 'Registrati gratis', href: APP.brand }} />
    </>
  );
}

/* ─── Prezzi ────────────────────────────────────────────────────── */
function Pricing() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Prezzi' }]} eyebrow="Prezzi" title={'Prezzi di influencee:\n*parti gratis*'} lead={`Piano gratuito per sempre, Premium da 19 € al mese con ${FACTS.trialDays} giorni di prova senza carta. Nessuna commissione per il brand sulle collaborazioni.`} actions={brandCtas} visual={<SearchMock className="mx-auto max-w-[500px]" />} />
      <Plans tone="white" />
      <ManagedRow />
      <PreventivoBand page="prezzi" origin="Prezzi" title={'Non solo la piattaforma:\n*quanto costa la campagna gestita?*'} lead="Se preferisci che la campagna la seguiamo noi, ecco il listino del servizio gestito: scegli quanti influencer ti servono e vedi subito la stima." />
      <FaqSeo items={[
        FAQ.brand[0],
        { q: 'Cosa include il piano gratuito?', a: `Ricerca creator con i primi ${FACTS.freeResults} risultati in chiaro, annunci nella bacheca, ${FACTS.freeLinks} link tracciati attivi e chat con i creator delle tue collaborazioni.` },
        { q: 'Come funziona la prova gratuita?', a: `Alla registrazione dell’azienda parte una prova Premium di ${FACTS.trialDays} giorni. Non serve la carta: alla fine scegli se passare a Premium o restare sul piano gratuito.` },
        { q: 'Per i creator è gratis?', a: 'Sì, l’iscrizione dei creator è gratuita.' },
      ]} />
      <CtaDual />
    </>
  );
}

/* ─── Influencer italiani: hub, categoria, regione, città ───────── */
/** FAQ della pagina Italia: le stesse a video e nei dati strutturati */
const italyFaq = (): QA[] => { const st = ITALY_STATS; return [
        { q: 'Quali sono le categorie di influencer?', a: 'Su influencee sono 18: cucina e food, viaggi, moda, beauty, fitness e sport, tecnologia, gaming, famiglia, animali, musica, lifestyle, casa e design, motori, finanza personale, salute e benessere, arte e fotografia, libri e cultura, intrattenimento e comicità.' },
        { q: 'Quanti influencer italiani ci sono su Influencee?', a: `Al ${dataIt(st.data)} sono ${eurN(st.n)} con la residenza indicata: ${fasce(st)}. Le regioni con più creator sono Lombardia, Lazio e Campania.` },
        FAQ.piattaforma[3],
        FEATURE_FAQ.ricerca[0],
      ]; };
function ItalyArticle() {
  const st = ITALY_STATS;
  const regs = ITALY_REGIONS.map((x) => ({ ...x, r: REGIONS.find((y) => y.slug === x.slug)! }));
  const top = regs.slice(0, 3);
  const art = (slug: string, text: string) => <a className={LA} href={`${SITE.url}/${slug}/`}>{text}</a>;
  const toc: [string, string][] = [
    ['quanti', 'Quanti sono e in quali regioni'],
    ['dove', 'Dove trovarli'],
    ['fascia', 'Quale fascia scegliere'],
    ['costo', 'Quanto costano'],
    ['contatto', 'Come contattarli'],
    ['categorie', 'Le categorie'],
  ];
  return (
    <Section tone="paper">
      <Container>
        <article className="mx-auto max-w-[760px]">
          <p className="rounded-3xl bg-white p-6 text-[17px] leading-[1.7] text-ink/85 ring-1 ring-line">
            <strong className="font-semibold text-ink">In breve.</strong> Su Influencee ci sono {eurN(st.n)} creator italiani con la residenza indicata: {fasce(st)}. Le regioni con più profili sono {top[0].r.name} ({top[0].n}), {top[1].r.name} ({top[1].n}) e {top[2].r.name} ({top[2].n}). Un post Instagram costa in media {eur(MARKET.costIG[0].v)} per un nano influencer, {eur(MARKET.costIG[1].v)} per un micro e {eur(MARKET.costIG[2].v)} per un mid.
          </p>
          <nav aria-label="In questa pagina" className="mt-5 rounded-3xl bg-white p-6 ring-1 ring-line">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">In questa pagina</p>
            <ol className="mt-4 grid gap-x-8 gap-y-2.5 text-[15px] sm:grid-cols-2">
              {toc.map(([id, l], n) => <li key={id}><a href={`#${id}`} data-toc className="text-ink/80 hover:text-brand"><span className="mr-2 text-ink/40">{n + 1}.</span>{l}</a></li>)}
            </ol>
          </nav>

          <h2 id="quanti" className={`mt-14 ${H2A}`}>Quanti influencer italiani ci sono su Influencee?</h2>
          <p className={PA}>Al {dataIt(st.data)} i creator con residenza in Italia presenti su Influencee sono {eurN(st.n)}. Di questi, {eurN(st.nano + st.micro)} sono nano e micro influencer (da 1.000 a 50 mila follower), {st.mid} sono mid (da 50 a 250 mila) e {st.macro} superano i 250 mila follower. La mediana è {migliaia(st.mediana)} follower: metà dei profili sta sopra, metà sotto.</p>
          <p className={PA}>{top[0].r.name}, {top[1].r.name} e {top[2].r.name} raccolgono da sole {eurN(top[0].n + top[1].n + top[2].n)} profili su {eurN(st.n)}. Se cerchi creator per un’attività locale parti dalla pagina della tua regione: trovi i numeri per provincia e i link alle città. Perché i profili piccoli rendono di più sul territorio lo spiega la guida su {art('come-il-marketing-dei-micro-influencer-condiziona-il-comportamento-dacquisto-dei-consumatori', 'come i micro influencer condizionano gli acquisti')}.</p>
          <ArtTable
            head={['Regione', 'Creator', 'Nano e micro', 'Mid e macro']}
            rows={regs.slice(0, 5).map((x) => [<a href={`#${regionPath(x.r)}`} className={LA}>{x.r.name}</a>, x.n, x.nm, x.big])}
            note={`Fonte: app Influencee, ${dataIt(st.data)}. Follower dichiarati dai creator; ${st.senza} profili sono sotto i 1.000 follower o non hanno ancora il numero.`}
          />
          <p className={PA}>Le altre regioni hanno ognuna la sua pagina, con i creator che ci vivono e i numeri per provincia.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {regs.slice(5).map((x) => <a key={x.slug} href={`#${regionPath(x.r)}`} className="rounded-full bg-white px-4 py-2 text-[15px] font-medium text-ink ring-1 ring-line hover:ring-brand">Influencer {x.r.name}</a>)}
          </div>

          <h2 id="dove" className={`mt-14 ${H2A}`}>Dove trovare influencer italiani?</h2>
          <p className={PA}>Ci sono tre strade, e spesso conviene usarne due insieme. La più veloce è una piattaforma che conosce categoria e residenza dei creator; la più lenta è la ricerca a mano sui social, che però costa zero.</p>
          <ul className="mt-5 space-y-4">
            {[
              ['Ricerca su Influencee', 'Filtri i creator per categoria, regione, città e fascia di follower, e apri la scheda di ogni profilo prima di scrivergli. La posizione segue i comuni ISTAT.'],
              ['Annuncio gratuito', 'Descrivi attività, compenso e scadenza: i creator interessati si candidano e tu scegli tra profili che hanno già detto di sì.'],
              ['Ricerca a mano su Instagram e TikTok', 'Cerca gli hashtag del tuo settore e i luoghi della tua zona. Funziona, ma devi verificare da solo seguito e pubblico: chiedi lo screenshot degli Insights.'],
            ].map(([t, x]) => (
              <li key={t} className="flex gap-3 text-[17px] leading-[1.7] text-ink/80"><span aria-hidden className="mt-3 h-2 w-2 shrink-0 rounded-full bg-brand" /><span><strong className="font-semibold text-ink">{t}.</strong> {x}</span></li>
            ))}
          </ul>
          <p className={PA}>Per scegliere tra i profili trovati usa i criteri di {art('come-trovare-un-influencer-del-brand-per-promuovere-la-propria-attivita', 'come trovare influencer per il brand')} e di {art('come-trovare-influencer-per-il-tuo-brand', 'come trovare influencer per il tuo brand')}, e controlla il seguito con la guida per {art('followe-instagram-fake-follower', 'scovare i fake follower su Instagram')}.</p>
          <div className="mt-10 flex flex-col gap-5 rounded-3xl bg-ink p-7 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-acid">Selezione gratuita</p>
              <p className="mt-2 font-heading text-xl font-semibold tracking-[-0.02em]">Ti mandiamo noi i creator italiani adatti</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/70">Dicci categoria, zona e budget: ricevi una prima selezione con prezzo indicativo.</p>
            </div>
            <div className="shrink-0"><Button href="#lead-creator_hub">Ricevi la selezione</Button></div>
          </div>

          <h2 id="fascia" className={`mt-14 ${H2A}`}>Nano, micro, mid o macro: quale fascia scegliere?</h2>
          <p className={PA}>La fascia si sceglie dall’obiettivo, non dal budget. Nano e micro influencer hanno un pubblico piccolo ma vicino, adatto a negozi, locali e prodotti di nicchia. Mid e macro servono quando l’obiettivo è farsi conoscere in tutta Italia.</p>
          <ArtTable
            head={['Fascia', 'Follower', 'Quando sceglierla', 'Creator su Influencee']}
            rows={[
              ['Nano', '1.000 – 10 mila', 'Attività locali, cambio merce, recensioni', st.nano],
              ['Micro', '10 – 50 mila', 'Nicchie, lanci di prodotto, e-commerce', st.micro],
              ['Mid', '50 – 250 mila', 'Campagne regionali e nazionali', st.mid],
              ['Macro', 'oltre 250 mila', 'Grande visibilità in tutta Italia', st.macro],
            ]}
            note={`Numero di creator: app Influencee, ${dataIt(st.data)}.`}
          />
          <p className={PA}>Se lavori con altre aziende e non con il pubblico finale, leggi la guida sui {art('micro-influencer-b2b-per-startup-come-generare-lead-qualificati-nel-2026', 'micro influencer B2B per generare contatti')}. Se hai più punti vendita, {art('guida-alla-pianificazione-content-creator-geolocalizzati-per-retail-nel-2026', 'come pianificare i creator geolocalizzati per il retail')}.</p>

          <h2 id="costo" className={`mt-14 ${H2A}`}>Quanto costa un influencer italiano?</h2>
          <p className={PA}>Il prezzo dipende dalla fascia di follower, dal formato e dai diritti d’uso. Per un post Instagram le medie italiane sono queste.</p>
          <ArtTable
            head={['Fascia', 'Follower', 'Costo medio di un post']}
            rows={MARKET.costIG.slice(0, 3).map((c, i) => [['Nano', 'Micro', 'Mid'][i], ['1.000 – 10 mila', '10 – 50 mila', '50 – 250 mila'][i], eur(c.v)])}
            note="Fonte: DeRev, media Italia per un post Instagram."
          />
          <p className={PA}>Ristoranti, negozi e strutture ricettive lavorano spesso con ospitalità o cambio merce al posto del compenso in denaro, soprattutto con i nano influencer. Per una stima sul tuo caso usa il <a className={LA} href="#/social-media-tool/costo-influencer/">calcolatore del costo di un influencer</a> oppure leggi {art('come-calcolare-il-costo-degli-influencer', 'come si calcola il costo degli influencer')}. Se il budget copre più canali, vedi {art('come-calcolare-il-costo-di-una-campagna-social-guida-2026', 'come calcolare il costo di una campagna social')}.</p>

          <h2 id="contatto" className={`mt-14 ${H2A}`}>Come contattare un influencer italiano?</h2>
          <p className={PA}>Scrivi un messaggio breve e concreto: chi sei, cosa proponi, cosa offri in cambio e entro quando. I creator ricevono molte richieste vaghe; quelle con compenso e date chiare ottengono risposta.</p>
          <ol className="mt-5 space-y-4">
            {[
              ['Prepara il brief', 'Prodotto, obiettivo, numero e formato dei contenuti (reel, storie, post), date e compenso: denaro, ospitalità o cambio merce.'],
              ['Contatta dalla piattaforma o in direct', 'Su Influencee scrivi al creator dalla sua scheda; sui social usa i messaggi diretti o la mail in biografia, mai i commenti.'],
              ['Metti tutto per iscritto', 'Contenuti, tempi, compenso e diritti d’uso vanno in un accordo scritto. Su Influencee il contratto nasce dai termini che avete accettato.'],
              ['Segnala la pubblicità', 'I contenuti pagati, anche con un prodotto in regalo, vanno indicati con #adv o «Partnership a pagamento» (linee guida AGCOM e Digital Chart IAP).'],
            ].map(([t, x], i) => (
              <li key={t} className="flex gap-4 text-[17px] leading-[1.7] text-ink/80"><span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-white">{i + 1}</span><span><strong className="font-semibold text-ink">{t}.</strong> {x}</span></li>
            ))}
          </ol>
          <p className={PA}>Per i dettagli leggi {art('come-impostare-una-collaborazione-con-gli-influencer', 'come impostare una collaborazione con gli influencer')} e {art('come-ottenere-il-massimo-dalla-collaborazione-con-un-influencer', 'come ottenere il massimo dalla collaborazione')}. Su compensi, fattura e tempi c’è la guida su {art('come-funziona-il-pagamento-degli-influencer', 'come funziona il pagamento degli influencer')}.</p>

          <h2 id="categorie" className={`mt-14 ${H2A}`}>Quali sono le categorie di influencer italiani?</h2>
          <p className={PA}>Su Influencee le categorie sono {CATEGORIES.length}. Ognuna ha la sua pagina con i creator, i costi e le domande più frequenti.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {CATEGORIES.map((k) => <a key={k.slug} href={`#/${k.slug}/`} className="rounded-full bg-white px-4 py-2 text-[15px] font-medium text-ink ring-1 ring-line hover:ring-brand">{cap(catPl(k))}</a>)}
          </div>
          <p className={PA}>Per farti un’idea dei profili più seguiti: {art('i-10-fashion-influencer-piu-seguiti-su-instagram', 'i fashion influencer più seguiti su Instagram')}, {art('i-10-food-influencer-piu-popolari-su-tiktok', 'i food influencer più popolari su TikTok')}, {art('i-migliori-beauty-influencer-su-instagram', 'le migliori beauty influencer')} e {art('i-migliori-tech-influencer-da-seguire-su-youtube', 'i tech influencer da seguire su YouTube')}. Se parti da zero, leggi {art('influencer-marketing-cose-come-funziona', 'cos’è l’influencer marketing e come funziona')}; per negozi e locali, la guida agli {art('local-influencer-marketing-per-promuovere-le-imprese-locali', 'influencer per attività locali')}.</p>
        </article>
      </Container>
    </Section>
  );
}

function ItaliansHub() {
  const st = ITALY_STATS;
  return (
    <>
      <HeroReels crumbs={<CrumbsDark items={[{ label: 'Influencer italiani' }]} />} eyebrow={`Italia · dati dell’app al ${dataIt(st.data)}`} reels={[]} title={`Influencer italiani:\n*${eurN(st.n)} creator in 20 regioni*`} lead="Chi sono, in quali regioni vivono, quanto costano e come contattarli: la guida agli influencer italiani con i numeri dell’app Influencee." actions={<><Button href="#creator">Cerca tra i creator</Button><Button href="#lead-creator_hub" variant="secondary">Ricevi gratis una selezione</Button></>}>
        <CityNumbers st={st} place="Italia" prep="in" />
      </HeroReels>
      <CreatorDirectory title={'Tutti i creator italiani\n*su Influencee*'} lead="Cerca per nome o città e filtra per categoria, regione e fascia di follower. Apri il profilo per vedere dati e costo medio." />
      <ItalyArticle />
      <ToolLead tool="creator_hub" context="Hub influencer italiani" tone="white" eyebrow="Selezione gratuita" title={'Ti mandiamo i creator\n*adatti alla tua campagna*'} lead="Dicci categoria, zona e budget: il team ti propone una prima selezione di creator italiani." bullets={['Creator italiani per categoria e città', 'Prezzo indicativo di ogni profilo', 'Nessun impegno']} cta="Ricevi la selezione" />
      <FaqSeo tone="paper" items={italyFaq()} />
      <CtaDual />
    </>
  );
}
const eurN = (v: number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // 2.241

/** «un/uno food influencer», «i/gli sport influencer»: articolo giusto in italiano (s+consonante, z, vocale). */
function catOne(k: { short: string; slug: string }) {
  if (CAT_STORY[k.slug]) return CAT_STORY[k.slug].one;
  if (k.slug === 'entrepreneur-influencers') return 'un imprenditore influencer';
  const w = k.short.toLowerCase();
  return `${/^(s[^aeiou]|z|gn|ps|x|y)/.test(w) ? 'uno' : 'un'} ${w} influencer`;
}
function catMany(k: { short: string; slug: string }) {
  if (CAT_STORY[k.slug]) return CAT_STORY[k.slug].many;
  const w = k.short.toLowerCase();
  return `${/^(s[^aeiou]|z|gn|ps|x|y|[aeiou])/.test(w) ? 'gli' : 'i'} ${w} influencer`;
}

/** «food influencer», «mamme influencer», «fotografi e artisti influencer» (senza articolo) */
const catPl = (k: { short: string; slug: string }) => CAT_STORY[k.slug]?.pl ?? `${k.short.toLowerCase()} influencer`;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** description: taglia a fine parola, mai a metà */
const cut = (t: string, n = 155) => (t.length <= n ? t : `${t.slice(0, n - 1).replace(/[\s,;:]+\S*$/, '')}…`);
/** reel dei casi studio più vicini alla categoria, prima degli altri */
const CAT_REELS: Record<string, string[]> = { 'food-influencers': ['Food'], 'fitness-influencers': ['Fitness'], 'sport-influencers': ['Fitness'], 'health-influencers': ['Salute', 'Fitness'], 'beauty-influencers': ['Beauty'], 'home-influencers': ['Casa'], 'mom-influencers': ['Casa', 'Food'], 'lifestyle-influencers': ['Food', 'Beauty', 'Casa'], 'wedding-influencers': ['Eventi', 'Beauty'], 'entrepreneur-influencers': ['Servizi', 'Eventi'], 'finanza-influencers': ['Servizi'] };
const catReels = (slug: string) => {
  const want = CAT_REELS[slug];
  if (!want) return REELS;
  return [...REELS.filter((r) => want.includes(r.sector)), ...REELS.filter((r) => !want.includes(r.sector))];
};

const catFaq = (k: { short: string; slug: string }): QA[] => [
  ...(CAT_STORY[k.slug]?.faq ?? []),
  { q: `Quanto costa ${catOne(k)}?`, a: 'Dipende da fascia di follower, formato e diritti d’uso. Molti creator indicano nella scheda un prezzo indicativo per reel, storia e post; il compenso finale si concorda nella collaborazione, anche in cambio merce o affiliazione.' },
  { q: CAT_STORY[k.slug] ? `Come contattare ${catMany(k)}?` : `Come contattare ${k.short.toLowerCase()} influencer italiani?`, a: 'Su influencee li inviti a una campagna o pubblichi un annuncio a cui si candidano. Con Premium vedi anche i contatti dei creator che li hanno resi disponibili.' },
  FAQ.brand[0],
];
/** pagine categoria collegate a una città o regione, con il nome giusto */
const sectorLinks = (slugs: string[], place: string, prep: string) =>
  slugs.map((slug) => {
    const k = CATEGORIES.find((x) => x.slug === slug) ?? SUBCATEGORIES.find((x) => x.slug === slug)!;
    return { label: cap(catPl(k)), text: `Per ${SECTOR[slug]} ${prep} ${place}`, href: `#/${slug}/` };
  });
const sectorNames = (slugs: string[]) => {
  const n = slugs.map((x) => SECTOR[x]);
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}` : n[0];
};
/** domanda locale: quali creator cercare in quella zona */
const localFaq = (place: string, prep: string, slugs: string[]): QA => ({
  q: `Quali creator cercare per una campagna ${prep} ${place}?`,
  a: `${cap(prep)} ${place} funzionano bene soprattutto le campagne per ${sectorNames(slugs)}. Parti dalla categoria del tuo settore e filtra per città e fascia di follower: per un’attività locale rendono di più nano e micro influencer che vivono in zona, perché il loro pubblico può venire davvero da te.`,
});
const eur = (v: number) => `${String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} €`; // 3.550 € (it-IT da solo non separa le migliaia sotto 10.000)
const pct = (v: number) => `${v.toLocaleString('it-IT')}%`;
const placeFaq = (place: string, region: boolean | string = false): QA[] => { const pp = region ? (typeof region === 'string' ? region : 'in') : 'a'; return [
  { q: `Quanto costa un influencer ${pp} ${place}?`, a: `Dipende da fascia di follower, formato e diritti d’uso. In Italia un post Instagram costa in media circa ${eur(MARKET.costIG[0].v)} per un nano influencer, ${eur(MARKET.costIG[1].v)} per un micro e ${eur(MARKET.costIG[2].v)} per un mid (DeRev). Per un’attività ${region ? 'in' : 'di'} ${place} bastano spesso nano e micro influencer della zona, anche con ospitalità o cambio merce.` },
  { q: `Come trovare micro influencer ${pp} ${place}?`, a: `Su Influencee filtri i creator per ${region ? `provincia e comune della regione ${place}` : `comune (${place})`}, categoria e fascia di follower, e vedi engagement e pubblico prima di contattarli. In alternativa pubblichi un annuncio gratuito e i creator della zona si candidano. Controlla che il pubblico sia davvero locale: negli Insights la città principale dei follower dovrebbe essere ${region ? `una città della regione ${place}` : `${place} o la sua provincia`}.` },
  { q: 'Meglio un influencer locale o nazionale?', a: 'Per un negozio, un ristorante o un evento conviene un creator locale: il suo pubblico può davvero venire da te. Per un e-commerce nazionale conta di più la categoria.' },
  FAQ.brand[2],
]; };

function SubCategoryRow({ parent, current }: { parent: string; current?: string }) {
  const p = CATEGORIES.find((x) => x.slug === parent)!;
  const list = [{ slug: p.slug, short: p.short, lead: `Tutti i creator ${p.name.toLowerCase()}` }, ...subcategoriesOf(parent).map((x) => ({ slug: x.slug, short: x.short, lead: x.lead }))];
  if (list.length < 2) return null;
  return (
    <Related title={`${p.short} influencer\n*per specialità*`} links={list.filter((x) => x.slug !== current).map((x) => ({ label: `${x.short} influencer`, text: x.lead, href: `#/${x.slug}/` }))} />
  );
}

function CategoryPage({ slug }: { slug: string }) {
  const sub = SUBCATEGORIES.find((x) => x.slug === slug);
  const k = sub ?? CATEGORIES.find((x) => x.slug === slug)!;
  const parent = sub ? CATEGORIES.find((x) => x.slug === sub.parent)! : undefined;
  const cats = sub?.fill ? [...k.wp, ...sub.fill] : k.wp;
  const story = sub ? SUB_STORY[sub.slug] : undefined; // testi della vecchia pagina che si posizionano
  const cs = CAT_STORY[k.slug]; // testi propri delle 18 categorie
  const listLead = sub?.fill
    ? `I creator con l’etichetta ${k.name} e i profili ${sub.fill.join(', ')} adatti ai brand ${k.name.toLowerCase()}: apri il profilo o filtra per fascia di follower nella piattaforma.`
    : `Alcuni dei creator ${k.name.toLowerCase()} presenti nel sito: apri il profilo o cercane altri con i filtri della piattaforma.`;
  return (
    <>
      <HeroReels crumbs={<CrumbsDark items={[{ label: 'Influencer italiani', href: '#/influencer-italiani/' }, ...(parent ? [{ label: `${parent.short} influencer`, href: `#/${parent.slug}/` }] : []), { label: `${k.short} influencer` }]} />} eyebrow={story ? story.h1 : k.name} title={cs ? cs.h1 : `${k.short} influencer\n*italiani*`} reels={catReels(k.slug)} lead={story ? story.hero : `${k.lead} Cercali per città e fascia di follower e lancia la tua campagna.`} actions={<><Button href={APP.brand}>Cerca creator {k.short}</Button><Button href={APP.creator} variant="secondary">Sei un creator {k.short}? Iscriviti</Button></>} />
      {cs ? <AnswerBox q={cs.q} a={cs.breve} points={cs.points} /> : <AnswerBox q={`Come scegliere ${catOne(k)}?`} a={`Guarda tre cose: la coerenza dei contenuti con il tuo prodotto, l’engagement confrontato con quello della stessa fascia di follower e la zona del pubblico se la campagna è locale. Su influencee filtri i creator della categoria ${k.name} per città, fascia e tipo, e in ogni scheda vedi numeri, crescita e brand con cui hanno già collaborato.`} />}
      {cats.length > 0 && <CreatorList title={`${cap(catPl(k))}\n*italiani su Influencee*`} lead={listLead} filter={{ cat: cats, limit: 12 }} />}
      {(story || cs) && (
        <Prose
          tone="paper"
          blocks={
            cs
              ? [
                  { h: cs.brand.h, p: [cs.brand.intro], list: cs.brand.list },
                  { h: cs.formati.h, p: [cs.formati.p] },
                  { h: cs.scegliere.h, p: [cs.scegliere.p] },
                  { h: cs.costo.h, p: [cs.costo.p] },
                ]
              : [
                  { h: story!.h2, p: [story!.intro] },
                  { h: story!.perche.h, p: [story!.perche.intro], list: story!.perche.list },
                  { h: story!.come.h, p: [story!.come.p] },
                  { h: story!.costo.h, p: [story!.costo.p] },
                ]
          }
          aside={
            <div className="rounded-[28px] bg-ink p-7 text-white sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-acid">Calcolatore gratuito</p>
              <p className="mt-3 font-heading text-2xl font-semibold tracking-[-0.02em]">Quanto costa {catOne(k)}?</p>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">Scegli piattaforma, fascia di follower e tipo di contenuto: ottieni una stima del compenso in pochi secondi.</p>
              <div className="mt-6 flex flex-col gap-3">
                <Button href="#/social-media-tool/costo-influencer/">Calcola il costo</Button>
                <Button href="#/preventivo-campagne/" variant="secondary">Preventivo della campagna</Button>
              </div>
            </div>
          }
        />
      )}
      <SubCategoryRow parent={parent ? parent.slug : k.slug} current={k.slug} />
      <ToolLead tool="creator_categoria" context={`Categoria: ${k.name}`} eyebrow="Selezione gratuita" title={`Ti mandiamo ${catMany(k)}\n*adatti alla tua campagna*`} lead="Dicci prodotto e budget: il team ti propone una prima selezione di creator della categoria, con prezzo indicativo." bullets={[`Creator ${k.name.toLowerCase()} italiani`, 'Prezzo indicativo di ogni profilo', 'Nessun impegno']} cta="Ricevi la selezione" />
      <FeatureSplit items={[{ ...F.ricerca, title: `Trova creator ${k.name.toLowerCase()} con i filtri giusti` }, F.campagne]} />
      <CategoryGrid exclude={k.slug} title={'Altre\n*categorie*'} />
      <PreventivoBand page="categoria" origin={`Categoria: ${k.name}`} sector={k.name} tone="paper" title={`Campagna con ${catPl(k)}?\n*Calcola il preventivo*`} lead={`Scegli quanti creator ${k.name.toLowerCase()} ti servono e vedi subito la stima con il nostro listino. Il team sceglie i profili con te, segue i contenuti e misura i risultati.`} />
      <FaqSeo items={catFaq(k)} />
      <CtaDual />
    </>
  );
}

/** Città con la pagina «Lavoro content creator» del plugin Annunci (wp-plugin/influencee-annunci/includes/citta.php). */
const JOB_CITIES = ['milano', 'roma', 'torino', 'napoli', 'bologna', 'firenze'];

/** «25 nano, 20 micro, 6 mid e 4 macro influencer»: le fasce a zero non si scrivono. */
const fasce = (st: CityStats) => {
  const l = ([[st.nano, 'nano'], [st.micro, 'micro'], [st.mid, 'mid'], [st.macro, 'macro']] as [number, string][]).filter(([v]) => v > 0).map(([v, t]) => `${v} ${t}`);
  return `${l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0]} influencer`;
};

/** Numeri della città nella hero: testo vero (citabile da Google e dalle AI), con la fonte dichiarata. */
function CityNumbers({ st, place, prep = 'di' }: { st: CityStats; place: string; prep?: string }) {
  const items: [string, string][] = [
    [eurN(st.n), `creator ${prep} ${place} nell’app`],
    [eurN(st.nano + st.micro), 'nano e micro influencer'],
    [migliaia(st.mediana), 'follower, la mediana'],
    [migliaia(st.max), 'il profilo più seguito'],
  ];
  return (
    <div className="mx-auto max-w-3xl">
      <dl className="grid grid-cols-2 gap-3 text-left sm:grid-cols-4">
        {items.map(([v, l]) => (
          <div key={l} className="rounded-2xl bg-white/[0.06] px-4 py-4 ring-1 ring-white/10">
            <dt className="sr-only">{l}</dt>
            <dd className="font-heading text-2xl font-semibold tracking-tight text-acid sm:text-3xl">{v}</dd>
            <dd className="mt-1 text-[13px] leading-snug text-white/65">{l}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[13px] text-white/50">Follower dichiarati dai creator ({st.senza} profili sono sotto i 1.000 follower o non hanno ancora il numero). <a href={APP.creator} className="underline decoration-white/30 underline-offset-4 hover:text-white">Sei un creator {prep === 'di' ? 'di' : `che vive ${prep}`} {place}? Iscriviti</a></p>
    </div>
  );
}

/** Dati utili della zona al posto dei riquadri decorativi: leggibili da Google e dai motori AI. */
function PlaceFacts({ place, prep, sectors }: { place: string; prep: string; sectors: string[] }) {
  const rows: [string, string][] = [
    ['Settori che funzionano', cap(sectorNames(sectors.slice(0, 3)))],
    ['Creator da cercare', `Nano (1–10 mila follower) e micro (10–50 mila) che vivono ${prep} ${place}`],
    ['Costo medio di un post Instagram', `${eur(MARKET.costIG[0].v)} nano · ${eur(MARKET.costIG[1].v)} micro · ${eur(MARKET.costIG[2].v)} mid (DeRev, media Italia)`],
    ['Engagement medio su Instagram', `${pct(MARKET.erIG[1].v)} micro · ${pct(MARKET.erIG[3].v)} macro (DeRev 2026)`],
    ['Compenso per attività locali', 'Denaro, ospitalità o cambio merce, concordati per iscritto'],
    ['Obbligo di legge', 'Contenuti pagati segnalati con #adv o «Partnership a pagamento» (linee guida AGCOM e Digital Chart IAP)'],
  ];
  return (
    <div className="overflow-hidden rounded-[28px] bg-white ring-1 ring-line">
      <p className="border-b border-line px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">Influencer {prep} {place}: i dati utili</p>
      <table className="w-full text-left text-[15px]">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-line last:border-0 align-top">
              <th scope="row" className="w-[42%] px-6 py-3.5 font-semibold text-ink">{k}</th>
              <td className="px-6 py-3.5 text-ink/75">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Articoli del blog da collegare alla pagina di una zona: costi, campagne locali e la guida del settore più forte. */
const SECTOR_GUIDE: Record<string, { label: string; text: string; path: string }> = {
  'food-influencers': { label: 'Food influencer su TikTok', text: 'I più seguiti e come sceglierli', path: '/i-10-food-influencer-piu-popolari-su-tiktok/' },
  'fashion-influencers': { label: 'Fashion influencer italiani', text: 'I più seguiti su Instagram', path: '/i-10-fashion-influencer-piu-seguiti-su-instagram/' },
  'beauty-influencers': { label: 'Beauty influencer italiane', text: 'Chi scegliere per il tuo brand', path: '/i-migliori-beauty-influencer-su-instagram/' },
  'tech-influencers': { label: 'YouTuber tech italiani', text: 'Chi seguire e chi scegliere', path: '/i-migliori-tech-influencer-da-seguire-su-youtube/' },
};
function placeGuides(sectors: string[]) {
  const g = sectors.map((x) => SECTOR_GUIDE[x]).find(Boolean);
  return [
    { label: 'Influencer per attività locali', text: 'Come trovarli e cosa proporre', href: `${SITE.url}/local-influencer-marketing-per-promuovere-le-imprese-locali/` },
    { label: 'Quanto costa un influencer', text: 'Costi per fascia e come calcolarli', href: `${SITE.url}/come-calcolare-il-costo-degli-influencer/` },
    { label: 'Come impostare la collaborazione', text: 'Brief, contratto e regole', href: `${SITE.url}/come-impostare-una-collaborazione-con-gli-influencer/` },
    g ? { label: g.label, text: g.text, href: SITE.url + g.path } : { label: 'Come pagare un influencer', text: 'Compensi, fattura e tempi', href: `${SITE.url}/come-funziona-il-pagamento-degli-influencer/` },
  ];
}

/* ─── Pagina regione «ad articolo»: creator subito, poi una guida in una colonna con titoli a domanda ─── */
const H2A = 'scroll-mt-28 font-heading text-[28px] font-semibold leading-tight tracking-[-0.03em] sm:text-[34px]';
const PA = 'mt-4 text-[17px] leading-[1.7] text-ink/80';
const LA = 'font-semibold text-ink underline decoration-brand/40 underline-offset-4 hover:decoration-brand';
function ArtTable({ head, rows, note }: { head: string[]; rows: React.ReactNode[][]; note?: string }) {
  return (
    <figure className="mt-6 overflow-hidden rounded-3xl bg-white ring-1 ring-line">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] text-left text-[15px]">
          <thead className="bg-paper text-[12px] font-semibold uppercase tracking-[0.1em] text-ink/60">
            <tr>{head.map((h) => <th key={h} scope="col" className="px-5 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line">
                {r.map((c, j) => (j === 0 ? <th key={j} scope="row" className="px-5 py-3 font-semibold text-ink">{c}</th> : <td key={j} className="px-5 py-3 text-ink/75">{c}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <figcaption className="border-t border-line px-5 py-3 text-[13px] text-mute">{note}</figcaption>}
    </figure>
  );
}
/** «in Veneto», «nelle Marche» */
const regPrep = (r: { slug: string }) => (r.slug === 'marche' ? 'nelle' : r.slug === 'lazio' ? 'nel' : 'in');
const SINGOLARE: Record<string, string> = { liguri: 'ligure', laziali: 'laziale' };
function PlaceArticle({ r, ct, st }: { r: (typeof REGIONS)[number]; ct?: (typeof REGIONS)[number]['cities'][number]; st: CityStats }) {
  const name = ct ? ct.name : r.name;
  const loc = ct ? CITY_LOCAL[ct.slug] : REGION_LOCAL[r.slug];
  const prov = ct ? undefined : REGION_PROV[r.slug];
  const inn = ct ? `a ${name}` : `${regPrep(r)} ${name}`; // «a Milano», «in Veneto», «nelle Marche»
  const di = ct ? `di ${name}` : REGION_DI[r.slug] ?? `in ${name}`; // «di Milano», «del Veneto»
  const demRaw = (ct ?? r).demonym;
  const dem = demRaw ?? di; // «milanesi», «veneti»
  const dem1 = demRaw ? (SINGOLARE[demRaw] ?? demRaw.replace(/schi$/, 'sco').replace(/esi$/, 'ese').replace(/i$/, 'o')) : di; // singolare
  const lead = ct ? 'creator_citta' : 'creator_regione';
  const idee = IDEE[ct ? ct.slug : r.slug];
  const others = ct ? r.cities.filter((x) => x.slug !== ct.slug) : r.cities;
  const top = prov ? prov.slice(0, 3) : [];
  const href = (x: { city?: string; name: string }) => { const c = r.cities.find((y) => y.slug === x.city) ?? r.cities.find((y) => y.name === x.name); return c ? `#${cityPath(r, c)}` : undefined; };
  const art = (slug: string, text: string) => <a className={LA} href={`${SITE.url}/${slug}/`}>{text}</a>;
  const guide = loc.s.map((x) => SECTOR_GUIDE[x]).filter(Boolean);
  const toc: [string, string][] = [
    ['quanti', prov ? 'Quanti sono e in quali province' : 'Quanti sono'],
    ['dove', `Dove trovarli`],
    ['contatto', `Come contattarli`],
    ['costo', `Quanto costano`],
    ['settori', `Per quali campagne funzionano`],
  ];
  return (
    <Section tone="paper">
      <Container>
        <article className="mx-auto max-w-[760px]">
          <p className="rounded-3xl bg-white p-6 text-[17px] leading-[1.7] text-ink/85 ring-1 ring-line">
            <strong className="font-semibold text-ink">In breve.</strong> Su Influencee ci sono {st.n} creator che vivono {inn}: {fasce(st)}. {prov ? `La provincia con più profili è ${top[0].name} (${top[0].n})${top[2] ? `, poi ${top[1].name} (${top[1].n}) e ${top[2].name} (${top[2].n})` : top[1] ? `, poi ${top[1].name} (${top[1].n})` : ''}.` : `La mediana è ${migliaia(st.mediana)} follower e il profilo più seguito ne dichiara ${migliaia(st.max)}.`} Per un’attività locale bastano di solito nano e micro influencer della zona: un post Instagram costa in media {eur(MARKET.costIG[0].v)} per un nano e {eur(MARKET.costIG[1].v)} per un micro.
          </p>
          <nav aria-label="In questa pagina" className="mt-5 rounded-3xl bg-white p-6 ring-1 ring-line">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">In questa pagina</p>
            <ol className="mt-4 grid gap-x-8 gap-y-2.5 text-[15px] sm:grid-cols-2">
              {toc.map(([id, l], n) => <li key={id}><a href={`#${id}`} data-toc className="text-ink/80 hover:text-brand"><span className="mr-2 text-ink/40">{n + 1}.</span>{l}</a></li>)}
            </ol>
          </nav>

          <h2 id="quanti" className={`mt-14 ${H2A}`}>Quanti influencer ci sono {inn}?</h2>
          <p className={PA}>Al {dataIt(st.data)} i creator iscritti a Influencee con residenza {inn} sono {st.n}. Di questi, {st.nano + st.micro} sono nano e micro influencer (da 1.000 a 50 mila follower), {st.mid} {st.mid === 1 ? 'è' : 'sono'} mid (da 50 a 250 mila){st.macro ? ` e ${st.macro} ${st.macro === 1 ? 'supera' : 'superano'} i 250 mila follower` : ', nessuno supera i 250 mila'}. La mediana è {migliaia(st.mediana)} follower: metà dei profili sta sopra, metà sotto.</p>
          {prov ? (
            <>
              <p className={PA}>{top[2] && prov.length > 3 ? `I creator non sono distribuiti in modo uniforme: ${top[0].name}, ${top[1].name} e ${top[2].name} raccolgono da sole ${top[0].n + top[1].n + top[2].n} profili su ${st.n}.` : `La provincia con più creator è ${top[0].name}, con ${top[0].n} profili su ${st.n}.`} Se la tua attività è in una provincia con pochi creator, conviene allargare la ricerca a quelle vicine. Perché i profili piccoli rendono di più per un’attività locale lo spiega la guida su {art('come-il-marketing-dei-micro-influencer-condiziona-il-comportamento-dacquisto-dei-consumatori', 'come i micro influencer condizionano gli acquisti')}.</p>
              <ArtTable
                head={['Provincia', 'Creator', 'Nano e micro', 'Mid e macro']}
                rows={prov.map((x) => [href(x) ? <a href={href(x)} className={LA}>{x.name}</a> : x.name, x.n, x.nm, x.big])}
                note={`Fonte: app Influencee, ${dataIt(st.data)}. Follower dichiarati dai creator; ${st.senza} profili sono sotto i 1.000 follower o non hanno ancora il numero.`}
              />
            </>
          ) : (
            <p className={PA}>Il conto riguarda chi ha indicato {name} come comune di residenza: i creator dei comuni vicini compaiono nella pagina {r.cities.length > 1 ? 'della loro città o ' : ''}della regione, <a className={LA} href={`#${regionPath(r)}`}>influencer in {r.name}</a>. Se in città non trovi il profilo giusto per la tua categoria, allarga la ricerca alla provincia. Perché i profili piccoli rendono di più per un’attività locale lo spiega la guida su {art('come-il-marketing-dei-micro-influencer-condiziona-il-comportamento-dacquisto-dei-consumatori', 'come i micro influencer condizionano gli acquisti')}.</p>
          )}

          <h2 id="dove" className={`mt-14 ${H2A}`}>Dove trovare influencer {ct ? inn : di}?</h2>
          <p className={PA}>Ci sono tre strade, e spesso conviene usarne due insieme. La più veloce è una piattaforma che conosce la residenza dei creator; la più lenta è la ricerca a mano sui social, che però costa zero.</p>
          <ul className="mt-5 space-y-4">
            {[
              ['Ricerca per comune su Influencee', `La posizione dei creator segue i comuni ISTAT: filtri per ${ct ? `città (${name})` : `provincia o città ${di}`}, categoria e fascia di follower, e apri la scheda di ogni profilo prima di scrivergli.`],
              ['Annuncio gratuito', `Descrivi attività, compenso e scadenza: i creator ${dem} interessati si candidano e tu scegli tra profili che hanno già detto di sì.`],
              ['Ricerca a mano su Instagram e TikTok', `Cerca i luoghi (geotag di città, locali, eventi) e gli hashtag della zona. Funziona, ma devi verificare da solo che il pubblico sia davvero locale: chiedi lo screenshot degli Insights con le città principali dei follower.`],
            ].map(([t, x]) => (
              <li key={t} className="flex gap-3 text-[17px] leading-[1.7] text-ink/80"><span aria-hidden className="mt-3 h-2 w-2 shrink-0 rounded-full bg-brand" /><span><strong className="font-semibold text-ink">{t}.</strong> {x}</span></li>
            ))}
          </ul>
          <p className={PA}>Per scegliere tra i profili trovati usa i criteri di {art('come-trovare-un-influencer-del-brand-per-promuovere-la-propria-attivita', 'come trovare influencer per il brand')} e controlla il seguito con la guida per {art('followe-instagram-fake-follower', 'scovare i fake follower su Instagram')}. Se hai più punti vendita, leggi anche {art('guida-alla-pianificazione-content-creator-geolocalizzati-per-retail-nel-2026', 'come pianificare i creator geolocalizzati per il retail')}.</p>
          <div className="mt-10 flex flex-col gap-5 rounded-3xl bg-ink p-7 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-acid">Selezione gratuita</p>
              <p className="mt-2 font-heading text-xl font-semibold tracking-[-0.02em]">Ti mandiamo noi i creator {dem} adatti</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/70">Dicci attività e budget: ricevi una prima selezione con prezzo indicativo.</p>
            </div>
            <div className="shrink-0"><Button href={`#lead-${lead}`}>Ricevi la selezione</Button></div>
          </div>

          <h2 id="contatto" className={`mt-14 ${H2A}`}>Come contattare un influencer {dem1}?</h2>
          <p className={PA}>Scrivi un messaggio breve e concreto: chi sei, cosa proponi, cosa offri in cambio e entro quando. I creator ricevono molte richieste vaghe; quelle con compenso e date chiare ottengono risposta.</p>
          <ol className="mt-5 space-y-4">
            {[
              ['Prepara il brief', 'Prodotto o locale, obiettivo, numero e formato dei contenuti (reel, storie, post), date e compenso: denaro, ospitalità o cambio merce.'],
              ['Contatta dalla piattaforma o in direct', 'Su Influencee scrivi al creator dalla sua scheda; sui social usa i messaggi diretti o la mail in biografia, mai i commenti.'],
              ['Metti tutto per iscritto', 'Contenuti, tempi, compenso e diritti d’uso vanno in un accordo scritto. Su Influencee il contratto nasce dai termini che avete accettato.'],
              ['Segnala la pubblicità', 'I contenuti pagati, anche con un pranzo o un prodotto, vanno indicati con #adv o «Partnership a pagamento» (linee guida AGCOM e Digital Chart IAP).'],
            ].map(([t, x], i) => (
              <li key={t} className="flex gap-4 text-[17px] leading-[1.7] text-ink/80"><span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-white">{i + 1}</span><span><strong className="font-semibold text-ink">{t}.</strong> {x}</span></li>
            ))}
          </ol>
          <p className={PA}>Per i dettagli leggi <a className={LA} href={`${SITE.url}/come-impostare-una-collaborazione-con-gli-influencer/`}>come impostare una collaborazione con gli influencer</a> e {art('come-ottenere-il-massimo-dalla-collaborazione-con-un-influencer', 'come ottenere il massimo dalla collaborazione')}. Su compensi, fattura e tempi c’è la guida su {art('come-funziona-il-pagamento-degli-influencer', 'come funziona il pagamento degli influencer')}.</p>

          <h2 id="costo" className={`mt-14 ${H2A}`}>Quanto costa un influencer {inn}?</h2>
          <p className={PA}>Il prezzo dipende dalla fascia di follower, dal formato e dai diritti d’uso, non dalla {ct ? 'città' : 'regione'}: un creator {dem1} costa quanto un collega di pari seguito nel resto d’Italia. Per un post Instagram le medie italiane sono queste.</p>
          <ArtTable
            head={['Fascia', 'Follower', 'Costo medio di un post', `Creator ${inn}`]}
            rows={[
              ['Nano', '1.000 – 10 mila', eur(MARKET.costIG[0].v), st.nano],
              ['Micro', '10 – 50 mila', eur(MARKET.costIG[1].v), st.micro],
              ['Mid', '50 – 250 mila', eur(MARKET.costIG[2].v), st.mid],
            ]}
            note="Costi: DeRev, media Italia per un post Instagram. Numero di creator: app Influencee."
          />
          <p className={PA}>Ristoranti, negozi e strutture ricettive lavorano spesso con ospitalità o cambio merce al posto del compenso in denaro, soprattutto con i nano influencer. Per una stima sul tuo caso usa il <a className={LA} href="#/social-media-tool/costo-influencer/">calcolatore del costo di un influencer</a> oppure leggi <a className={LA} href={`${SITE.url}/come-calcolare-il-costo-degli-influencer/`}>come si calcola il costo</a>. Se il budget copre più canali, vedi {art('come-calcolare-il-costo-di-una-campagna-social-guida-2026', 'come calcolare il costo di una campagna social')}.</p>

          <h2 id="settori" className={`mt-14 ${H2A}`}>Per quali campagne funzionano gli influencer {dem}?</h2>
          <p className={PA}>{loc.t}</p>
          {idee && (
            <ul className="mt-5 space-y-4">
              {idee.map((li) => (
                <li key={li.t} className="flex gap-3 text-[17px] leading-[1.7] text-ink/80"><span aria-hidden className="mt-3 h-2 w-2 shrink-0 rounded-full bg-brand" /><span><strong className="font-semibold text-ink">{li.t}:</strong> {li.x}</span></li>
              ))}
            </ul>
          )}
          <p className={PA}>Le categorie più richieste {ct ? 'in città' : 'in regione'}: {sectorLinks(loc.s, name, ct ? 'a' : regPrep(r)).map((l, i, all) => (<React.Fragment key={l.href}>{i > 0 && (i === all.length - 1 ? ' e ' : ', ')}<a className={LA} href={l.href}>{l.label.toLowerCase()}</a></React.Fragment>))}. Per negozi e locali vale la guida agli <a className={LA} href={`${SITE.url}/local-influencer-marketing-per-promuovere-le-imprese-locali/`}>influencer per attività locali</a>.</p>
          <p className={PA}>{guide.map((g) => (<React.Fragment key={g.path}>Per farti un’idea dei profili: <a className={LA} href={SITE.url + g.path}>{g.label.toLowerCase()}</a>. </React.Fragment>)).slice(0, 2)}Se vendi online e ti servono video da usare sui tuoi canali, leggi {art('ecommerce-i-vantaggi-della-user-generated-content', 'i vantaggi degli UGC per l’e-commerce')}; se parti da zero, {art('influencer-marketing-cose-come-funziona', 'cos’è l’influencer marketing e come funziona')}.</p>

          {others.length > 0 && (
            <>
              <h2 className={`mt-14 ${H2A}`}>{ct ? `Influencer nelle altre città ${REGION_DI[r.slug] ?? `in ${r.name}`}` : `Influencer nelle città ${di}`}</h2>
              <p className={PA}>Ogni città ha la sua pagina, con i creator che ci vivono.{ct && <> La pagina della regione è <a className={LA} href={`#${regionPath(r)}`}>influencer in {r.name}</a>.</>}{ct && JOB_CITIES.includes(ct.slug) && <> Sei un creator? Guarda le <a className={LA} href={`#/offerte-lavoro-influencer/content-creator-${ct.slug}/`}>offerte di lavoro per content creator a {name}</a>.</>}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {others.map((c) => <a key={c.slug} href={`#${cityPath(r, c)}`} className="rounded-full bg-white px-4 py-2 text-[15px] font-medium text-ink ring-1 ring-line hover:ring-brand">Influencer {c.name}</a>)}
              </div>
            </>
          )}
        </article>

      </Container>
    </Section>
  );
}

function RegionPage({ region, city }: { region: string; city?: string }) {
  const r = REGIONS.find((x) => x.slug === region)!;
  const ct = city ? r.cities.find((x) => x.slug === city)! : undefined;
  const place = ct ? ct.name : r.name;
  const crumbs: Crumb[] = [{ label: 'Influencer italiani', href: '#/influencer-italiani/' }, { label: `Influencer ${r.name}`, href: ct ? `#${regionPath(r)}` : undefined }];
  if (ct) crumbs.push({ label: `Influencer ${ct.name}` });
  const loc = ct ? CITY_LOCAL[ct.slug] : REGION_LOCAL[r.slug];
  const prep = ct ? 'a' : regPrep(r);
  const siblings = ct ? r.cities.filter((x) => x.slug !== ct.slug).slice(0, 8) : [];
  const st = ct ? CITY_STATS[ct.slug] : REGION_STATS[r.slug];
  const di = ct ? 'di' : regPrep(r);
  if (st) {
    const dm = (ct ?? r).demonym ?? (ct ? `di ${place}` : `${prep} ${place}`);
    const lead = ct ? 'creator_citta' : 'creator_regione';
    return (
      <>
        <HeroReels crumbs={<CrumbsDark items={crumbs} />} eyebrow={`${ct ? r.name : 'Regione'} · dati dell’app al ${dataIt(st.data)}`} reels={[]} title={`Influencer ${prep} ${place}:\n*${st.n} creator ${(ct ?? r).demonym ?? (ct ? 'della città' : 'della regione')}*`} lead={`Chi sono, ${ct ? 'quanti sono' : 'in quali province vivono'}, quanto costano e come contattarli: la guida agli influencer ${dm} con i numeri dell’app Influencee.`} actions={<><Button href="#creator">Vedi i creator {dm}</Button><Button href={`#lead-${lead}`} variant="secondary">Ricevi gratis una selezione</Button></>}>
          <CityNumbers st={st} place={place} prep={di} />
        </HeroReels>
        <CreatorList title={`Influencer ${dm}\n*su Influencee*`} lead={`Alcuni dei ${st.n} creator che vivono ${prep} ${place}. Apri il profilo per vedere categoria, follower e costo medio.`} filter={ct ? { city: ct.slug, region: r.slug, limit: 12 } : { region: r.slug, limit: 12 }} />
        <PlaceArticle r={r} ct={ct} st={st} />
        <ToolLead tool={lead} context={ct ? `Città: ${ct.name} (${r.name})` : `Regione: ${r.name}`} tone="white" eyebrow="Selezione gratuita" title={`Ti mandiamo i creator ${di} ${place}\n*adatti alla tua campagna*`} lead="Dicci attività e budget: il team ti propone una prima selezione di creator della zona, con prezzo indicativo." bullets={[`Creator ${di} ${place} per la tua categoria`, 'Prezzo indicativo di ogni profilo', 'Nessun impegno']} cta="Ricevi la selezione" />
        <FaqSeo tone="paper" items={[localFaq(place, prep, loc.s), ...placeFaq(place, !ct && prep)]} />
        <CtaDual />
      </>
    );
  }
  return (
    <>
      <HeroReels crumbs={<CrumbsDark items={crumbs} />} eyebrow={ct ? `${r.name}` : 'Regione'} title={ct ? (DEMONYM_FIRST.has(ct.slug) && ct.demonym ? `Influencer ${ct.demonym}:\n*creator di ${place}*` : ct.demonym ? `Influencer a ${place}:\n*i creator ${ct.demonym}*` : `Influencer a *${place}*`) : DEMONYM_FIRST.has(r.slug) && r.demonym ? `Influencer ${r.demonym}:\n*creator in ${place}*` : r.demonym ? `Influencer in ${place}:\n*i creator ${r.demonym}*` : `Influencer in *${place}*`} lead={`Creator ${ct ? 'di ' : 'in '}${place} per campagne locali: ristoranti, negozi, palestre, eventi e aperture. Filtra per categoria e fascia di follower.`} actions={<><Button href={APP.brand}>Cerca creator a {place}</Button><Button href={APP.creator} variant="secondary">Sei di {place}? Iscriviti</Button></>} />
      <AnswerBox q={`Perché lavorare con influencer ${ct ? 'di' : 'in'} ${place}?`} a={`${loc.t} Su Influencee la posizione dei creator segue i comuni ISTAT: cerchi per ${ct ? 'città' : 'provincia e città'}, categoria e fascia di follower.`} visual={<PlaceFacts place={place} prep={prep} sectors={loc.s} />} />
      <CreatorList title={ct ? `Influencer ${ct.demonym ?? `di ${ct.name}`}\n*su Influencee*` : `Influencer ${r.demonym ?? `in ${r.name}`}\n*su Influencee*`} lead={`Creator ${ct ? `di ${ct.name}` : `in ${r.name}`} presenti nel sito. Apri il profilo o cercane altri con i filtri della piattaforma.`} filter={ct ? { city: ct.slug, region: r.slug, limit: 9 } : { region: r.slug, limit: 12 }} />
      <Related title={`Guide per la tua campagna\n*${prep} ${place}*`} links={placeGuides(loc.s)} />
      <Related tone="paper" title={`Influencer ${prep} ${place}\n*per settore*`} links={sectorLinks(loc.s, place, prep)} />
      {IDEE[ct ? ct.slug : r.slug] && (
        <Prose
          blocks={[{ h: `Idee per una campagna con influencer ${prep} ${place}`, p: [`Tre modi in cui le attività ${ct ? `di ${place}` : `della ${place.startsWith('Valle') ? place : `regione ${place}`}`} usano i creator della zona.`], list: IDEE[ct ? ct.slug : r.slug] }]}
          aside={
            <div className="rounded-[28px] bg-ink p-7 text-white sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-acid">Calcolatore gratuito</p>
              <p className="mt-3 font-heading text-2xl font-semibold tracking-[-0.02em]">Quanto costa un influencer {prep} {place}?</p>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">Scegli piattaforma, fascia di follower e tipo di contenuto: ottieni una stima del compenso in pochi secondi.</p>
              <div className="mt-6 flex flex-col gap-3">
                <Button href="#/social-media-tool/costo-influencer/">Calcola il costo</Button>
              </div>
            </div>
          }
        />
      )}
      <ToolLead tool={ct ? 'creator_citta' : 'creator_regione'} context={ct ? `Città: ${ct.name} (${r.name})` : `Regione: ${r.name}`} eyebrow="Selezione gratuita" title={`Ti mandiamo i creator ${ct ? `di ${ct.name}` : `in ${r.name}`}\n*adatti alla tua campagna*`} lead="Dicci attività e budget: il team ti propone una prima selezione di creator della zona, con prezzo indicativo." bullets={[`Creator ${ct ? `di ${ct.name}` : `in ${r.name}`} per la tua categoria`, 'Prezzo indicativo di ogni profilo', 'Nessun impegno']} cta="Ricevi la selezione" />
      <CategoryGrid title={`Influencer ${prep} ${place}\n*per categoria*`} lead="Scegli il settore della tua campagna." />
      {!ct && r.cities.length > 0 && <RegionGrid tone="paper" only={r.slug} title={`Città della\n*regione ${r.name}*`} lead="Apri la pagina della città." />}
      <PreventivoBand page={ct ? 'citta' : 'regione'} origin={ct ? `Città: ${ct.name} (${r.name})` : `Regione: ${r.name}`} city={place} tone="paper" title={`Campagna con influencer ${ct ? 'di' : 'in'} ${place}?\n*Calcola il preventivo*`} lead={`Scegli quanti creator ${ct ? 'di' : 'in'} ${place} ti servono e vedi subito la stima con il nostro listino. Il team sceglie i profili della zona con te, segue i contenuti e misura i risultati.`} />
      {siblings.length > 0 && <Related tone="paper" title={`Altre città\n*della regione ${r.name}*`} links={siblings.map((x) => ({ label: `Influencer ${x.name}`, text: cap(sectorNames(CITY_LOCAL[x.slug].s.slice(0, 2))), href: `#${cityPath(r, x)}` }))} />}
      <FaqSeo items={[localFaq(place, prep, loc.s), ...placeFaq(place, !ct && prep)]} />
      <Related links={[{ label: 'Micro influencer', text: 'Perfetti per le campagne locali', href: '#/micro-influencer/' }, ct && JOB_CITIES.includes(ct.slug) ? { label: `Lavoro content creator ${ct.name}`, text: `Offerte dei brand per creator di ${ct.name}`, href: `#/offerte-lavoro-influencer/content-creator-${ct.slug}/` } : { label: 'Annunci', text: 'Pubblica un annuncio per la tua città', href: '#/offerte-lavoro-influencer/' }, { label: 'Tutte le regioni', text: 'Influencer in tutta Italia', href: '#/influencer-italiani/' }]} />
      <CtaDual />
    </>
  );
}

function CrumbsDark({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Percorso" className="flex flex-wrap items-center justify-center gap-1 text-sm text-white/55">
      {[{ label: 'Home', href: '#/' }, ...items].map((c, i, all) => (
        <span key={c.label} className="flex items-center gap-1">
          {i > 0 && <span className="opacity-60">›</span>}
          {c.href && i < all.length - 1 ? <a href={c.href} className="hover:text-white">{c.label}</a> : <span className="text-white">{c.label}</span>}
        </span>
      ))}
    </nav>
  );
}

/* ─── Contatti ──────────────────────────────────────────────────── */
function Contacts() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Contatti' }]} eyebrow="Contatti" title={'Parliamo della\n*tua campagna*'} lead="Vuoi vedere la piattaforma con il tuo settore o hai bisogno di aiuto per partire? Scrivici su WhatsApp: ti rispondiamo lì, con una persona del team." actions={<><Button href={WHATSAPP.href}>Preventivo su WhatsApp</Button><Button href={APP.brand} variant="secondary">Registrati e prova</Button></>} visual={<CollabMock className="mx-auto max-w-[480px]" />} />
      <ManagedRow />
      <DemoForm />
      <FaqSeo items={[FAQ.piattaforma[0], FAQ.brand[0], FAQ.creator[0]]} />
    </>
  );
}

/* ─── Blog (struttura: gli articoli vengono migrati dal sito attuale) ─ */
/** Articoli che restano sul sito attuale (stesso URL): nell'anteprima puntano a influencee.it. */
const V2_PATHS = new Set(['/come-calcolare-engagement-rate/', '/influencer-italiani/', '/social-media-tool/emoticon-da-copiare/']);
function Blog() {
  const posts = [
    ['Come calcolare l’engagement rate', '/come-calcolare-engagement-rate/', 'Guide'],
    ['Influencer italiani: la guida', '/influencer-italiani/', 'Creator'],
    ['Le migliori app per gestire i follower', '/migliori-app-gestione-follower/', 'Strumenti'],
    ['Follower Instagram gratis: perché evitarli', '/instagram-follower-gratis-perche-evitarli-e-come-crescere-davvero/', 'Guide'],
    ['Emoticon da copiare', '/social-media-tool/emoticon-da-copiare/', 'Strumenti'],
    ['I migliori beauty influencer su Instagram', '/i-migliori-beauty-influencer-su-instagram/', 'Creator'],
  ];
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Blog' }]} eyebrow="Blog" title={'Guide di influencer marketing\n*per brand e creator*'} lead="Articoli pratici su creator, campagne, engagement e strumenti social." actions={<Button href="#/influencer-italiani/">Influencer italiani</Button>} visual={<KitMock className="mx-auto max-w-[480px]" />} />
      <Related title={'Articoli\n*più letti*'} links={posts.map(([t, href, tag]) => ({ label: t, text: tag, href: V2_PATHS.has(href) ? `#${href}` : SITE.url + href }))} />
    </>
  );
}


/* ─── Campagna gestita: preventivo online (ex /preventivo-campagne/) ─ */
const GESTITO_FAQ: QA[] = [
  { q: 'Quanto costa una campagna con influencer gestita dal team?', a: 'Dipende da quanti creator scegli, dalla loro fascia di follower, dal tipo di creator (generici o di nicchia e professionisti) e da quanti contenuti servono. Compila il calcolatore: appena lasci i tuoi dati vedi il preventivo indicativo e il listino, e il team ti manda il preventivo definitivo.' },
  { q: 'Cosa comprende il servizio gestito?', a: 'Il team sceglie i creator con te, prepara brief e termini, contratta il prezzo con i creator, segue consegne e approvazioni e misura i risultati con i link tracciati della piattaforma. Tu approvi creator e contenuti.' },
  { q: 'E per creator con molti follower o VIP?', a: 'Per profili grandi, VIP o campagne con molti creator facciamo un preventivo su misura: indicalo nel calcolatore o scrivici su WhatsApp.' },
  { q: 'Che differenza c’è tra influencer e UGC creator?', a: 'L’influencer pubblica sul suo profilo e porta il tuo prodotto alla sua community: paghi anche la visibilità. L’UGC creator gira video per i tuoi canali e le tue inserzioni senza pubblicarli sul suo profilo: paghi il video, per questo costa meno.' },
  { q: 'Le campagne di più mesi costano meno?', a: 'Sì: con una campagna di più mesi il prezzo con i creator si contratta una volta sola e il costo al mese scende. Nel preventivo trovi la differenza.' },
  { q: 'Meglio un’agenzia o la piattaforma?', a: 'Se hai tempo per scegliere i creator e seguire le consegne, la piattaforma ti basta e non ci sono commissioni sulle collaborazioni. Se preferisci delegare, la campagna la gestisce il team di Influencee come agenzia di influencer marketing.' },
  { q: 'Posso gestire la campagna da solo?', a: 'Sì: con la piattaforma cerchi i creator, pubblichi annunci e gestisci contratti e link tracciati in autonomia, senza commissioni sulle collaborazioni. Il servizio gestito è per chi preferisce delegare.' },
];
function GestitoPage() {
  return (
    <>
      <Section tone="ink" id="preventivo">
        <Container>
          <SectionHeader as="h1" eyebrow="Preventivo campagna con influencer" title={'Quanto costa una campagna con influencer?\n*Calcola il tuo preventivo*'} lead="Il prezzo finale dipende dai creator che scegliamo insieme: per ogni budget costruiamo un progetto e la trattativa con i creator la facciamo noi." />
          <PreventivoWidget page="campagna" origin="Preventivo campagne" variant="full" title="Calcola il tuo preventivo" className="mt-10" />
        </Container>
      </Section>
      <CardGrid tone="white" cols={2} eyebrow="Prima di scegliere" title={'Influencer o UGC:\n*che differenza c’è?*'} lead="Sono due modi diversi di lavorare con i creator, con prezzi diversi." items={[
        { tag: 'Influencer', t: 'Usano la loro community', x: 'L’influencer pubblica il contenuto sul suo profilo: il tuo prodotto arriva ai suoi follower. Paghi il contenuto e la visibilità, per questo il prezzo cresce con i follower e con la nicchia.' },
        { tag: 'UGC creator', t: 'Video per i tuoi canali', x: 'Il creator gira video per i tuoi social e le tue inserzioni, senza pubblicarli sul suo profilo. Sono tanti micro creator, anche non famosi: paghi il video, non la community. Ideale per tenere vivi i tuoi canali ogni mese.' },
      ]} />
      <CardGrid tone="paper" cols={3} eyebrow="Il prezzo" title={'Cosa fa salire\n*il prezzo di un creator*'} lead="Il listino indicativo lo vedi appena compili il calcolatore. Ecco da cosa dipende." items={[
        { tag: 'Follower', t: 'Più pubblico, più costo', x: 'Un creator con una community grande costa di più a contenuto: per molte campagne conviene lavorare con più micro creator.' },
        { tag: 'Nicchia', t: 'Professionisti ed esperti', x: 'Nutrizionisti, medici, avvocati, notai ed esperti di settore costano di più: il loro pubblico li ascolta davvero.' },
        { tag: 'Uso dei contenuti', t: 'Formati e diritti d’uso', x: 'Reel, storie, video UGC e uso nelle inserzioni cambiano il prezzo. La trattativa con i creator la facciamo noi.' },
      ]} />
      <AnswerBox q="Quanto costa una campagna con influencer?" a={GESTITO_FAQ[0].a} points={['Influencer: paghi anche la visibilità', 'UGC: paghi il video', 'Nicchia e professionisti costano di più', 'La trattativa la facciamo noi']} />
      <Steps title={'Come lavoriamo\n*per te*'} steps={[
        { t: 'Preventivo e progetto', x: 'Dal calcolatore al progetto: obiettivo, creator e budget.' },
        { t: 'Scelta dei creator', x: 'Ti proponiamo i profili e trattiamo noi il prezzo, tu approvi.' },
        { t: 'Contenuti', x: 'Brief, consegne e approvazioni nella piattaforma.' },
        { t: 'Risultati', x: 'Click e visitatori dai link tracciati.' },
      ]} />
      <FeatureSplit items={[F.campagne, F.link]} />
      <FaqSeo items={GESTITO_FAQ} />
      <Related links={[{ label: 'Quanto costa un influencer', text: 'Prezzo di un singolo creator', href: '#/social-media-tool/costo-influencer/' }, { label: 'Pubblica un’offerta', text: 'Gratis, i creator si candidano', href: '#/pubblica-offerta-lavoro/' }, { label: 'Agenzia influencer', text: 'Il servizio gestito di Influencee', href: `${SITE.url}/agenzia-influencer/` }]} />
      <CtaDual />
    </>
  );
}

/* ─── Agenzia influencer (ex Elementor, stesso URL) ─────────────────
   Testi ripresi dalla vecchia pagina (copia del 22/10/2026), senza numeri non verificabili. */
const AGENZIA_FAQ: QA[] = [
  { q: 'Perché affidarsi a un’agenzia invece di fare da soli?', a: 'Perché l’influencer marketing richiede tempo, esperienza e una rete di creator. Il team sceglie i profili, gestisce trattativa, brief e contratto e segue le consegne: tu approvi creator e contenuti ed eviti gli errori più costosi.' },
  { q: 'Come scegliete gli influencer giusti per il mio brand?', a: 'Non guardiamo solo i follower: confrontiamo l’engagement con la media della fascia, la qualità e la coerenza dei contenuti, la città e la categoria e i brand con cui il creator ha già collaborato. Ti proponiamo solo profili coerenti con obiettivo e tono di voce, e l’ultima parola è tua.' },
  { q: 'Qual è il budget minimo per iniziare?', a: 'Non c’è un budget fisso: ogni campagna è su misura. Compila il calcolatore del preventivo: appena lasci i tuoi dati vedi il preventivo indicativo e il listino, poi il team ti manda il preventivo definitivo.' },
  GESTITO_FAQ[1],
  GESTITO_FAQ[5],
  { q: 'Lavorate anche con creator con più di 70.000 follower o VIP?', a: GESTITO_FAQ[2].a },
];
function AgencyServicePage() {
  const wa = (
    <>
      <Button href={WHATSAPP.href}>Richiedi un preventivo</Button>
      <Button href="#/preventivo-campagne/" variant="secondary">
        Calcola il costo
      </Button>
    </>
  );
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Soluzioni' }, { label: 'Agenzia influencer' }]} eyebrow="Agenzia influencer marketing" title={'Agenzia influencer:\n*gestiamo noi* la tua campagna'} lead="Vuoi attivare influencer ma non sai da dove iniziare? Il team di Influencee sceglie i creator con te, prepara brief e accordi, segue i contenuti e misura i risultati. Tu approvi, noi facciamo il resto." actions={wa} visual={<CollabMock className="mx-auto max-w-[500px]" />} note={`${FACTS.clients} clienti tra brand, agenzie e creator`} />
      <AnswerBox q="Cosa fa un’agenzia di influencer marketing?" a="Trova gli influencer adatti al brand, concorda con loro compenso e contenuti, scrive il brief, segue consegne e approvazioni e misura i risultati. Influencee lo fa con la propria piattaforma: creator italiani con dati dichiarati con la loro fonte, contratto generato dai termini accettati e link tracciati per ogni contenuto." points={['Selezione dei creator con te', 'Brief, accordi e contratto', 'Consegne e approvazioni', 'Report con i click reali']} />
      <Steps title={'Un approccio\n*su misura*'} lead="Ogni brand è diverso, e così le sue campagne: partiamo dal tuo mercato e costruiamo la strategia sul tuo budget." steps={[
        { t: 'Analisi di target e mercato', x: 'Studiamo prodotto, pubblico e concorrenti per capire quali creator servono.' },
        { t: 'Obiettivi chiari e realistici', x: 'Strategia sul tuo budget, con fasi e obiettivi misurabili.' },
        { t: 'Creator affini al tuo brand', x: 'Profili coerenti con il tuo tono di voce: li approvi tu.' },
        { t: 'Report che servono', x: 'Click e visitatori di ogni contenuto, per migliorare mese dopo mese.' },
      ]} />
      <FeatureSplit tone="paper" items={[
        { eyebrow: 'Ci distinguiamo per la trasparenza', title: 'Solo creator iscritti, con numeri verificabili', text: 'Lavoriamo con influencer, UGC creator e professionisti iscritti alla piattaforma. Per ognuno vedi da dove arriva ogni dato e quando è stato aggiornato, con il badge Verificato quando l’account è collegato.', bullets: ['Creator per settore, budget e città', 'Engagement confrontato con la fascia di follower', 'Contenuti UGC per i tuoi canali e le inserzioni'], visual: <TrustMock />, href: '#/creator-verificati/', cta: 'Come verifichiamo i creator' },
        { eyebrow: 'Gestiamo tutte le fasi', title: 'Ogni dettaglio della campagna è seguito', text: 'Dalla ricerca alla messa online dei contenuti: pianificazione, brief, termini, consegne e revisioni stanno nella collaborazione, con un contratto generato dai termini accettati da entrambi.', bullets: ['Pianificazione strategica e creativa', 'Brief chiari inviati ai creator', 'Scadenze e approvazioni in un calendario'], visual: <ContractMock />, href: '#/funzionalita/gestione-campagne/', cta: 'Come gestiamo le campagne' },
        { eyebrow: 'Il brief creativo', title: 'Il brief lo scriviamo insieme a te', text: 'Il punto di partenza di un buon contenuto è un brief chiaro: messaggio, tono, cosa mostrare e cosa evitare, date e formati. Lo prepariamo con te e lo condividiamo con i creator, così i contenuti sono autentici e allineati ai tuoi obiettivi.', bullets: ['Messaggio, tono e formati', 'Date di consegna e di pubblicazione', 'Revisioni prima della messa online'], visual: <CalendarMock /> },
        F.link,
      ]} />
      <CardGrid tone="white" eyebrow="Il preventivo" title={'Quanto costa\n*il servizio gestito*'} lead="Dipende da creator, fascia di follower, contenuti e durata. Compila il calcolatore: il listino indicativo lo vedi appena lasci i tuoi dati." cols={3} items={[
        { tag: 'Creator', t: 'Fascia e nicchia', x: 'Più follower e più specializzazione alzano il prezzo; più micro creator spesso rendono di più.' },
        { tag: 'Gestione', t: 'Il team fa tutto', x: 'Selezione, trattativa, brief, accordi, consegne e report.' },
        { tag: 'Durata', t: 'Più mesi, meno al mese', x: 'Con una campagna lunga il prezzo con i creator si contratta una volta sola.' },
      ]} />
      <PreventivoBand page="agenzia" origin="Agenzia influencer" title={'Quanto costerebbe\n*la tua campagna?*'} lead="Scegli quanti influencer ti servono e la durata: vedi subito la stima con il listino del servizio gestito, poi ti richiamiamo per confermarla." />
      <FeatureSplit tone="white" eyebrow="Vuoi gestire tutto da solo?" title={'Prova gratis la bacheca\n*delle offerte per influencer*'} lead="Pubblicando un’offerta entri in contatto con micro, macro e UGC creator senza intermediari: zero costi di pubblicazione e controllo completo sulla selezione." items={[F.annunci, F.ricerca]} />
      <ManagedRow />
      <ToolLead tool="agenzia" context="Pagina: Agenzia influencer" eyebrow="Consulenza gratuita" title={'Ti richiamiamo\n*e partiamo dal tuo obiettivo*'} lead="Lascia i contatti: una persona del team ti richiama, capisce obiettivo e budget e ti propone i primi creator, senza impegno." bullets={['Call gratuita con il team', 'Prima selezione di creator', 'Preventivo scritto, nessun impegno']} cta="Richiamatemi" phone="obbligatorio" />
      <FaqSeo items={AGENZIA_FAQ} />
      <Related links={[
        { label: 'Preventivo campagna', text: 'Calcola il costo con il listino', href: '#/preventivo-campagne/' },
        { label: 'Piattaforma influencer', text: 'Gestisci le campagne in autonomia', href: '#/piattaforma-influencer/' },
        { label: 'Pubblica un’offerta', text: 'Gratis, i creator si candidano', href: '#/pubblica-offerta-lavoro/' },
      ]} />
      <CtaBandV2 title={'Pronto a far crescere\n*il tuo brand?*'} lead="Parla con il team: definiamo una strategia su misura e ti mandiamo un preventivo senza impegno." primary={{ label: 'Scrivici su WhatsApp', href: WHATSAPP.href }} secondary={{ label: 'Calcola il preventivo', href: '#/preventivo-campagne/' }} />
    </>
  );
}

/* ════════════════════════════════════════════════════════════════════
   PAGINE MODULO (seconda ondata): una pagina per ogni funzione del tool
   ════════════════════════════════════════════════════════════════════ */
const reel = (id: string) => REELS.find((r) => r.id === id)!;
function ReelTrio({ ids }: { ids: string[] }) {
  return (
    <div className="relative mx-auto grid max-w-[480px] grid-cols-3 items-end gap-3">
      {ids.map((id, i) => (
        <div key={id} className={i === 1 ? '-translate-y-6' : ''}>
          <WorkReelCard r={reel(id)} delay={i * 0.6} />
        </div>
      ))}
    </div>
  );
}

const CALC_FAQ: QA[] = [
  { q: 'Cos’è l’engagement rate?', a: 'È la percentuale di follower che interagisce con i contenuti di un profilo: interazioni divise per follower, per 100. Misura quanto è attiva la community ed è più utile del numero di follower per scegliere un creator.' },
  { q: 'Come si calcola l’engagement rate su TikTok?', a: 'Con la stessa formula: interazioni (like, commenti, condivisioni e salvataggi) divise per follower, per 100. Su TikTok conviene guardare anche il rapporto tra interazioni e visualizzazioni, perché molti video arrivano a persone che non seguono il profilo.' },
  { q: 'Come si calcola l’engagement rate?', a: 'Si sommano le interazioni di un contenuto (like, commenti, condivisioni e salvataggi), si divide per il numero di follower e si moltiplica per 100. Per un valore affidabile usa la mediana degli ultimi contenuti invece della media, così un singolo post virale non falsa il risultato.' },
  { q: 'Qual è un buon engagement rate su Instagram?', a: `Dipende dalla fascia di follower. Secondo DeRev (2026) su Instagram un micro creator ha in media il ${MARKET.erIG[1].v.toLocaleString('it-IT')}% e un macro il ${MARKET.erIG[3].v.toLocaleString('it-IT')}%; i profili medi arrivano al ${MARKET.erIG[2].v.toLocaleString('it-IT')}%, le celebrity all’${MARKET.erIG[4].v.toLocaleString('it-IT')}%. Per i nano influencer non c’è un dato italiano verificabile: di solito l’engagement è più alto, ma va misurato profilo per profilo.` },
  { q: 'Che differenza c’è tra engagement sui follower e sulle visualizzazioni?', a: 'L’engagement sui follower misura quanto la community interagisce con il creator. Il rapporto tra interazioni e visualizzazioni misura quanto un singolo contenuto coinvolge chi lo vede: è la base del check sponsor.' },
  { q: 'Il calcolatore è gratuito?', a: 'Sì, gratuito e senza registrazione. Su influencee l’engagement di ogni creator viene calcolato in automatico sulla mediana degli ultimi 90 giorni.' },
];
const COST_FAQ: QA[] = [
  { q: 'Quanto costa un influencer in Italia?', a: `In media un post su Instagram costa circa ${MARKET.costIG[0].v} € per un nano influencer, ${MARKET.costIG[1].v} € per un micro, ${MARKET.costIG[2].v.toLocaleString('it-IT')} € per un mid e ${MARKET.costIG[4].v.toLocaleString('it-IT')} € per un profilo oltre il milione di follower (fonte DeRev). Il prezzo finale dipende da formato, diritti d’uso ed esclusiva.` },
  { q: 'Quanto costa un micro influencer?', a: `Circa ${MARKET.costIG[1].v} € per un post su Instagram e ${MARKET.costTT[1].v} € su TikTok, come valori medi indicativi. Molte collaborazioni con micro influencer usano anche cambio merce, affiliazione o ospitalità.` },
  { q: 'Si può pagare un influencer con i prodotti?', a: 'Sì. Su influencee puoi offrire compenso in denaro, cambio merce, affiliazione, formula ibrida, ospitalità o evento, e revenue share. La formula scelta viene scritta nell’accordo.' },
  { q: 'Quanto costa un influencer su TikTok?', a: `Come valori indicativi, circa ${MARKET.costTT[0].v} € a contenuto per un nano influencer, ${MARKET.costTT[1].v} € per un micro, ${MARKET.costTT[2].v.toLocaleString('it-IT')} € per un mid e ${MARKET.costTT[4].v.toLocaleString('it-IT')} € oltre il milione di follower. Sono valori da fonti estere o interpolazioni: il calcolatore mostra l’origine di ogni numero.` },
  { q: 'Quanto guadagna un influencer con 10 mila follower?', a: `Con 10.000 follower si entra nella fascia micro: la stima va da circa ${Math.round(10000 * MARKET.priceWeights.find((x) => 10000 < x.upTo)!.w)} € a post con la formula di Influencee a ${MARKET.costIG[1].v} € a post come media di mercato della fascia (DeRev). Engagement alto e diritti d’uso spostano il prezzo verso l’alto.` },
  { q: 'Da cosa dipende il prezzo di un influencer?', a: 'Fascia di follower, piattaforma, formato (reel, storie, post, video), numero di contenuti, diritti d’uso per le inserzioni, durata della licenza ed esclusiva di settore.' },
];
const UGC_FAQ: QA[] = [
  { q: 'Cosa sono i contenuti UGC?', a: 'Sono video e foto in stile spontaneo, realizzati da creator (user generated content), che un brand pubblica sui propri canali e nelle inserzioni: recensioni, unboxing, tutorial, prove prodotto. Funzionano perché sembrano consigli di persone reali.' },
  { q: 'Quanto costa un video UGC?', a: 'Dipende da durata, numero di varianti e diritti d’uso. Su influencee molti creator UGC indicano un prezzo indicativo per video nella scheda e il compenso si concorda nella collaborazione.' },
  { q: 'Chi possiede i diritti dei contenuti UGC?', a: 'Quelli concordati nei termini: canali, durata della licenza e uso nelle inserzioni vengono scritti nell’accordo e riportati nel contratto generato.' },
  FAQ.brand[2],
];
const CONTRACT_FAQ: QA[] = [
  { q: 'Cosa deve contenere un contratto con un influencer?', a: 'Le parti, i contenuti da consegnare con formati e scadenze, il compenso e la sua forma, i diritti d’uso e la loro durata, l’eventuale esclusiva, le revisioni previste e l’obbligo di segnalare la collaborazione come pubblicità.' },
  { q: 'Come viene creato il contratto su influencee?', a: 'Dai termini che brand e creator hanno accettato nella stessa versione: la piattaforma genera il documento in DOCX (o PDF) e ne registra l’impronta, così resta traccia di cosa è stato concordato.' },
  { q: 'Il contratto generato basta in ogni caso?', a: 'Copre le collaborazioni standard. Per accordi complessi, come esclusive lunghe o licenze internazionali, conviene una verifica del proprio legale.' },
];
const CAL_FAQ: QA[] = [
  { q: 'Come si organizza il calendario di una campagna con influencer?', a: 'Si fissano le date di consegna e di pubblicazione per ogni creator e si segue lo stato dei contenuti: consegnato, da modificare, approvato, pubblicato. Su influencee il calendario raccoglie tutte le scadenze delle tue collaborazioni.' },
  { q: 'Cosa succede se un creator consegna in ritardo?', a: 'La consegna viene segnata come "In ritardo" e la vedi subito nel calendario e nella collaborazione, insieme alla chat con il creator.' },
  { q: 'Il calendario c’è anche per i creator?', a: 'Sì: anche il creator vede in calendario le scadenze di tutte le sue collaborazioni.' },
];
const TRUST_FAQ: QA[] = [
  { q: 'Come si verifica se un influencer è affidabile?', a: 'Controlla che i numeri arrivino dall’account ufficiale, che l’engagement sia in linea con la sua fascia di follower, che la crescita non abbia picchi anomali e con quali brand ha già collaborato. Su influencee ogni dato indica la sua fonte e la data di aggiornamento.' },
  { q: 'Cosa significa il badge Verificato?', a: FEATURE_FAQ.ricerca[2].a },
  { q: 'Come riconoscere follower falsi?', a: 'Segnali tipici: engagement molto più basso della media della fascia, crescita improvvisa senza contenuti virali, commenti generici e ripetitivi. Il calcolatore di engagement rate e il check sponsor aiutano a fare una prima verifica.' },
];
const LOCAL_FAQ: QA[] = [
  { q: 'Come promuovere un ristorante o un negozio con gli influencer?', a: 'Scegli creator della tua città, offri un’esperienza (ospitalità, menu degustazione, anteprima) e chiedi contenuti che mostrino il locale e come raggiungerlo. Con un link tracciato o un QR sai quante persone arrivano dai contenuti.' },
  { q: 'Meglio pagare o offrire ospitalità?', a: 'Per nano e micro influencer locali l’ospitalità o il cambio merce sono spesso sufficienti; per profili più grandi si aggiunge un compenso. Su influencee la formula viene scritta nell’accordo.' },
  FAQ.brand[0],
];
const PRO_FAQ: QA[] = [
  { q: 'Chi sono i creator professionisti?', a: 'Professionisti che fanno divulgazione sui social nel loro campo: medici, dentisti, nutrizionisti, psicologi, fisioterapisti, personal trainer, avvocati, consulenti finanziari, esperti di marketing e formatori.' },
  { q: 'Perché un brand dovrebbe collaborare con un professionista?', a: 'Per autorevolezza: un parere competente rende credibili prodotti e servizi in salute, benessere, finanza e formazione, dove il pubblico cerca fonti affidabili.' },
  { q: 'Ci sono regole particolari?', a: 'Sì: i professionisti seguono anche le regole del proprio ordine, e la collaborazione va sempre dichiarata come pubblicità. Va considerato già nel brief.' },
];

function CalcPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Risorse' }, { label: 'Calcolo engagement rate' }]} eyebrow="Strumento gratuito" title={'Come calcolare\nl’*engagement rate*'} lead="Inserisci follower e interazioni e scopri subito l’engagement rate di un profilo, confrontato con la media della sua fascia. C’è anche il check sponsor per i singoli contenuti." actions={<><Button onClick={() => document.getElementById('calcolatore')?.scrollIntoView({ behavior: 'smooth' })}>Calcola ora</Button><Button href={APP.brand} variant="secondary">Confronta i creator</Button></>} visual={<ProfileMock className="mx-auto max-w-[460px]" />} />
      <ErCalculator />
      <ToolLead tool="engagement_rate" tone="paper" eyebrow="Confronto" title={'Vuoi confrontare il creator\n*con altri della sua fascia?*'} lead="Lasciaci i contatti: ti mostriamo creator della stessa fascia e categoria con engagement verificato." bullets={['Engagement calcolato sulla mediana di 90 giorni', 'Badge Verificato da account collegato', 'Nessun impegno']} cta="Voglio il confronto" />
      <AnswerBox q="Come si calcola l’engagement rate?" a={CALC_FAQ[0].a} points={['Interazioni ÷ follower × 100', 'Usa la mediana, non la media', 'Confronta con la stessa fascia', 'Check sponsor: interazioni ÷ views']} />
      <FeatureSplit items={[{ ...F.scheda, title: 'Su influencee l’engagement è già calcolato' }, { ...F.ricerca, title: 'Filtra i creator per engagement e fascia' }]} />
      <PreventivoBand page="engagement_rate" origin="Calcolo engagement rate" tone="paper" title={'Hai trovato i creator giusti?\n*Calcola il preventivo* della campagna'} lead="Se preferisci che la campagna la gestiamo noi, scegli quanti influencer ti servono e vedi subito la stima con il nostro listino." />
      <FaqSeo items={CALC_FAQ} />
      <Related links={[{ label: 'Benchmark engagement', text: 'Valori di riferimento per fascia', href: '#/benchmark-engagement-rate/' }, { label: 'Quanto costa un influencer', text: 'Costi medi per fascia', href: '#/social-media-tool/costo-influencer/' }, { label: 'Creator verificati', text: 'Come verifichiamo i dati', href: '#/creator-verificati/' }]} />
      <CtaDual />
    </>
  );
}

function CostPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Tool gratuiti', href: '#/social-media-tool/' }, { label: 'Quanto costa un influencer' }]} eyebrow="Calcolatore gratuito" title={'Quanto costa un influencer?\n*Calcola* il costo per post'} lead="Una stima per contenuto a partire da follower ed engagement, accanto al costo medio di mercato della stessa fascia, con la fonte di ogni valore." actions={<Button href={WHATSAPP.href} variant="secondary">Preventivo per un progetto</Button>} visual={<CostCalcPanel className="mx-auto max-w-[540px]" />} />
      <ToolLead tool="costo_influencer" eyebrow="Selezione creator" title={'Ti mandiamo i creator\n*di questa fascia*'} lead="Dicci cosa ti serve: ti proponiamo una prima selezione di creator italiani in linea con il budget che hai calcolato." bullets={['Creator della fascia e categoria scelte', 'Prezzo indicativo di ogni profilo', 'Nessun impegno']} cta="Ricevi la selezione" />
      <AnswerBox q="Quanto costa un influencer?" a={COST_FAQ[0].a} points={[`Nano: circa ${MARKET.costIG[0].v} € a post`, `Micro: circa ${MARKET.costIG[1].v} € a post`, `Mid: circa ${MARKET.costIG[2].v.toLocaleString('it-IT')} € a post`, `Mega: oltre ${MARKET.costIG[4].v.toLocaleString('it-IT')} € a post`]} />
      <CostChart tone="white" />
      <FactsBand items={MARKET.context.map((c) => ({ v: c.v, l: `${c.l} · ${c.src}` }))} />
      <Prose blocks={[
        { h: 'Da cosa dipende il prezzo di un influencer?', p: ['Il numero di follower conta, ma non è l’unico fattore. Pesano il formato (un reel costa più di una storia), il numero di contenuti, la produzione richiesta e soprattutto i diritti d’uso: usare il video nelle inserzioni o per molti mesi ha un valore in più.', 'Anche l’esclusiva di settore alza il prezzo: chiedere a un creator di non lavorare con concorrenti per un periodo è un costo per lui.'] },
        { h: 'Come risparmiare senza perdere risultati?', p: ['Più micro influencer al posto di un solo grande profilo: stesso budget, più contenuti, community più attente. Oppure formule ibride: un compenso più basso più prodotto o affiliazione sulle vendite.', 'Su influencee molti creator dichiarano un prezzo indicativo per reel, storia e post: lo vedi nella scheda prima di contattarli.'] },
      ]} aside={<KitMock />} />
      <CardGrid tone="paper" title={'Le formule\n*di compenso*'} lead="Tutte disponibili nelle offerte delle campagne su influencee." items={[
        { t: 'Compenso in denaro', x: 'Un importo fisso per i contenuti concordati.' },
        { t: 'Cambio merce', x: 'Prodotti o servizi al posto del compenso, utile con nano e micro.' },
        { t: 'Affiliazione', x: 'Una percentuale sulle vendite generate dal creator.' },
        { t: 'Ibrida', x: 'Una parte fissa più prodotto o affiliazione.' },
        { t: 'Ospitalità o evento', x: 'Esperienze per ristoranti, hotel, locali ed eventi.' },
        { t: 'Revenue share', x: 'Condivisione dei ricavi su progetti continuativi.' },
      ]} />
      <PreventivoBand page="costo_influencer" origin="Quanto costa un influencer" tone="white" eyebrow="Dal singolo post alla campagna" title={'Quanto costa una campagna intera?\n*Calcola il preventivo*'} lead="Il calcolatore sopra stima un singolo contenuto. Qui vedi il costo di una campagna gestita dal team, con il nostro listino: creator, gestione e video UGC." />
      <FaqSeo items={COST_FAQ} />
      <ManagedRow />
      <Related links={[{ label: 'Micro influencer', text: 'Il miglior rapporto costo/risultato', href: '#/micro-influencer/' }, { label: 'Preventivo campagna gestita', text: 'Quanto costa una campagna completa', href: '#/preventivo-campagne/' }, { label: 'Calcolo engagement rate', text: 'Verifica prima di pagare', href: '#/come-calcolare-engagement-rate/' }]} />
      <CtaDual />
    </>
  );
}

function UgcBrandPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Contenuti UGC' }]} eyebrow="Contenuti UGC per brand" title={'Contenuti UGC\n*per i tuoi canali e le tue ads*'} lead="Video spontanei di creator italiani da pubblicare sui tuoi profili e nelle inserzioni. Scegli l’obiettivo UGC, trova i creator e definisci i diritti d’uso nel contratto." actions={brandCtas} visual={<ReelTrio ids={['beauty-body-project', 'food-salse-zero', 'fitness-scegli-corso']} />} />
      <AnswerBox q="Cosa sono i contenuti UGC?" a={UGC_FAQ[0].a} points={['Recensioni e unboxing', 'Tutorial e prove prodotto', 'Per organico e inserzioni', 'Diritti d’uso nel contratto']} />
      <Steps title={'Come ottenere contenuti UGC\n*in 4 passi*'} steps={[
        { t: 'Scegli l’obiettivo UGC', x: 'Nella nuova campagna seleziona "Contenuti UGC".' },
        { t: 'Trova i creator', x: 'Filtra per tipo UGC e categoria, oppure pubblica un annuncio.' },
        { t: 'Concorda i diritti', x: 'Canali, durata e uso nelle ads finiscono nel contratto.' },
        { t: 'Ricevi e approva', x: 'Consegne, richieste di modifica e approvazione finale.' },
      ]} />
      <FeatureSplit tone="white" items={[F.annunci, { ...F.campagne, title: 'Brief, consegne e revisioni in un posto' }]} />
      <ReelWall eyebrow="Esempi" title={'Video in stile UGC\n*fatti per attività italiane*'} lead="Contenuti realizzati per ristoranti, palestre, centri estetici e farmacie." stats={[['Unboxing', 'prodotto in mano'], ['Tutorial', 'come si usa'], ['Recensione', 'parere sincero']]} />
      <FaqSeo items={UGC_FAQ} />
      <ManagedRow />
      <Related links={[{ label: 'UGC creator', text: 'Se sei un creator', href: '#/ugc-creator/' }, { label: 'Contratto', text: 'Diritti d’uso scritti', href: '#/funzionalita/contratto-influencer/' }, { label: 'Quanto costa', text: 'Costi medi dei creator', href: '#/social-media-tool/costo-influencer/' }]} />
      <CtaDual />
    </>
  );
}

function LocalPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Campagne locali' }]} eyebrow="Influencer marketing locale" title={'Influencer per ristoranti,\n*negozi ed eventi*'} lead="Creator della tua città per aperture, menu, eventi e promozioni. Filtri per comune e regione, ospitalità o cambio merce e link tracciati anche per QR e volantini." actions={brandCtas} visual={<ReelTrio ids={['food-sushi-morso', 'eventi-inaugurazione', 'fitness-ogni-orario']} />} />
      <AnswerBox q="Come promuovere un locale con gli influencer?" a={LOCAL_FAQ[0].a} points={['Creator della tua città', 'Ospitalità o cambio merce', 'QR e link tracciati', 'Obiettivo "Locale o evento"']} />
      <ReelWall eyebrow="Casi reali" title={'Contenuti per\n*attività locali*'} lead="Reel realizzati per ristoranti, palestre, farmacie, centri estetici e inaugurazioni." stats={[['Food', 'ristoranti e locali'], ['Fitness', 'palestre e corsi'], ['Eventi', 'aperture e inaugurazioni']]} />
      <Steps title={'Una campagna locale\n*passo per passo*'} steps={[
        { t: 'Obiettivo "Locale o evento"', x: 'Indica città, data e cosa vuoi promuovere.' },
        { t: 'Creator della zona', x: 'Filtra per comune, provincia o regione.' },
        { t: 'Offerta', x: 'Ospitalità, cambio merce o compenso, scritti nell’accordo.' },
        { t: 'Misura', x: 'Link tracciati e QR per contare chi arriva.' },
      ]} />
      <FaqSeo items={LOCAL_FAQ} />
      <ManagedRow />
      <CtaDual />
    </>
  );
}

function ProPage() {
  const pros = ['Medicina', 'Odontoiatria', 'Nutrizione', 'Psicologia', 'Fisioterapia', 'Personal trainer', 'Legale', 'Consulenza finanziaria', 'Marketing e social media', 'Formazione'];
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Creator professionisti' }]} eyebrow="Creator professionisti" title={'Medici, nutrizionisti, esperti:\n*creator con autorevolezza*'} lead="Professionisti che fanno divulgazione sui social, per brand di salute, benessere, finanza e formazione. Cercali con il tipo Professionista e la loro professione." actions={<><Button href={APP.brand}>Cerca professionisti</Button><Button href={APP.creator} variant="secondary">Sono un professionista</Button></>} visual={<ReelTrio ids={['salute-farmacia-vaccini', 'salute-farmacia-antibiotico', 'fitness-percorso']} />} />
      <AnswerBox q="Chi sono i creator professionisti?" a={PRO_FAQ[0].a} points={['Tipo creator dedicato', '10 professioni', 'Autorevolezza nel settore', 'Per salute, finanza, formazione']} />
      <CardGrid title={'Le professioni\n*sulla piattaforma*'} items={pros.map((p) => ({ t: p, x: 'Creator con il tipo Professionista e questa professione nel profilo.' }))} cols={4} />
      <ReelWall eyebrow="Esempi" title={'Divulgazione\n*che crea fiducia*'} lead="Contenuti di professionisti per farmacie e centri specializzati." stats={[['Salute', 'farmacie e prevenzione'], ['Benessere', 'nutrizione e movimento'], ['Servizi', 'consulenza e formazione']]} />
      <FaqSeo items={PRO_FAQ} />
      <CtaDual />
    </>
  );
}

function TrustPage() {
  return (
    <>
      <HeroPlatform crumbs={[{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: 'Creator verificati' }]} eyebrow="Creator verificati" title={'Creator verificati,\n*dati con la loro fonte*'} lead="Badge Verificato da account collegato, livello di ogni dato e data dell’ultimo aggiornamento: per scegliere i creator su numeri di cui ti puoi fidare." actions={brandCtas} visual={<TrustMock className="mx-auto max-w-[460px]" />} />
      <AnswerBox q="Come si verifica un influencer?" a={TRUST_FAQ[0].a} points={['Account collegato in sola lettura', 'Livello del dato sempre visibile', 'Engagement rispetto alla fascia', 'Brand già citati con #adv']} />
      <FeatureSplit items={[
        { eyebrow: 'Fonte dei dati', title: 'Quattro livelli, sempre dichiarati', text: 'Ogni numero dice se è autenticato dall’account collegato, dichiarato dal creator, osservato da fonti pubbliche o stimato con regole note. Niente scatole nere.', bullets: ['Autenticato › dichiarato › osservato › stimato', 'Data dell’ultimo aggiornamento', 'Nessuna stima spacciata per dato'], visual: <TrustMock /> },
        { ...F.scheda },
        { eyebrow: 'Collegamento social', title: 'Verificato con il login ufficiale', text: 'Il creator collega Instagram, TikTok o YouTube con il login ufficiale, in sola lettura: niente password condivise, nessuna pubblicazione a suo nome. Così ottiene il badge Verificato.', bullets: ['Token cifrati e in sola lettura', 'Badge Premium assegnato dallo staff', 'Nessun minorenne in piattaforma'], visual: <SignupMock /> },
      ]} />
      <FaqSeo items={TRUST_FAQ} />
      <Related links={[{ label: 'Calcolo engagement rate', text: 'Verifica un profilo in pochi secondi', href: '#/come-calcolare-engagement-rate/' }, { label: 'Database influencer', text: 'Filtra solo i Verificati', href: '#/funzionalita/database-influencer/' }, { label: 'Diventa creator', text: 'Ottieni il badge', href: '#/diventa-creator/' }]} />
      <CtaDual />
    </>
  );
}

/* ─── Risolutore delle route ────────────────────────────────────── */
const T = (s: string) => `${s} | ${SITE.name}`;
/** Modulo lead (tandem) in fondo alle pagine che non ne hanno già uno: demo per i brand, avvisi per i creator. */
const BRAND_LEAD = ['/piattaforma-influencer/', '/influencer-marketing-aziende/', '/piattaforma-agenzie/', '/micro-influencer/', '/prezzi/', '/contenuti-ugc/', '/influencer-marketing-locale/', '/creator-professionisti/', '/creator-verificati/'];
const CREATOR_LEAD = ['/diventa-creator/', '/ugc-creator/'];
const BAND_TOOLS = ['/social-media-tool/', '/followe-instagram-fake-follower/', '/benchmark-engagement-rate/', '/pubblica-offerta-lavoro/', '/contatti-influencee/'];
function withLead(r: Resolved): Resolved {
  const p = r.meta.path;
  // pagine per aziende e tool: calcolatore del preventivo (al posto del vecchio modulo «demo», 13/11/2026)
  if ((BRAND_LEAD.includes(p) && p !== '/prezzi/' && p !== '/influencer-marketing-aziende/') || p.startsWith('/funzionalita/') || BAND_TOOLS.includes(p))
    return { ...r, el: <>{r.el}<PreventivoBand page={p.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/g, '_') || 'home'} origin={r.meta.label} title={'Vuoi una campagna con i creator?\n*Calcola il preventivo*'} /></> };
  if (CREATOR_LEAD.includes(p))
    return { ...r, el: <>{r.el}<ToolLead tool="creator_avvisi" context={`Pagina: ${r.meta.label}`} tone="paper" eyebrow="Per i creator" title={'Ricevi le offerte\n*della tua categoria*'} lead="Lasciaci email e categoria: ti scriviamo quando un brand cerca creator come te." bullets={['Solo offerte della tua categoria', 'Iscrizione gratuita', 'Ti cancelli quando vuoi']} cta="Avvisami" phone="no" withCategory /></> };
  return r;
}

/** Primo title che resta entro 60 caratteri (con il nome del sito). */
const fit = (opts: string[]) => opts.map(T).find((t) => t.length <= 60) ?? T(opts[opts.length - 1]);

/** Pagine per i creator: scheda finale con iscrizione creator e offerte. */
const CREATOR_PATHS = ['/progetti-creator/', '/diventa-creator/', '/ugc-creator/', '/offerte-lavoro-influencer/', '/influencer/', '/funzionalita/media-kit/', '/academy-influencer-marketing/', '/social-media-tool/emoticon-da-copiare/'];
/** Home e pagine hub con il blocco «Trova influencer» in fondo (oltre a categorie, regioni e città). */
const LINK_HUB = ['/', '/influencer-italiani/', '/piattaforma-influencer/', '/funzionalita/database-influencer/', '/influencer-marketing-aziende/', '/piattaforma-agenzie/', '/agenzia-influencer/', '/micro-influencer/', '/influencer-marketing-locale/', '/creator-professionisti/', '/contenuti-ugc/', '/social-media-tool/', '/preventivo-campagne/', '/prezzi/', '/blog/'];
const NO_POPUP = ['/preventivo-campagne/', '/preventivi-influencer/', '/contatti-influencee/', '/pubblica-offerta-lavoro/'];
function audienceOf(path: string): Audience {
  if (CREATOR_PATHS.includes(path) || path.startsWith('/creator/') || path.startsWith('/offerte-lavoro-influencer/')) return 'creator';
  const a = pageTypeOf(path).audience;
  return a === 'brand' || a === 'creator' ? a : 'misto';
}

export function resolve(path: string): Resolved | null {
  const r = resolveRoute(path);
  if (!r) return null;
  const audience = audienceOf(r.meta.path);
  // popup del preventivo dopo un minuto: non per i creator e non dove il calcolatore è già il protagonista
  const popup = audience !== 'creator' && !NO_POPUP.includes(r.meta.path);
  const slug = r.meta.path.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/g, '_') || 'home';
  const hub = LINK_HUB.includes(r.meta.path) || /^\/[a-z-]+-influencers?\/$/.test(r.meta.path) || r.meta.path.startsWith('/influencer-italiani/');
  return { ...r, el: <AudienceCtx.Provider value={audience}>{r.el}{hub && <LinkHub current={r.meta.path} />}{popup && <PreventivoPopup page={`popup_${slug}`.slice(0, 50)} origin={`Popup dopo 1 minuto: ${r.meta.label}`} />}</AudienceCtx.Provider> };
}

function resolveRoute(path: string): Resolved | null {
  const p = path.replace(/\/?$/, '/');
  const seg = p.split('/').filter(Boolean);

  const fixed: Record<string, () => Resolved> = {
    '/': () => ({ meta: { path: '/', label: 'Home', type: 'home', kw: 'piattaforma influencer marketing', title: 'Influencee: piattaforma di influencer marketing in Italia', description: 'Trova influencer e UGC creator italiani, lancia campagne e misura i click di ogni contenuto. Prova gratis, i creator si iscrivono gratis.', faq: [...FAQ.piattaforma.slice(0, 2), FAQ.brand[0], FAQ.creator[0], FAQ.creator[1]] }, el: <Home /> }),
    '/piattaforma-influencer/': () => ({ meta: { path: p, label: 'Piattaforma', type: 'software', kw: 'piattaforma influencer', title: T('Piattaforma influencer per brand e agenzie'), description: 'Ricerca creator italiani, campagne, contratti e link tracciati in un’unica piattaforma di influencer marketing. Dati con la loro fonte, niente AI.', crumbs: [{ label: 'Piattaforma influencer' }], faq: FAQ.piattaforma }, el: <Platform /> }),
    '/funzionalita/database-influencer/': () => ({ meta: { path: p, label: 'Database influencer', type: 'software', kw: 'database influencer italiani', title: T('Database influencer italiani con filtri'), description: 'Cerca influencer e UGC creator italiani per categoria, città, fascia di follower ed engagement. Liste salvate, schede con dati verificabili.', crumbs: [{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: 'Database influencer' }], faq: FEATURE_FAQ.ricerca }, el: <FeaturePage crumb="Database influencer" eyebrow="Database influencer" title={'Database di influencer\n*italiani*'} lead="Cerca creator per categoria, città, fascia di follower, tipo e piattaforma. Ogni scheda mostra numeri, crescita e fonte del dato." visual={<SearchMock className="mx-auto max-w-[520px]" />} answer={{ q: 'Cos’è un database di influencer?', a: 'È un archivio ricercabile di creator con i loro dati: categoria, città, follower, engagement e contenuti. Su influencee contiene solo creator italiani, con filtri combinabili e liste salvate che si aggiornano da sole quando entrano nuovi profili.' }} items={[F.ricerca, F.scheda]} faq={FEATURE_FAQ.ricerca} related={[{ label: 'Influencer per categoria', text: '18 categorie', href: '#/influencer-italiani/' }, { label: 'Micro influencer', text: 'Filtra la fascia 10–50 mila', href: '#/micro-influencer/' }, { label: 'Prezzi', text: 'Gratis o Premium', href: '#/prezzi/' }]} /> }),
    '/funzionalita/gestione-campagne/': () => ({ meta: { path: p, label: 'Gestione campagne', type: 'software', kw: 'gestione campagne influencer', title: T('Gestione campagne influencer e contratti'), description: 'Brief, termini con doppia accettazione, consegne, approvazioni e contratto generato: gestisci le collaborazioni con i creator in un unico posto.', crumbs: [{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: 'Gestione campagne' }], faq: FEATURE_FAQ.campagne }, el: <FeaturePage crumb="Gestione campagne" eyebrow="Campagne e collaborazioni" title={'Gestione delle campagne\n*con gli influencer*'} lead="Obiettivo, brief, offerta e termini; poi consegne, approvazioni e contratto. Tutto nella collaborazione, senza email e fogli sparsi." visual={<CollabMock className="mx-auto max-w-[520px]" />} answer={{ q: 'Come si gestisce una campagna di influencer marketing?', a: FEATURE_FAQ.campagne[0].a }} items={[F.campagne, F.annunci]} faq={FEATURE_FAQ.campagne} related={[{ label: 'Link tracciati', text: 'Misura i click', href: '#/funzionalita/link-tracciati/' }, { label: 'Annunci', text: 'Fai candidare i creator', href: '#/offerte-lavoro-influencer/' }, { label: 'Per le agenzie', text: 'Più campagne in parallelo', href: '#/piattaforma-agenzie/' }]} /> }),
    '/funzionalita/link-tracciati/': () => ({ meta: { path: p, label: 'Link tracciati', type: 'software', kw: 'link tracciati influencer', title: T('Link tracciati per misurare gli influencer'), description: 'Un link con UTM per ogni contenuto: click e visitatori unici, senza salvare IP e senza bot. 10 link gratis, illimitati con Premium.', crumbs: [{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: 'Link tracciati' }], faq: FEATURE_FAQ.link }, el: <FeaturePage crumb="Link tracciati" eyebrow="Link tracciati" title={'Misura i risultati\n*di ogni influencer*'} lead="Link con UTM già inseriti per ogni contenuto, per bio, newsletter e QR. Click e visitatori unici in una pagina risultati." visual={<LinkMock className="mx-auto max-w-[500px]" />} answer={{ q: 'Come si misurano i risultati di una campagna con influencer?', a: FEATURE_FAQ.link[0].a }} items={[F.link]} faq={FEATURE_FAQ.link} related={[{ label: 'Gestione campagne', text: 'Dal brief al contratto', href: '#/funzionalita/gestione-campagne/' }, { label: 'Benchmark', text: 'Engagement di riferimento', href: '#/benchmark-engagement-rate/' }, { label: 'Prezzi', text: 'Link illimitati con Premium', href: '#/prezzi/' }]} /> }),
    '/funzionalita/media-kit/': () => ({ meta: { path: p, label: 'Media kit', type: 'software', kw: 'media kit influencer', title: T('Media kit influencer sempre aggiornato'), description: 'Il media kit del creator con numeri dagli account collegati, contenuti in vetrina e collaborazioni. PDF e link pubblico, gratis per i creator.', crumbs: [{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: 'Media kit' }], faq: FEATURE_FAQ.kit }, el: <FeaturePage crumb="Media kit" eyebrow="Media kit" title={'Il media kit per influencer\n*che si aggiorna da solo*'} lead="Numeri dagli account collegati, contenuti in vetrina, collaborazioni e data dei dati sempre visibile. PDF e link pubblico." visual={<KitMock className="mx-auto max-w-[520px]" />} answer={{ q: 'Cos’è un media kit per influencer?', a: FEATURE_FAQ.kit[0].a }} items={[F.kit]} faq={FEATURE_FAQ.kit} related={[{ label: 'Diventa creator', text: 'Iscrizione gratuita', href: '#/diventa-creator/' }, { label: 'UGC creator', text: 'Cos’è e come diventarlo', href: '#/ugc-creator/' }, { label: 'Annunci', text: 'Candidati alle offerte', href: '#/offerte-lavoro-influencer/' }]} /> }),
    '/influencer-marketing-aziende/': () => ({ meta: { path: p, label: 'Per le aziende', type: 'software', kw: 'influencer marketing aziende', title: T('Influencer marketing per aziende'), description: 'Trova influencer italiani per il tuo brand, pubblica annunci e gestisci collaborazioni e risultati senza intermediari. Nessuna commissione per il brand.', crumbs: [{ label: 'Influencer marketing per aziende' }], faq: FAQ.brand }, el: <Brands /> }),
    '/piattaforma-agenzie/': () => ({ meta: { path: p, label: 'Per le agenzie', type: 'software', kw: 'piattaforma influencer marketing agenzie', title: T('Piattaforma per agenzie di influencer marketing'), description: 'Liste di creator per cliente, campagne parallele, contratti standard e link tracciati. La piattaforma per agenzie e centri media, senza commissioni.', crumbs: [{ label: 'Piattaforma per agenzie' }], faq: [FAQ.brand[0], FAQ.piattaforma[1], FAQ.piattaforma[2], FEATURE_FAQ.campagne[2]] }, el: <Agencies /> }),
    '/micro-influencer/': () => ({ meta: { path: p, label: 'Micro influencer', type: 'page', kw: 'micro influencer', title: T('Micro influencer: chi sono e come trovarli'), description: 'I micro influencer hanno 10–50 mila follower: costi accessibili e alto engagement. Cosa sono, quanto costano e come trovarli in Italia.', crumbs: [{ label: 'Micro influencer' }], faq: [{ q: 'Quanti follower deve avere un micro influencer?', a: 'Tra 10.000 e 50.000. Con meno di 10.000 follower si parla di nano influencer.' }, { q: 'I micro influencer funzionano per le piccole aziende?', a: 'Sì, soprattutto per attività locali e prodotti di nicchia: costano meno, parlano a community specifiche e permettono di testare più creator con lo stesso budget.' }, { q: 'Come contatto un micro influencer?', a: 'Su influencee lo inviti a una campagna o gli scrivi in chat dalla sua scheda; con Premium vedi anche i contatti dei creator che li hanno resi disponibili.' }, FAQ.brand[0]] }, el: <Micro /> }),
    '/diventa-creator/': () => ({ meta: { path: p, label: 'Diventa creator', type: 'page', kw: 'collaborazioni con brand', title: T('Collaborazioni con brand: iscriviti gratis'), description: 'Sei un creator o un influencer? Iscriviti gratis, collega i social e ricevi proposte dai brand italiani. Media kit, contratti e scadenze in un posto.', crumbs: [{ label: 'Diventa creator' }], faq: FAQ.creator }, el: <CreatorJoin /> }),
    '/ugc-creator/': () => ({ meta: { path: p, label: 'UGC creator', type: 'page', kw: 'ugc creator', title: T('UGC creator: cos’è e come diventarlo in Italia'), description: 'Cosa fa un UGC creator, differenza con l’influencer, quanto guadagna e come trovare brand che cercano UGC creator in Italia. Iscrizione gratuita.', crumbs: [{ label: 'UGC creator' }], faq: [{ q: 'Serve la partita IVA per fare l’UGC creator?', a: 'Dipende da quanto e con che continuità lavori: per collaborazioni occasionali può bastare la prestazione occasionale, per un’attività continuativa serve la partita IVA. Chiedi conferma al tuo commercialista. Su influencee puoi indicare la partita IVA nel profilo.' }, { q: 'Dove trovo brand che cercano UGC creator?', a: 'Nella bacheca annunci di influencee: i brand pubblicano offerte con compenso e scadenza e i creator iscritti si candidano.' }, FAQ.creator[1], FAQ.creator[0]] }, el: <Ugc /> }),
    '/offerte-lavoro-influencer/': () => ({ meta: { path: p, label: 'Offerte di lavoro', type: 'page', kw: 'offerte lavoro influencer', title: T('Offerte di lavoro per influencer e UGC creator'), description: 'Collaborazioni con i brand per influencer e UGC creator: offerte pagate, cambio merce e % sulle vendite. Cerca per settore e città e candidati gratis.', crumbs: [{ label: 'Creator' }, { label: 'Offerte di lavoro' }], faq: JOBS_FAQ }, el: <JobsPage /> }),
    '/pubblica-offerta-lavoro/': () => ({ meta: { path: p, label: 'Pubblica offerta', type: 'software', kw: 'annuncio per influencer', title: T('Pubblica un annuncio per influencer, gratis'), description: 'Pubblica gratis un’offerta di collaborazione per influencer e UGC creator italiani: compenso, cambio merce o % sulle vendite. Ti ricontattiamo noi.', crumbs: [{ label: 'Aziende' }, { label: 'Pubblica offerta' }], faq: POST_FAQ }, el: <PostJobPage /> }),
    '/preventivo-campagne/': () => ({ meta: { path: p, label: 'Preventivo campagna', type: 'tool', kw: 'preventivo campagna influencer marketing', title: T('Preventivo campagna influencer marketing'), description: 'Calcola il preventivo di una campagna con influencer o UGC creator: fascia di follower, tipo di creator, città e budget. Il progetto completo te lo mandiamo noi.', crumbs: [{ label: 'Soluzioni' }, { label: 'Campagna gestita' }], faq: GESTITO_FAQ }, el: <GestitoPage /> }),
    '/social-media-tool/': () => ({ meta: { path: p, label: 'Tool gratuiti', type: 'page', kw: 'tool influencer marketing', title: T('Tool influencer marketing gratuiti'), description: 'Tool gratuiti per influencer marketing: fake follower checker, calcolo engagement rate, costo influencer, preventivo campagna ed emoticon da copiare.', crumbs: [{ label: 'Risorse' }, { label: 'Tool gratuiti' }], faq: HUB_FAQ }, el: <ToolsHubPage /> }),
    '/followe-instagram-fake-follower/': () => ({ meta: { path: p, label: 'Fake follower', type: 'tool', kw: 'fake follower instagram', title: T('Fake follower Instagram: check gratuito e guida'), description: 'Controlla gratis i follower falsi di un profilo Instagram o TikTok: 5 segnali con soglie dichiarate, senza login. Più la guida per riconoscerli a mano.', crumbs: [{ label: 'Tool gratuiti', href: '#/social-media-tool/' }, { label: 'Fake follower' }], faq: FF_FAQ }, el: <FakeFollowerPage /> }),
    '/social-media-tool/emoticon-da-copiare/': () => ({ meta: { path: p, label: 'Emoticon da copiare', type: 'tool', kw: 'emoji da copiare', title: T('Emoticon ed emoji da copiare e incollare'), description: 'Emoji ed emoticon da copiare e incollare gratis: faccine, cuori, mani, cibo, viaggi e simboli. Un clic per copiare su Instagram, TikTok e WhatsApp.', crumbs: [{ label: 'Tool gratuiti', href: '#/social-media-tool/' }, { label: 'Emoticon da copiare' }], faq: EMOJI_FAQ }, el: <EmojiPage /> }),
    '/benchmark-engagement-rate/': () => ({ meta: { path: p, label: 'Benchmark', type: 'page', kw: 'engagement rate instagram', title: T('Engagement rate per fascia: i valori medi'), description: 'Valori di riferimento dell’engagement rate per fascia di follower e metodo di influencee. Benchmark pubblico gratuito, solo dati aggregati.', crumbs: [{ label: 'Benchmark engagement rate' }], faq: [{ q: 'Qual è un buon engagement rate su Instagram?', a: 'Dipende dalla fascia di follower e dalla categoria: i profili più piccoli hanno di solito valori più alti. Confronta il creator con la mediana della sua fascia invece che con un numero unico.' }, { q: 'Cos’è il check sponsor?', a: 'Uno strumento gratuito che divide le interazioni di un contenuto per le sue visualizzazioni. Sotto l’1,5% la reach arriva probabilmente da pubblicità; tra 1,9% e 2,7% è una media organica sana; sopra il 2,7% il contenuto va molto bene in modo organico.' }, { q: 'Il benchmark è gratuito?', a: 'Sì, il benchmark pubblico è consultabile senza registrazione. Mostra solo valori aggregati, mai dati di singoli creator.' }] }, el: <Benchmark /> }),
    '/prezzi/': () => ({ meta: { path: p, label: 'Prezzi', type: 'pricing', kw: 'prezzi piattaforma influencer', title: T('Prezzi: gratis o Premium da 19 € al mese'), description: `Piano gratuito per sempre e Premium da 19 € al mese, 49 € a trimestre o 199 € all’anno IVA inclusa. ${FACTS.trialDays} giorni di prova, nessuna carta.`, crumbs: [{ label: 'Prezzi' }], faq: [FAQ.brand[0]] }, el: <Pricing /> }),
    '/influencer-italiani/': () => ({ meta: { path: p, label: 'Influencer italiani', type: 'page', kw: 'influencer italiani', title: T('Influencer italiani: lista di creator per città'), description: cut(`Influencer italiani: ${eurN(ITALY_STATS.n)} creator in 20 regioni su Influencee, da nano a macro, per categoria e città. Numeri, costi e come contattarli.`), modified: ITALY_STATS.data, crumbs: [{ label: 'Influencer italiani' }], faq: italyFaq() }, el: <ItaliansHub /> }),
    '/come-calcolare-engagement-rate/': () => ({ meta: { path: p, label: 'Calcolo engagement rate', type: 'tool', kw: 'engagement rate instagram', title: T('Engagement rate Instagram: come calcolarlo'), description: 'Come calcolare l’engagement rate: formula, calcolatore gratuito per Instagram e TikTok e confronto con la media della fascia. Con check sponsor dei reel.', crumbs: [{ label: 'Risorse' }, { label: 'Calcolo engagement rate' }], faq: CALC_FAQ }, el: <CalcPage /> }),
    '/social-media-tool/costo-influencer/': () => ({ meta: { path: p, label: 'Quanto costa un influencer', type: 'tool', kw: 'quanto costa un influencer', title: T('Quanto costa un influencer? Prezzi e calcolo'), description: 'Quanto costa un post di un influencer in Italia: nano circa 200 €, micro 950 €, mid 3.550 € (DeRev). Calcola la stima per Instagram e TikTok, gratis.', crumbs: [{ label: 'Tool gratuiti', href: '#/social-media-tool/' }, { label: 'Quanto costa un influencer' }], faq: COST_FAQ }, el: <CostPage /> }),
    '/contenuti-ugc/': () => ({ meta: { path: p, label: 'Contenuti UGC', type: 'software', kw: 'contenuti ugc', title: T('Contenuti UGC per brand: video dei creator'), description: 'Cosa sono i contenuti UGC e come ottenerli: creator italiani, brief, consegne e diritti d’uso nel contratto. Per i tuoi canali e le inserzioni.', crumbs: [{ label: 'Contenuti UGC' }], faq: UGC_FAQ }, el: <UgcBrandPage /> }),
    '/influencer-marketing-locale/': () => ({ meta: { path: p, label: 'Campagne locali', type: 'software', kw: 'influencer per ristoranti', title: T('Influencer per ristoranti, negozi ed eventi'), description: 'Campagne con creator della tua città per locali, negozi, palestre ed eventi: ospitalità o compenso, QR e link tracciati per misurare.', crumbs: [{ label: 'Campagne locali' }], faq: LOCAL_FAQ }, el: <LocalPage /> }),
    '/creator-professionisti/': () => ({ meta: { path: p, label: 'Creator professionisti', type: 'page', kw: 'medici influencer italiani', title: T('Creator professionisti: medici e nutrizionisti'), description: 'Medici, nutrizionisti, personal trainer e altri professionisti che fanno divulgazione: creator autorevoli per brand di salute, finanza e formazione.', crumbs: [{ label: 'Creator professionisti' }], faq: PRO_FAQ }, el: <ProPage /> }),
    '/creator-verificati/': () => ({ meta: { path: p, label: 'Creator verificati', type: 'software', kw: 'influencer verificati', title: T('Creator verificati e dati con la loro fonte'), description: 'Come verifichiamo i creator: badge da account collegato, livello di ogni dato e data di aggiornamento. Come riconoscere follower falsi.', crumbs: [{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: 'Creator verificati' }], faq: TRUST_FAQ }, el: <TrustPage /> }),
    '/funzionalita/contratto-influencer/': () => ({ meta: { path: p, label: 'Contratto influencer', type: 'software', kw: 'contratto influencer', title: T('Contratto influencer generato dai termini'), description: 'Il contratto con il creator nasce dai termini accettati da entrambi: contenuti, scadenze, compenso e diritti d’uso. DOCX o PDF con impronta.', crumbs: [{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: 'Contratto' }], faq: CONTRACT_FAQ }, el: <FeaturePage crumb="Contratto" eyebrow="Contratto" title={'Il contratto con l’influencer,\n*generato in automatico*'} lead="Termini in versioni, doppia accettazione e un contratto generato dalle condizioni concordate. Con valutazione reciproca a fine collaborazione." visual={<ContractMock className="mx-auto max-w-[500px]" />} answer={{ q: 'Cosa deve contenere un contratto con un influencer?', a: CONTRACT_FAQ[0].a, points: ['Contenuti e scadenze', 'Compenso e formula', 'Diritti d’uso e durata', 'Versione accettata da entrambi'] }} items={[{ eyebrow: 'Contratto', title: 'Dai termini al documento', text: 'Quando brand e creator accettano la stessa versione dei termini, la piattaforma genera il contratto con parti, contenuti, scadenze, compenso e diritti d’uso, e ne registra l’impronta.', bullets: ['DOCX, PDF quando disponibile', 'Impronta del documento', 'Sempre legato alla collaborazione'], visual: <ContractMock /> }, F.campagne]} faq={CONTRACT_FAQ} related={[{ label: 'Calendario', text: 'Scadenze e consegne', href: '#/funzionalita/calendario-campagne/' }, { label: 'Contenuti UGC', text: 'Diritti d’uso per le ads', href: '#/contenuti-ugc/' }, { label: 'Quanto costa', text: 'Formule di compenso', href: '#/social-media-tool/costo-influencer/' }]} /> }),
    '/funzionalita/calendario-campagne/': () => ({ meta: { path: p, label: 'Calendario campagne', type: 'software', kw: 'calendario campagne influencer', title: T('Calendario campagne influencer e scadenze'), description: 'Tutte le scadenze delle collaborazioni in un calendario: consegne, revisioni, pubblicazioni e contenuti in ritardo, per brand e creator.', crumbs: [{ label: 'Piattaforma', href: '#/piattaforma-influencer/' }, { label: 'Calendario campagne' }], faq: CAL_FAQ }, el: <FeaturePage crumb="Calendario campagne" eyebrow="Calendario" title={'Il calendario delle campagne\n*con gli influencer*'} lead="Consegne, revisioni e pubblicazioni di tutti i creator in una vista a calendario o a lista, con le consegne in ritardo in evidenza." visual={<CalendarMock className="mx-auto max-w-[480px]" />} answer={{ q: 'Come si organizza una campagna con più influencer?', a: CAL_FAQ[0].a, points: ['Vista calendario o lista', 'Stato di ogni contenuto', 'Etichetta "In ritardo"', 'Chat con ogni creator'] }} items={[{ eyebrow: 'Calendario', title: 'Tutte le scadenze in una vista', text: 'Ogni collaborazione porta in calendario le sue date: brief, consegne, revisioni e pubblicazione. Passa dalla vista mensile alla lista quando gestisci molte campagne insieme.', bullets: ['Campagne e scadenze insieme', 'Vista per periodo', 'Anche per i creator'], visual: <CalendarMock /> }, { ...F.campagne, title: 'Consegne, modifiche e approvazioni' }, F.link]} faq={CAL_FAQ} related={[{ label: 'Contratto', text: 'Termini e documento', href: '#/funzionalita/contratto-influencer/' }, { label: 'Per le agenzie', text: 'Più campagne in parallelo', href: '#/piattaforma-agenzie/' }, { label: 'Link tracciati', text: 'Misura i risultati', href: '#/funzionalita/link-tracciati/' }]} /> }),
    '/agenzia-influencer/': () => ({ meta: { path: p, label: 'Agenzia influencer', type: 'page', kw: 'agenzia influencer marketing', title: fit(['Agenzia influencer marketing: campagne gestite', 'Agenzia influencer marketing']), description: 'Agenzia di influencer marketing: il team di Influencee sceglie i creator italiani con te, prepara brief e contratto, segue i contenuti e misura i click.', crumbs: [{ label: 'Soluzioni' }, { label: 'Agenzia influencer' }], faq: AGENZIA_FAQ }, el: <AgencyServicePage /> }),
    '/contatti-influencee/': () => ({ meta: { path: p, label: 'Contatti', type: 'page', kw: 'contatti influencee', title: T('Contatti'), description: 'Scrivi al team di influencee per una demo con il tuo settore o per aiuto con la piattaforma.', crumbs: [{ label: 'Contatti' }] }, el: <Contacts /> }),
    '/progetti-creator/': () => ({ meta: { path: p, label: 'Progetti con i creator', type: 'page', kw: 'progetti per creator', title: T('Costruisci un progetto con noi: per creator'), description: 'Hai la community, noi costruiamo il business dietro: offerta, pagine, automazioni e pagamenti. Zero costi per partire, guadagniamo solo se guadagni tu.', crumbs: [{ label: 'Creator' }, { label: 'Progetti con i creator' }] }, el: <ProgettiPage /> }),
    '/team/': () => ({ meta: { path: p, label: 'Team', type: 'page', kw: 'team influencee', title: T('Il team di Influencee: le persone'), description: 'Le persone di Influencee e dello studio Socialee: founder, account, creativi, fotografi, videomaker e una referente dedicata ai creator.', crumbs: [{ label: 'Team' }] }, el: <TeamPage /> }),
    '/blog/': () => ({ meta: { path: p, label: 'Blog', type: 'page', kw: 'blog influencer marketing', title: T('Blog di influencer marketing'), description: 'Guide pratiche di influencer marketing per brand e creator: engagement, campagne, strumenti social.', crumbs: [{ label: 'Blog' }] }, el: <Blog /> }),
  };
  // Alias (in produzione: 301). /annunci-collaborazioni/ era una pagina nuova, accorpata alla bacheca indicizzata.
  const alias: Record<string, string> = { '/annunci-collaborazioni/': '/offerte-lavoro-influencer/', '/preventivi-influencer/': '/preventivo-campagne/', '/contatti/': '/contatti-influencee/' };
  if (alias[p]) return fixed[alias[p]]();
  if (fixed[p]) return withLead(fixed[p]());
  // Pagine ex Elementor (src/influencee/v2/ex/): stesso URL, template nuovo
  const ex = exPage(p);
  if (ex) return { meta: { ...ex.meta, path: p, title: fit(ex.titles) }, el: ex.el() };

  // Pagine per categoria: /<slug>/
  const cat = seg.length === 1 ? (CATEGORIES.find((k) => k.slug === seg[0]) ?? SUBCATEGORIES.find((k) => k.slug === seg[0])) : undefined;
  const catParent = cat && 'parent' in cat ? CATEGORIES.find((k) => k.slug === (cat as { parent: string }).parent) : undefined;
  if (cat)
    return {
      meta: { path: p, label: `${cat.short} influencer`, type: 'page', kw: cat.kw, title: T(CAT_STORY[cat.slug]?.title ?? cat.title ?? `${cat.short} influencer italiani`), description: CAT_STORY[cat.slug]?.desc ?? cut(`${cat.lead} Trova ${cat.short.toLowerCase()} influencer italiani per città e fascia di follower e lancia la tua campagna.`), crumbs: [{ label: 'Influencer italiani', href: '#/influencer-italiani/' }, ...(catParent ? [{ label: `${catParent.short} influencer`, href: `#/${catParent.slug}/` }] : []), { label: `${cat.short} influencer` }], faq: catFaq(cat) },
      el: <CategoryPage slug={cat.slug} />,
    };

  // Regioni e città: /influencer-italiani/influencer-<regione>/[influencer-<città>/]
  if (seg[0] === 'influencer-italiani' && seg[1]?.startsWith('influencer-')) {
    const r = REGIONS.find((x) => x.slug === seg[1].replace('influencer-', ''));
    if (!r) return null;
    if (seg[2]) {
      const ct = r.cities.find((x) => (x.seg ?? `influencer-${x.slug}`) === seg[2]);
      if (!ct) return null;
      const cl = CITY_LOCAL[ct.slug];
      const ctTitle =
        ct.slug === 'napoli'
          ? T('Influencer napoletani e napoletane: creator di Napoli') // title scelto dalla titolare (modificato sul sito il 12/2026)
          : DEMONYM_FIRST.has(ct.slug) && ct.demonym
            ? fit([`Influencer ${ct.demonym}: creator di ${ct.name}`, `Influencer ${ct.name}`])
            : fit([`Influencer ${ct.name}: creator ${ct.demonym ?? 'locali'} per i brand`, `Influencer ${ct.name}: creator ${ct.demonym ?? 'locali'}`, `Influencer ${ct.name}: creator locali`, `Influencer ${ct.name}`]);
      const st = CITY_STATS[ct.slug];
      const title = st && ct.slug !== 'napoli' ? fit([`Influencer ${ct.name}: ${st.n} creator ${ct.demonym ?? 'locali'} per i brand`, `Influencer ${ct.name}: ${st.n} creator ${ct.demonym ?? 'locali'}`, ctTitle]) : ctTitle;
      const description = st ? cut(`Influencer ${ct.name}: ${st.n} creator ${ct.demonym ?? 'della zona'} su Influencee, da nano a ${st.macro ? 'macro' : 'mid'}, per ${sectorNames(cl.s)}. Ricevi gratis una selezione.`) : cut(`Influencer ${ct.name} per ${sectorNames(cl.s)}: i creator ${ct.demonym ?? 'della zona'} su Influencee per campagne locali. Filtra per categoria e follower.`);
      return { meta: { path: p, label: `Influencer ${ct.name}`, type: 'page', kw: `influencer ${ct.name.toLowerCase()}`, title, description, modified: st?.data, crumbs: [{ label: 'Influencer italiani', href: '#/influencer-italiani/' }, { label: `Influencer ${r.name}`, href: `#/influencer-italiani/influencer-${r.slug}/` }, { label: `Influencer ${ct.name}` }], faq: [localFaq(ct.name, 'a', cl.s), ...placeFaq(ct.name)] }, el: <RegionPage region={r.slug} city={ct.slug} /> };
    }
    const rl = REGION_LOCAL[r.slug];
    const rTitle = DEMONYM_FIRST.has(r.slug) && r.demonym ? fit([`Influencer ${r.demonym}: creator in ${r.name}`, `Influencer ${r.name}`]) : fit([`Influencer ${r.name}: creator ${r.demonym ?? ''} per città`.replace('  ', ' '), `Influencer ${r.name}: creator per città`, `Influencer ${r.name}`]);
    const rs = REGION_STATS[r.slug];
    const rTitleN = rs ? fit([`Influencer ${r.name}: ${rs.n} creator ${r.demonym ?? 'della regione'} per i brand`, `Influencer ${r.name}: ${rs.n} creator ${r.demonym ?? 'della regione'}`, `Influencer ${r.name}: ${rs.n} creator`, `Influencer ${r.name}`]) : rTitle;
    const rDesc = rs ? cut(`Influencer ${r.name}: ${rs.n} creator ${r.demonym ?? 'della regione'} su Influencee, da nano a ${rs.macro ? 'macro' : 'mid'}, città per città, per ${sectorNames(rl.s)}. Ricevi gratis una selezione.`) : cut(`Influencer in ${r.name} per ${sectorNames(rl.s)}: i creator ${r.demonym ?? 'della regione'} città per città. Filtra per categoria e follower.`);
    return { meta: { path: p, label: `Influencer ${r.name}`, type: 'page', kw: `influencer ${r.name.toLowerCase()}`, title: rTitleN, description: rDesc, modified: rs?.data, crumbs: [{ label: 'Influencer italiani', href: '#/influencer-italiani/' }, { label: `Influencer ${r.name}` }], faq: [localFaq(r.name, 'in', rl.s), ...placeFaq(r.name, regPrep(r))] }, el: <RegionPage region={r.slug} /> };
  }
  return null;
}

/** Elenco di tutte le route (sitemap e test). */
export function allPaths() {
  const out = ['/', '/agenzia-influencer/', '/piattaforma-influencer/', '/funzionalita/database-influencer/', '/funzionalita/gestione-campagne/', '/funzionalita/link-tracciati/', '/funzionalita/media-kit/', '/influencer-marketing-aziende/', '/piattaforma-agenzie/', '/micro-influencer/', '/diventa-creator/', '/ugc-creator/', '/offerte-lavoro-influencer/', '/pubblica-offerta-lavoro/', '/preventivo-campagne/', '/social-media-tool/', '/followe-instagram-fake-follower/', '/social-media-tool/emoticon-da-copiare/', '/benchmark-engagement-rate/', '/prezzi/', '/influencer-italiani/', '/contatti-influencee/', '/team/', '/progetti-creator/', '/blog/', '/come-calcolare-engagement-rate/', '/social-media-tool/costo-influencer/', '/contenuti-ugc/', '/influencer-marketing-locale/', '/creator-professionisti/', '/creator-verificati/', '/funzionalita/contratto-influencer/', '/funzionalita/calendario-campagne/'];
  EX_PAGES.filter((x) => x.ready).forEach((x) => out.push(x.path));
  CATEGORIES.forEach((k) => out.push(`/${k.slug}/`));
  SUBCATEGORIES.forEach((k) => out.push(`/${k.slug}/`));
  REGIONS.forEach((r) => {
    out.push(regionPath(r));
    r.cities.forEach((ct) => out.push(cityPath(r, ct)));
  });
  return out;
}
