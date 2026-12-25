#!/usr/bin/env python3
"""Genera las formas de artes internas (chikong, taichi) desde tools/internas/<arte>-*.txt.

Formato: '@forma slug | Nombre', líneas '> introducción' y 'número | texto'.
Uso, desde la raíz del repo: python3 tools/internas/build.py
Conserva las imágenes ya puestas si el número de movimientos no cambia.
"""
import glob, json, os, re

SRC = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(SRC, '..', '..', 'data')
ARTES = {'chikong': 'Chikong', 'taichi': 'Taichi'}
GRUPOS = {'chikong': lambda slug: 'Meridianos' if slug.startswith('chi-meridiano-') else 'Ejercicios',
          'taichi': lambda slug: 'Formas'}


def parse(path):
    formas, cur = {}, None
    for n, raw in enumerate(open(path, encoding='utf-8'), 1):
        line = raw.strip()
        if not line:
            continue
        if line.startswith('@forma '):
            slug, name = [x.strip() for x in line[7:].split('|')]
            cur = formas[slug] = {'name': name, 'intro': [], 'steps': []}
        elif line.startswith('>'):
            cur['intro'].append(line[1:].strip())
        else:
            parts = [x.strip() for x in line.split('|')]
            if len(parts) != 2:
                raise SystemExit(f'{path}:{n}: línea mal formada: {line}')
            cur['steps'].append(parts)
    return formas


def load(p):
    with open(p, encoding='utf-8') as fh:
        return json.load(fh)


def save(p, d):
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(d, fh, ensure_ascii=False, separators=(',', ':'))


def main():
    idx = load(os.path.join(DATA, 'index.json'))
    antes = {e['slug']: e for e in idx.get('internas', [])}
    rows, search = [], []
    for art, titulo in ARTES.items():
        formas = {}
        for path in sorted(glob.glob(os.path.join(SRC, art + '-*.txt')),
                           key=lambda p: int(re.search(r'-(\d+)', os.path.basename(p)).group(1))):
            formas.update(parse(path))
        for i, (slug, f) in enumerate(formas.items(), 1):
            steps = [{'l': l, 't': t, 'd': None, 'img': None} for l, t in f['steps']]
            path = os.path.join(DATA, f'k-{slug}.json')
            if os.path.exists(path):
                old = load(path)
                if len(old['steps']) == len(steps):
                    for a, z in zip(old['steps'], steps):
                        z['img'] = a['img']
            nums = [int(s['l']) for s in steps if s['l'].isdigit()]
            n = max(nums) - min(nums) + 1 if nums else len(steps)   # la numeración puede seguir de una parte a otra
            save(path, {'slug': slug, 'name': f['name'], 'tome': titulo,
                        'eyebrow': f'Artes internas · {titulo} · {i} de {len(formas)}',
                        'intro': ''.join(f'<p>{p}</p>' for p in f['intro']), 'n': n, 'steps': steps, 'bunkai': []})
            row = {'slug': slug, 'name': f['name'], 'art': art, 'group': GRUPOS[art](slug), 'n': n, 'nb': 0}
            if 'thumb' in antes.get(slug, {}):
                row['thumb'] = antes[slug]['thumb']
            rows.append(row)
            search += [[slug, 'k', s['l'], s['t']] for s in steps]
    idx['internas'] = rows
    save(os.path.join(DATA, 'index.json'), idx)
    sp = os.path.join(DATA, 'search.json')
    s = load(sp)
    s['k'] = [r for r in s['k'] if not r[0].startswith(('chi-', 'tai-'))] + search
    save(sp, s)
    print(f'{len(rows)} formas, {len(search)} filas')


if __name__ == '__main__':
    main()
