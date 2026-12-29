# Controllo SEO/GEO/AEO di articoli e pagine: python3 controllo-articolo.py https://influencee.it slug1 slug2 …
import sys,re,json,urllib.request
from html.parser import HTMLParser
slugs=sys.argv[2:]; base=sys.argv[1]
def get(u):
    try: return urllib.request.urlopen(u,timeout=60).read().decode('utf8','replace')
    except Exception as e: return ''
for s in slugs:
    h=get(f"{base}/{s}/")
    title=re.search(r'<title>([^<]*)',h); desc=re.search(r'name="description" content="([^"]*)',h)
    h1=re.findall(r'<h1[^>]*itemprop="headline"[^>]*>([^<]*)',h)
    body=re.search(r'itemprop="articleBody"(.*?)</article>',h,re.S) or re.search(r'class="ifn-post__body[^"]*"(.*?)<footer',h,re.S)
    b=body.group(1) if body else h
    words=len(re.sub(r'<[^>]+>',' ',re.sub(r'<(script|style)[^>]*>.*?</\1>','',b,flags=re.S)).split())
    h2=re.findall(r'<h2[^>]*>(.*?)</h2>',b,re.S); q=sum(1 for x in h2 if '?' in x)
    imgs=re.findall(r'<img[^>]*>',b); noalt=[i for i in imgs if not re.search(r'alt="[^"]+"',i)]
    figs=len(re.findall(r'<figure',b)); ph=len(re.findall(r'IMMAGINE:',(open(f"wp-plugin/influencee-articoli/riscritti/{s}.html").read() if __import__("os").path.exists(f"wp-plugin/influencee-articoli/riscritti/{s}.html") else "")))
    ld=[json.loads(x) for x in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>',h,re.S) if x.strip()]
    types=set()
    def walk(o):
        if isinstance(o,dict):
            t=o.get('@type'); 
            if t: types.update(t if isinstance(t,list) else [t])
            [walk(v) for v in o.values()]
        elif isinstance(o,list): [walk(v) for v in o]
    walk(ld)
    faqv=len(re.findall(r'<details',b))
    faqld=sum(len(o.get('mainEntity',[])) for o in (ld[0].get('@graph',[]) if ld and isinstance(ld[0],dict) else []) if isinstance(o,dict) and o.get('@type')=='FAQPage')
    og=re.search(r'property="og:image" content="([^"]*)',h); can=re.search(r'rel="canonical" href="([^"]*)',h)
    breve=re.search(r'class="ia-breve".*?<p>(?!In breve)([^<]*)</p>',h,re.S)
    intl=len(re.findall(r'href="(?:https?://[^/]*influencee\.it|http://localhost:8099)?/[^"]*"',b)); ext=len(re.findall(r'href="https?://(?!influencee|localhost)',b))
    tbl=len(re.findall(r'<table',b)); ol=len(re.findall(r'<ol',b))
    print(f"== {s}\n title {len(title.group(1)) if title else 0}c | desc {len(desc.group(1)) if desc else 0}c | H1 {len(h1)} | parole {words} | H2 {len(h2)} ({q} domande) | tabelle {tbl} | elenchi num. {ol}\n immagini nel testo {len(imgs)} (senza alt {len(noalt)}), figure {figs}, segnaposti {ph} | og:image {'sì' if og else 'NO'} | canonical {'sì' if can else 'NO'}\n In breve {len(breve.group(1).split()) if breve else 0} parole | FAQ visibili {faqv} / FAQPage {faqld} | link interni {intl} esterni {ext}\n schema: {', '.join(sorted(types))}")
