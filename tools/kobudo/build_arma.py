#!/usr/bin/env python3
"""Genera las katas de un arma (jo, sai...) a partir de tools/kobudo/<arma>-*.txt.

Mismo formato de texto que el bo (ver build.py). Uso, desde la raíz del repo:
    python3 tools/kobudo/build_arma.py jo
No borra las imágenes ya puestas en data/k-<arma>-*.json: las conserva si el número
de movimientos no cambia.
"""
import glob, json, os, re, sys

SRC = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(SRC, '..', '..', 'data')
NOMBRE = {'jo': 'Jo', 'sai': 'Sai', 'tonfa': 'Tonfa', 'tan': 'Tan bo'}


def parse(arma):
    katas, bunkai = {}, {}
    for path in sorted(glob.glob(os.path.join(SRC, arma + '-*.txt')),
                       key=lambda p: (int(re.search(r'-(\d+)', os.path.basename(p)).group(1)), p)):
        cur = None
        for n, raw in enumerate(open(path, encoding='utf-8'), 1):
            line = raw.strip()
            if not line:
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
                if len(parts) != 2:
                    raise SystemExit(f'{path}:{n}: línea mal formada: {line}')
                cur['steps'].append(parts)
    return katas, bunkai


def load(p):
    with open(p, encoding='utf-8') as fh:
        return json.load(fh)


def save(p, d):
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(d, fh, ensure_ascii=False, separators=(',', ':'))


def main(arma):
    katas, bunkai = parse(arma)
    rows, search = [], []
    idx = load(os.path.join(DATA, 'index.json'))
    antes = {e['slug']: e for e in idx['kobudo']}
    for i, (slug, k) in enumerate(katas.items(), 1):
        fs = f'{arma}-{slug}'
        b = bunkai.get(slug)
        intro = ''.join(f'<p>{p}</p>' for p in k['intro'])
        if b:
            intro += ''.join(f'<p><strong>Bunkai.</strong> {p}</p>' for p in b['intro'])
        steps = [{'l': l, 't': t, 'd': None, 'img': None} for l, t in k['steps']]
        bsteps = [{'l': l, 't': t, 'img': None} for l, t in (b['steps'] if b else [])]
        path = os.path.join(DATA, f'k-{fs}.json')
        if os.path.exists(path):
            old = load(path)
            for key, new in (('steps', steps), ('bunkai', bsteps)):
                if len(old[key]) == len(new):
                    for a, z in zip(old[key], new):
                        z['img'] = a['img']
        nums = [int(m.group()) for s in steps for m in [re.match(r'\d+', s['l'])] if m]
        n = max(nums) if nums else len(steps)
        save(path, {'slug': fs, 'name': k['name'], 'tome': NOMBRE[arma],
                    'eyebrow': f'Kobudo · {NOMBRE[arma]} · {i} de {len(katas)}',
                    'intro': intro, 'n': n, 'steps': steps, 'bunkai': bsteps})
        row = {'slug': fs, 'name': k['name'], 'weapon': arma, 'grade': f'Kata {i}', 'n': n, 'nb': len(bsteps)}
        if fs in antes and 'thumb' in antes[fs]:
            row['thumb'] = antes[fs]['thumb']
        rows.append(row)
        search += [[fs, 'k', s['l'], s['t']] for s in steps]
        search += [[fs, 'b', s['l'], s['t']] for s in bsteps]
    otras = [e for e in idx['kobudo'] if e['weapon'] != arma]
    idx['kobudo'] = otras + rows
    save(os.path.join(DATA, 'index.json'), idx)
    sp = os.path.join(DATA, 'search.json')
    s = load(sp)
    s['k'] = [r for r in s['k'] if not r[0].startswith(arma + '-')] + search
    save(sp, s)
    print(f'{len(rows)} katas de {arma}, {len(search)} filas')


if __name__ == '__main__':
    main(sys.argv[1])
