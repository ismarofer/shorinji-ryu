#!/usr/bin/env python3
"""Fotos del manual de bo (bo.pdf) -> dibujos de los katas.

  fotos.py mapa      <bo.pdf>                    empareja cada foto con su movimiento o paso de bunkai -> fotos.json
  fotos.py mascaras  <bo.pdf> <carpeta>          recorta las figuras (rembg, birefnet-general); reanudable
  fotos.py dibujos   <bo.pdf> <carpeta> <yunet>  genera img/<xref>.webp con dibujar.py

Luego build.py incrusta los dibujos en data/k-bo-*.json.
Necesita: pymupdf, rembg, onnxruntime, opencv-python-headless y el modelo YuNet de opencv_zoo.
"""
import collections, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

# Páginas del PDF (1-based) de cada kata ('k') y de cada bunkai ('b').
RANGES=[('shodan-nokon','k',34,36),('nidan-nokon','k',37,40),('shodan-nokon','b',41,46),('sandan-nokon','k',47,52),('yondan-nokon','k',53,58),('sandan-nokon','b',59,67),
('sushi-nokon-sho','k',68,72),('sushi-nokon-sho','b',73,76),('matsu-higa-nokon','k',77,83),('matsu-higa-nokon','b',84,87),('yonegawa-nokon','k',88,94),('yonegawa-nokon','b',95,97),
('tenryu-nokon','k',98,101),('tenryu-nokon','b',102,104),('sushi-nokon-dai','k',105,111),('sushi-nokon-dai','b',112,115),('chatan-yara-nokon-sho','k',116,125),('chatan-yara-nokon-sho','b',126,132),
('sakugawa-nokon-sho','k',133,141),('sakugawa-nokon-sho','b',142,147),('shiro-taru-nokon','k',148,157),('shiro-taru-nokon','b',158,163),('chatan-yara-nokon-dai','k',164,175),('chatan-yara-nokon-dai','b',176,183),
('sakugawa-nokon-dai','k',184,193),('sakugawa-nokon-dai','b',194,202),('sakugawa-nokon-chu','k',203,212),('sakugawa-nokon-chu','b',213,217),('ginowan-nokon','k',218,230),('ginowan-nokon','b',231,238),
('hama-higa-nokon','k',239,254),('hama-higa-nokon','b',255,262),('tokumine-nokon','k',263,273),('tokumine-nokon','b',274,282),('tawada-nokon','k',283,294),('tawada-nokon','b',295,299),
('oyadomari-nokon','k',300,313),('oyadomari-nokon','b',314,325)]


def _caption(bb, words):
    x0, y0, x1, y1 = bb
    cand = [w for w in words if y1 - 3 <= w[1] <= y1 + 48 and x0 - 35 <= w[0] <= x1 - 5]
    if not cand:
        return ''
    top = min(w[1] for w in cand)
    line = sorted([w for w in cand if abs(w[1] - top) < 4 and w[0] <= x1 + 5], key=lambda w: w[0])
    return ' '.join(w[4] for w in line).strip()


def fotos_pdf(doc):
    for slug, mode, a, b in RANGES:
        for pn in range(a - 1, b):
            p = doc[pn]
            words = p.get_text('words')
            ims = [i for i in p.get_image_info(xrefs=True) if i['bbox'][2] - i['bbox'][0] > 40]
            ims.sort(key=lambda i: (round(i['bbox'][1] / 40), i['bbox'][0]))
            for im in ims:
                yield slug, mode, pn + 1, im['xref'], _caption(im['bbox'], words)


