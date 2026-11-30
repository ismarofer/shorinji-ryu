#!/usr/bin/env python3
"""Genera los JSON de la sección Kobudo a partir de las fuentes de texto de esta carpeta.

Fuentes:
  bo-*.txt         katas y bunkai (formato descrito abajo)
  chapters/*.html  capítulos de texto (el orden y los títulos están en CHAPTERS)
  fotos.json, img/ dibujos de cada movimiento (los genera fotos.py a partir de bo.pdf)

Formato de los .txt:
  @kata <slug> | <nombre>       empieza un kata
  >texto                        párrafo de introducción (del kata o del bunkai en curso)
  <etiqueta> | <texto>[ | <dirección>]   un movimiento (o un paso del bunkai)
  @bunkai <slug> [<slug> ...]   empieza un bunkai; si hay varios slugs, se comparte (bunkai por parejas)

Uso (desde la raíz del repo):  python3 tools/kobudo/build.py
Reescribe data/k-bo-*.json y data/t-bo-*.json y actualiza las entradas de kobudo en
data/index.json y data/search.json sin tocar las de karate.
"""
import base64, glob, html, json, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, 'data')

# Orden del manual (y del programa de grados) y grado en que se examina cada kata.
ORDER = [
    ('shodan-nokon', '5.º kyu'), ('nidan-nokon', '4.º kyu'), ('sandan-nokon', '3.er kyu'),
    ('yondan-nokon', '2.º kyu'), ('sushi-nokon-sho', '1.er kyu'), ('matsu-higa-nokon', '1.er dan'),
    ('yonegawa-nokon', '1.er dan'), ('tenryu-nokon', '1.er dan'), ('sushi-nokon-dai', '2.º dan'),
    ('chatan-yara-nokon-sho', '2.º dan'), ('sakugawa-nokon-sho', '2.º dan'), ('shiro-taru-nokon', '2.º dan'),
    ('chatan-yara-nokon-dai', '3.er dan'), ('sakugawa-nokon-dai', '3.er dan'), ('sakugawa-nokon-chu', '3.er dan'),
    ('ginowan-nokon', '3.er dan'), ('hama-higa-nokon', '4.º dan'), ('tokumine-nokon', '4.º dan'),
    ('tawada-nokon', '4.º dan'), ('oyadomari-nokon', '4.º dan'),
]
CHAPTERS = [
    ('bo-historia', 'Historia del bo'),
    ('bo-sujecion', 'Cómo sujetar el bo'),
    ('bo-guardias', 'Las guardias'),
    ('bo-ataques', 'Los ataques'),
    ('bo-paradas', 'Las paradas'),
    ('bo-defensas', 'Las defensas y el saludo'),
    ('bo-grados', 'Programa de grados de bo'),
]


def parse():
    katas, bunkai = {}, {}
    for path in sorted(glob.glob(os.path.join(SRC, 'bo-*.txt'))):
        cur = None
        for n, raw in enumerate(open(path, encoding='utf-8'), 1):
            line = raw.rstrip('\n')
            if not line.strip():
                continue
            if line.startswith('@kata '):
                slug, name = [x.strip() for x in line[6:].split('|')]
                cur = katas[slug] = {'name': name, 'intro': [], 'steps': []}
            elif line.startswith('@bunkai '):
                slugs = line[8:].split()
                cur = {'slugs': slugs, 'intro': [], 'steps': []}
                for s in slugs:
                    bunkai[s] = cur
            elif line.startswith('>'):
                cur['intro'].append(line[1:].strip())
            else:
                parts = [x.strip() for x in line.split('|')]
                if len(parts) not in (2, 3):
                    raise SystemExit(f'{path}:{n}: línea mal formada: {line}')
                cur['steps'].append(parts)
    return katas, bunkai


def load_imgs():
    """fotos.json (slug -> modo -> etiqueta -> xref) e img/<xref>.webp, si existen."""
    p = os.path.join(SRC, 'fotos.json')
    if not os.path.exists(p):
        return {}, {}
    m = json.load(open(p, encoding='utf-8'))
    cache = {}
    for f in glob.glob(os.path.join(SRC, 'img', '*.webp')):
        cache[int(os.path.basename(f)[:-5])] = 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
    return m, cache


def plain(h):
    return html.unescape(re.sub(r'<[^>]+>', '', h)).strip()


