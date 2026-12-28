#!/usr/bin/env python3
"""Crea i file del logo «Sigillo» A&G.
Per cambiare nome al marchio: modifica NOME e SOTTOTITOLO qui sotto e rilancia
    python3 crea_logo.py /percorso/del/programma/glifo
Le lettere diventano forme fisse (font Didot del Mac), quindi il logo si vede
uguale ovunque, anche dove il font non c'è.
"""
import subprocess, sys, pathlib

NOME = "SUPREMA EVENT"
SOTTOTITOLO = "DALL'APERITIVO AL MATRIMONIO"

NERO, ORO, AVORIO, BLU = "#0E0E10", "#C9A45C", "#F6F1E7", "#142A4E"
GLIFO = sys.argv[1] if len(sys.argv) > 1 else "./glifo"
QUI = pathlib.Path(__file__).parent

def glifo(font, size, ch, xc, yb):
    return subprocess.run([GLIFO, font, str(size), ch, str(xc), str(yb)],
                          capture_output=True, text=True, check=True).stdout.strip()

def larghezza(font, size, ch):
    # larghezza dal riquadro del tracciato (basta per spaziare le lettere)
    d = glifo(font, size, ch, 0, 0)
    import re
    xs = [float(x) for x in re.findall(r"(-?\d+\.\d+),", d)]
    return (max(xs) - min(xs)) if xs else size * 0.35

def scritta(testo, font, size, xc, yb, spazio):
    """Restituisce i tracciati di una riga di testo centrata, con spaziatura."""
    w = [larghezza(font, size, c) if c != " " else size * 0.35 for c in testo]
    tot = sum(w) + spazio * (len(testo) - 1)
    x = xc - tot / 2
    parti = []
    for c, wi in zip(testo, w):
        if c != " ":
            parti.append(glifo(font, size, c, x + wi / 2, yb))
        x += wi + spazio
    return "".join(parti)

GRAD = f'''<linearGradient id="oro" gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="180" y2="180">
  <stop offset="0" stop-color="#E6CB8B"/><stop offset=".5" stop-color="{ORO}"/><stop offset="1" stop-color="#9C7A3A"/>
</linearGradient>'''

def sigillo(colore_a, fondo):
    g = glifo("Didot", 128, "G", 100, 140)
    a = glifo("Didot-Bold", 104, "A", 92, 132)
    e = glifo("Didot-Italic", 34, "&", 136, 150)
    return f'''<circle cx="100" cy="100" r="90" fill="none" stroke="url(#oro)" stroke-width="2.5"/>
<circle cx="100" cy="100" r="82" fill="none" stroke="url(#oro)" stroke-width="1"/>
<path d="{g}" fill="url(#oro)"/>
<path d="{a}" fill="{colore_a}" stroke="{fondo}" stroke-width="3" paint-order="stroke"/>
<path d="{e}" fill="url(#oro)"/>'''

def scrivi(nome, contenuto):
    (QUI / nome).write_text(contenuto)
    print("creato", nome)

# 1. Solo il sigillo, fondo trasparente
# Versione principale: su BLU. Versione per carta e documenti: su AVORIO.
for nome, col, fondo in [("sigillo-su-blu.svg", AVORIO, BLU),
                         ("sigillo-su-avorio.svg", BLU, AVORIO)]:
    scrivi(nome, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>{GRAD}</defs>{sigillo(col, fondo)}</svg>\n')

# 2. Icona del sito (quadrata, fondo blu notte)
scrivi("icona.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>{GRAD}</defs>'
       f'<rect width="200" height="200" rx="36" fill="{BLU}"/>{sigillo(AVORIO, BLU)}</svg>\n')

# 3. Logo completo: sigillo + nome + sottotitolo
nome_d = scritta(NOME, "Didot", 30, 100, 252, 7)
sotto_d = scritta(SOTTOTITOLO, "Didot", 10.5, 100, 276, 3.2)
for nome, col, fondo, testo in [("logo-completo-su-blu.svg", AVORIO, BLU, AVORIO),
                                ("logo-completo-su-avorio.svg", BLU, AVORIO, BLU)]:
    scrivi(nome, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 -6 420 296"><defs>{GRAD}</defs>'
           f'{sigillo(col, fondo)}<path d="{nome_d}" fill="{testo}"/><path d="{sotto_d}" fill="url(#oro)"/></svg>\n')
