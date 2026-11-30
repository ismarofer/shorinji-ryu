#!/usr/bin/env python3
"""Convierte las fotos del manual de bo en dibujos como los de karate.

Para cada foto: recorta la figura con la máscara (fondo fuera, el bo dentro),
borra las caras con un círculo gris, aplana los colores, dibuja los pliegues y el
contorno, y guarda un WebP sobre blanco.

Uso: dibujar.py <foto.png> <mascara.png> <salida.webp> <kata|bunkai> [yunet.onnx]
     o, importado, dibujar(foto, mascara, modo, detector) -> PIL.Image
"""
import sys
import cv2
import numpy as np
from PIL import Image

INK = (52, 52, 56)
FACE = (150, 150, 150)
FACE_EDGE = (95, 95, 98)


def _faces(img, det):
    """Caras con YuNet sobre la foto ampliada; devuelve (cx, cy, r) en píxeles de img."""
    out = []
    if det is None:
        return out
    for scale in (3.0, 2.0, 4.0):
        big = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
        det.setInputSize((big.shape[1], big.shape[0]))
        _, f = det.detect(big)
        if f is not None:
            for r in f:
                x, y, w, h = r[:4] / scale
                out.append((x + w / 2, y + h / 2 - h * 0.05, max(w, h) * 0.72))
        if out:
            break
    return out


def _heads_by_skin(img, mask):
    """Plan B: manchas de piel en la parte alta de cada figura."""
    ycc = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
    skin = ((ycc[..., 1] > 135) & (ycc[..., 1] < 180) & (ycc[..., 2] > 80) & (ycc[..., 2] < 130) & (mask > 128)).astype(np.uint8)
    skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(skin)
    ys, xs = np.nonzero(mask > 128)
    if len(ys) == 0:
        return []
    top, bottom = ys.min(), ys.max()
    hgt = bottom - top
    out = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 0.0012 * mask.size or a < 30:
            continue
        cx, cy = cen[i]
        # una cabeza: mancha compacta, en el tercio superior de la figura
        if cy - top < 0.32 * hgt and 0.5 < w / max(h, 1) < 1.6:
            out.append((cx, cy, max(w, h) * 0.75))
    return out


def dibujar(photo_bgr, mask, mode, det=None):
    img = photo_bgr
    m = (mask > 110).astype(np.uint8) * 255
    # quita restos sueltos del fondo
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0).astype(np.uint8))
    if n > 1:
        big = st[1:, cv2.CC_STAT_AREA].max()
        keep = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= max(0.04 * big, 40)]
        m = np.isin(lab, keep).astype(np.uint8) * 255
    faces = _faces(img, det) or _heads_by_skin(img, m)

    # colores planos: suavizar, bajar saturación y posterizar
    sm = cv2.bilateralFilter(img, 9, 60, 9)
    hsv = cv2.cvtColor(sm, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] *= 0.4
    v = hsv[..., 2]
    hsv[..., 2] = np.clip(np.round((v / 255) ** 0.8 * 4) / 4 * 235 + 20, 0, 255)
    flat = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)

    # pliegues: bordes del interior
    gray = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY)
    ed = cv2.Canny(gray, 50, 120)
    inner = cv2.erode(m, np.ones((5, 5), np.uint8))
    ed[inner == 0] = 0

    canvas = np.full_like(img, 255)
    canvas[m > 0] = flat[m > 0]
    canvas[ed > 0] = (np.array(INK) * 0.6 + canvas[ed > 0] * 0.4).astype(np.uint8)
    for cx, cy, r in faces:
        cv2.circle(canvas, (int(cx), int(cy)), int(r), FACE, -1, cv2.LINE_AA)
        cv2.circle(canvas, (int(cx), int(cy)), int(r), FACE_EDGE, max(1, int(r / 8)), cv2.LINE_AA)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    th = max(2, round(max(img.shape[:2]) / 160))
    cv2.drawContours(canvas, cs, -1, INK, th, cv2.LINE_AA)

    # recorte ajustado y tamaño como en karate
    ys, xs = np.nonzero(m)
    if len(ys):
        pad = th * 2 + 4
        y0, y1 = max(0, ys.min() - pad), min(img.shape[0], ys.max() + pad)
        x0, x1 = max(0, xs.min() - pad), min(img.shape[1], xs.max() + pad)
        for cx, cy, r in faces:
            y0 = max(0, min(y0, int(cy - r) - pad))
        canvas = canvas[y0:y1, x0:x1]
    im = Image.fromarray(cv2.cvtColor(canvas, cv2.COLOR_BGR2RGB))
    W, H = (460, 400) if mode == 'bunkai' else (300, 420)
    s = min(W / im.width, H / im.height)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    return im, len(faces)


def detector(path):
    return cv2.FaceDetectorYN.create(path, '', (320, 320), 0.6, 0.3, 50)


if __name__ == '__main__':
    photo, mask, out, mode = sys.argv[1:5]
    det = detector(sys.argv[5]) if len(sys.argv) > 5 else None
    im, nf = dibujar(cv2.imread(photo), cv2.imread(mask, cv2.IMREAD_GRAYSCALE), mode, det)
    im.save(out, 'WEBP', quality=62, method=6)
    print(out, im.size, 'caras:', nf)
