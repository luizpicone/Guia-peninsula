// Distância a pé de cada condomínio até o mall e até a portaria em frente ao
// Península Fit. Calculada em 10/12/2026 pelo caminho real de pedestre
// (ruas e calçadas do OpenStreetMap, serviço FOSSGIS routing.openstreetmap.de),
// não em linha reta. O ponto de saída é o ponto do condomínio no mapa.
//
// Minutos = metros / 80 (passo de adulto, cerca de 4,8 km/h), arredondado para cima.
// Para recalcular: scripts/distancias.py.

export type Destino = "mall" | "portaria";

export const DESTINOS: Record<Destino, { nome: string; rotulo: string; lat: number; lng: number; nota: string }> = {
  mall: {
    nome: "Mall da Península",
    rotulo: "Até o mall",
    lat: -22.9896,
    lng: -43.3515,
    nota: "Ponto entre o Saint Barth e o La Maison de Gauguin (informado pelo Luiz). Posição aproximada, a conferir no mapa.",
  },
  portaria: {
    nome: "Portaria em frente ao Península Fit",
    rotulo: "Até a portaria (em frente ao Fit)",
    lat: -22.98904,
    lng: -43.35745,
    nota: "Início da Av. das Acácias, em frente ao Península Fit (informado pelo Luiz). Posição aproximada, a conferir no mapa.",
  },
};

export const METROS_POR_MINUTO = 80;

export function minutosAPe(metros: number) {
  return Math.max(1, Math.ceil(metros / METROS_POR_MINUTO));
}

export const FONTE_DISTANCIAS = {
  nome: "Rotas a pé: OpenStreetMap (routing.openstreetmap.de)",
  url: "https://routing.openstreetmap.de/",
};

/** Metros a pé, pelo caminho real. */
export const distancias: Record<string, Record<Destino, number>> = {
  "via-bella": { mall: 905, portaria: 468 },
  endless: { mall: 1296, portaria: 877 },
  "peninsula-way": { mall: 795, portaria: 358 },
  mandarim: { mall: 162, portaria: 765 },
  inside: { mall: 387, portaria: 561 },
  "be-peninsula": { mall: 569, portaria: 1269 },
  "peninsula-life": { mall: 815, portaria: 203 },
  "peninsula-excellence": { mall: 483, portaria: 1108 },
  "green-ii": { mall: 615, portaria: 128 },
  "peninsula-smart": { mall: 279, portaria: 882 },
  "peninsula-fit": { mall: 719, portaria: 24 },
  "saint-martin": { mall: 391, portaria: 1076 },
  "peninsula-style": { mall: 208, portaria: 837 },
  "quintas-da-peninsula": { mall: 689, portaria: 1311 },
  "soul-peninsula": { mall: 333, portaria: 1033 },
  "gran-thai": { mall: 305, portaria: 693 },
  evidence: { mall: 265, portaria: 894 },
  "la-maison-de-gauguin": { mall: 166, portaria: 800 },
  "360-on-the-park": { mall: 598, portaria: 432 },
  paradiso: { mall: 312, portaria: 915 },
  "green-i": { mall: 490, portaria: 255 },
  "royal-green": { mall: 328, portaria: 484 },
  "via-privilege": { mall: 600, portaria: 1299 },
  "saint-barth": { mall: 128, portaria: 641 },
  insigna: { mall: 676, portaria: 1376 },
  singular: { mall: 310, portaria: 447 },
  mondrian: { mall: 620, portaria: 1319 },
  aquarela: { mall: 713, portaria: 1413 },
  atmosfera: { mall: 198, portaria: 563 },
  bernini: { mall: 486, portaria: 1089 },
  fontvieille: { mall: 193, portaria: 572 },
  "residencial-monet": { mall: 423, portaria: 1026 },
};
