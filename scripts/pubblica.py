#!/usr/bin/env python3
"""Prepara consegne/: uno zip per plugin e versioni.json, letto ogni ora da talent.influencee.it
(plugin «Influencee Talent · Aggiornamenti»).

Uso: python3 scripts/pubblica.py [slug ...]
Senza argomenti rifà tutti gli zip; con gli slug rifà solo quelli (gli altri restano come sono).
Uno zip viene riscritto solo se il contenuto del plugin è cambiato: l'impronta resta stabile.
Prima di pubblicare una versione nuova: alzare «Version:» nel file principale del plugin.
"""
import hashlib, io, json, os, re, sys, zipfile
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLUGIN = ['influencee-talent-cm', 'influencee-talent-bo', 'influencee-talent-aggiornamenti']
CONS = os.path.join(ROOT, 'consegne')


def zip_di(slug):
    """Zip riproducibile: file in ordine, data fissa, così lo stesso codice dà la stessa impronta."""
    base = os.path.join(ROOT, 'wp-plugin', slug)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
        for cartella, sotto, files in os.walk(base):
            sotto.sort()
            for f in sorted(files):
                p = os.path.join(cartella, f)
                info = zipfile.ZipInfo(slug + '/' + os.path.relpath(p, base).replace(os.sep, '/'), (2027, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                z.writestr(info, open(p, 'rb').read())
    return buf.getvalue()


def main():
    scelti = sys.argv[1:] or PLUGIN
    for s in scelti:
        if s not in PLUGIN:
            sys.exit('Plugin sconosciuto: ' + s)
    os.makedirs(CONS, exist_ok=True)
    man_path = os.path.join(CONS, 'versioni.json')
    man = json.load(open(man_path)) if os.path.exists(man_path) else {'plugin': {}}
    for slug in scelti:
        main_php = open(os.path.join(ROOT, 'wp-plugin', slug, slug + '.php'), encoding='utf-8').read()
        versione = re.search(r'Version:\s*([0-9.]+)', main_php).group(1)
        dati = zip_di(slug)
        open(os.path.join(CONS, slug + '.zip'), 'wb').write(dati)
        man['plugin'][slug] = {'versione': versione, 'file': slug + '.zip', 'sha256': hashlib.sha256(dati).hexdigest(),
                               'auto': True}
        print(f'  {slug:34} {versione:8} {len(dati) // 1024} KB')
    man['generato'] = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    man['plugin'] = {s: man['plugin'][s] for s in PLUGIN if s in man['plugin']}
    json.dump({'generato': man['generato'], 'plugin': man['plugin']}, open(man_path, 'w'), indent=1, ensure_ascii=False)
    open(man_path, 'a').write('\n')


if __name__ == '__main__':
    main()
