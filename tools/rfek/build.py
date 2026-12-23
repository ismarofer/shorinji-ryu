#!/usr/bin/env python3
"""Publica el capítulo «Normativa Grados RFEK» a partir de normativa-rfek.html.

Uso (desde la raíz del repo):  python3 tools/rfek/build.py
Escribe data/t-normativa-rfek.json y actualiza su entrada en data/index.json y data/search.json.
"""
import html, json, os, re

SRC = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(SRC, '..', '..', 'data')
CID, TITLE = 'normativa-rfek', 'Normativa Grados RFEK'


def load(name):
    with open(os.path.join(DATA, name), encoding='utf-8') as fh:
        return json.load(fh)


def save(name, obj):
    with open(os.path.join(DATA, name), 'w', encoding='utf-8') as fh:
        json.dump(obj, fh, ensure_ascii=False, separators=(',', ':'))


def main():
    with open(os.path.join(SRC, CID + '.html'), encoding='utf-8') as fh:
        body = fh.read().strip()
    save(f't-{CID}.json', {'id': CID, 'title': TITLE, 'group': 'gen', 'html': body})

    idx = load('index.json')
    ch = [c for c in idx['chapters'] if c['id'] != CID]
    at = next(i for i, c in enumerate(ch) if c['id'] == 'grados') + 1
    ch.insert(at, {'id': CID, 'title': TITLE, 'group': 'gen'})
    idx['chapters'] = ch
    save('index.json', idx)

    search = load('search.json')
    rows = []
    for _, inner in re.findall(r'<(p|li|td|h2|summary)(?: [^>]*)?>(.*?)</\1>', body, re.S):
        text = html.unescape(re.sub(r'<[^>]+>', '', inner)).strip()
        if len(text) > 3:
            rows.append([CID, text])
    search['c'] = [r for r in search['c'] if r[0] != CID] + rows
    save('search.json', search)
    print(len(rows), 'entradas de búsqueda')


if __name__ == '__main__':
    main()
