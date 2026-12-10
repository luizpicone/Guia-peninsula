"""Recalcula as distâncias a pé (src/data/distancias.ts).

Uso: python3 scripts/distancias.py
Lê os pontos de src/data/localizacao.ts e imprime metros a pé até o mall e a
portaria, pelo serviço de rotas de pedestre do OpenStreetMap (FOSSGIS).
Se mudar o mall ou a portaria, atualize DESTINO aqui e em distancias.ts.
"""
import json, re, time, urllib.request

DESTINO = {"mall": (-22.9896, -43.3515), "portaria": (-22.98904, -43.35745)}
URL = "https://routing.openstreetmap.de/routed-foot/route/v1/driving/{},{};{},{}?overview=false"

s = open("src/data/localizacao.ts", encoding="utf-8").read()
s = s[s.index("export const localizacoes"):]
partes = re.split(r'\n  "?([a-z0-9-]+)"?: \{', s)
for slug, corpo in zip(partes[1::2], partes[2::2]):
    m = re.search(r"lat: (-?[\d.]+), lng: (-?[\d.]+)", corpo)
    if not m:
        continue
    lat, lng = float(m.group(1)), float(m.group(2))
    res = {}
    for nome, (dlat, dlng) in DESTINO.items():
        r = json.load(urllib.request.urlopen(URL.format(lng, lat, dlng, dlat), timeout=30))
        # distância da rota + trecho do ponto do condomínio até a rua mais próxima
        res[nome] = round(r["routes"][0]["distance"] + r["waypoints"][0]["distance"])
        time.sleep(0.5)
    chave = f'"{slug}"' if "-" in slug or slug[0].isdigit() else slug
    print(f"  {chave}: {{ mall: {res['mall']}, portaria: {res['portaria']} }},")