def mapa(pdf):
    import fitz
    from build import parse
    katas, bunkai = parse()
    groups = collections.defaultdict(list)
    for slug, mode, page, xref, cap in fotos_pdf(fitz.open(pdf)):
        groups[(slug, mode)].append((page, xref, cap))
    res, ok = {}, True
    for (slug, mode), L in groups.items():
        labels = [s[0] for s in (katas[slug]['steps'] if mode == 'k' else bunkai[slug]['steps'])]
        got = collections.OrderedDict()
        if mode == 'k':
            kam = False
            for page, xref, c in L:
                if re.match(r'^\d+[a-z]?-?\s*Vue', c):      # «vue de face»: la misma foto de frente
                    continue
                m = re.match(r'^(?:\S+\s+){0,2}?(\d+[a-z]?)\s*-', c) or re.match(r'^(\d+)\s+[A-Z]', c)
                if m: l = m.group(1)
                elif c.startswith('Annoncer'): l = 'Inicio'
                elif c.startswith('KAMAE') and not kam: l, kam = 'Kamae', True
                elif c.split()[-1:] == ['FIN']: l = 'Fin'
                elif re.match(r'^(Reprendre|Prendre)', c) and len(got) > 3: l = 'Fin?'
                else: continue
                if l in got:
                    if l + 'a' not in got and l[0].isdigit():
                        got[l + 'a'], got[l + 'b'] = got[l], xref
                    continue
                got[l] = xref
            if 'Fin?' in got:
                f = got.pop('Fin?')
                got.setdefault('Fin', f)
        else:
            byb = collections.defaultdict(list)
            for page, xref, c in L:
                m = re.match(r'^(\d+)\s*(à\s*\d+)?\s*([a-z])?\s*(\((suite|fin)\))?', c)
                if m and c[:1].isdigit():
                    byb[m.group(1)].append((m.group(3), m.group(5), bool(m.group(2)), xref))
            for base, items in byb.items():
                pre = f'{base}–{int(base) + 3}' if any(x[2] for x in items) else base
                if len(items) == 1 and not items[0][0]:
                    got[pre] = items[0][3]
                elif all(x[0] for x in items):
                    for let, _, _, xref in items: got[pre + let] = xref
                else:   # «N», «N (suite)»…, «N (fin)» -> Na, Nb…
                    order = [x for x in items if not x[1]] + [x for x in items if x[1] == 'suite'] + [x for x in items if x[1] == 'fin']
                    for i, x in enumerate(order): got[pre + 'abcdefg'[i]] = x[3]
        miss = [l for l in labels if l not in got]
        print(f'{slug} {mode}: {len(labels) - len(miss)}/{len(labels)}' + (f'  sin foto: {miss}' if miss else ''))
        res.setdefault(slug, {})[mode] = {l: got[l] for l in labels if l in got}
    with open(os.path.join(HERE, 'fotos.json'), 'w', encoding='utf-8') as fh:
        json.dump(res, fh, ensure_ascii=False, indent=1)


def _xrefs():
    m = json.load(open(os.path.join(HERE, 'fotos.json'), encoding='utf-8'))
    return sorted({x for s in m.values() for md in s.values() for x in md.values()})


def _foto(doc, xref):
    import fitz
    pix = fitz.Pixmap(doc, xref)
    if pix.alpha: pix = fitz.Pixmap(pix, 0)
    if pix.n != 3: pix = fitz.Pixmap(fitz.csRGB, pix)
    return pix.tobytes('png')


def mascaras(pdf, out):
    import fitz, io, onnxruntime as ort
    from PIL import Image
    from rembg import remove, new_session
    doc = fitz.open(pdf)
    os.makedirs(out, exist_ok=True)
    so = ort.SessionOptions(); so.enable_cpu_mem_arena = False
    s = new_session('birefnet-general', sess_opts=so)   # el modelo pequeño pierde el bo contra la pared
    for x in _xrefs():
        p = os.path.join(out, f'{x}.png')
        if not os.path.exists(p):
            remove(Image.open(io.BytesIO(_foto(doc, x))).convert('RGB'), session=s, only_mask=True).save(p)


def dibujos(pdf, masks, yunet):
    import fitz, cv2, numpy as np
    from dibujar import dibujar, detector
    doc, det = fitz.open(pdf), detector(yunet)
    m = json.load(open(os.path.join(HERE, 'fotos.json'), encoding='utf-8'))
    bunkai_x = {x for s in m.values() for x in s.get('b', {}).values()}
    os.makedirs(os.path.join(HERE, 'img'), exist_ok=True)
    sin_cara = []
    for x in _xrefs():
        img = cv2.imdecode(np.frombuffer(_foto(doc, x), np.uint8), cv2.IMREAD_COLOR)
        mk = cv2.imread(os.path.join(masks, f'{x}.png'), cv2.IMREAD_GRAYSCALE)
        im, nf = dibujar(img, mk, 'bunkai' if x in bunkai_x else 'kata', det)
        im.save(os.path.join(HERE, 'img', f'{x}.webp'), 'WEBP', quality=62, method=6)
        if not nf: sin_cara.append(x)
    print('sin cara detectada (revisar a mano):', sin_cara)


if __name__ == '__main__':
    cmd, *args = sys.argv[1:]
    {'mapa': mapa, 'mascaras': mascaras, 'dibujos': dibujos}[cmd](*args)