def main():
    katas, bunkai = parse()
    fotos, imgs = load_imgs()
    def img(slug, mode, label):
        x = fotos.get(slug, {}).get(mode, {}).get(label)
        if x is None and mode == 'b':   # bunkai por parejas: las fotos están en el primer kata
            for b in bunkai.get(slug, {}).get('slugs', [])[:1]:
                x = fotos.get(b, {}).get('b', {}).get(label)
        return imgs.get(x)
    missing = [s for s, _ in ORDER if s not in katas]
    extra = [s for s in katas if s not in dict(ORDER)]
    if missing or extra:
        raise SystemExit(f'Katas sin fuente: {missing}; fuentes sin orden: {extra}')

    for f in glob.glob(os.path.join(DATA, 'k-bo-*.json')) + glob.glob(os.path.join(DATA, 't-bo-*.json')):
        os.remove(f)

    index_rows, search_k, search_c = [], [], []
    total = len(ORDER)
    for i, (slug, grade) in enumerate(ORDER, 1):
        k, b = katas[slug], bunkai.get(slug)
        intro = ''.join(f'<p>{p}</p>' for p in k['intro'])
        if b and b['intro']:
            intro += ''.join(f'<p><strong>Bunkai.</strong> {p}</p>' for p in b['intro'])
        steps = [{'l': l, 't': t, 'd': d[0] if d else None, 'img': img(slug, 'k', l)} for l, t, *d in k['steps']]
        bsteps = [{'l': l, 't': t, 'img': img(slug, 'b', l)} for l, t, *_ in (b['steps'] if b else [])]
        labels = [s['l'] for s in steps]
        dup = {l for l in labels if labels.count(l) > 1}
        if dup:
            raise SystemExit(f'{slug}: etiquetas repetidas {dup}')
        n = max(int(m.group()) for s in steps for m in [re.match(r'\d+', s['l'].split('–')[-1])] if m)
        fs = 'bo-' + slug
        doc = {'slug': fs, 'name': k['name'], 'tome': 'Bo', 'eyebrow': f'Kobudo · Bo · {grade} · {i} de {total}',
               'intro': intro, 'n': n, 'steps': steps, 'bunkai': bsteps}
        with open(os.path.join(DATA, f'k-{fs}.json'), 'w', encoding='utf-8') as fh:
            json.dump(doc, fh, ensure_ascii=False, separators=(',', ':'))
        index_rows.append({'slug': fs, 'name': k['name'], 'weapon': 'bo', 'grade': grade, 'n': n, 'nb': len(bsteps)})
        search_k += [[fs, 'k', s['l'], s['t']] for s in steps]
        search_k += [[fs, 'b', s['l'], s['t']] for s in bsteps]

    chapters = []
    for cid, title in CHAPTERS:
        h = open(os.path.join(SRC, 'chapters', cid + '.html'), encoding='utf-8').read().strip()
        with open(os.path.join(DATA, f't-{cid}.json'), 'w', encoding='utf-8') as fh:
            json.dump({'id': cid, 'title': title, 'group': 'kob', 'html': h}, fh, ensure_ascii=False, separators=(',', ':'))
        chapters.append({'id': cid, 'title': title, 'group': 'kob'})
        for blk in re.findall(r'<(p|li|dd|dt|td|h2)>(.*?)</\1>', h, re.S):
            t = plain(blk[1])
            if len(t) > 3:
                search_c.append([cid, t])

    ip = os.path.join(DATA, 'index.json')
    idx = json.load(open(ip, encoding='utf-8'))
    idx['chapters'] = [c for c in idx['chapters'] if c.get('group') != 'kob'] + chapters
    idx['kobudo'] = index_rows
    with open(ip, 'w', encoding='utf-8') as fh:
        json.dump(idx, fh, ensure_ascii=False, separators=(',', ':'))

    sp = os.path.join(DATA, 'search.json')
    s = json.load(open(sp, encoding='utf-8'))
    kob_ids = {c[0] for c in CHAPTERS}
    s['k'] = [r for r in s['k'] if not r[0].startswith('bo-')] + search_k
    s['c'] = [r for r in s['c'] if r[0] not in kob_ids] + search_c
    with open(sp, 'w', encoding='utf-8') as fh:
        json.dump(s, fh, ensure_ascii=False, separators=(',', ':'))

    print(f'{len(index_rows)} katas, {sum(r["nb"] > 0 for r in index_rows)} con bunkai, '
          f'{len(search_k)} filas de movimientos, {len(chapters)} capítulos')


if __name__ == '__main__':
    main()
