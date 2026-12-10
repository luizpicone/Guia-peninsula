// Para onde as janelas de cada coluna estão viradas (a "face" do apartamento).
// Fonte: masterplan de 2014 (norte = ponta preta da rosa dos ventos, que no desenho
// aponta para a direita). Para cada bloco, a direção de cada coluna é o lado de fora
// do prédio onde ela fica (onde estão as varandas, desenhadas como retângulos brancos).
// Colunas de quina ficam com a direção diagonal. É uma leitura aproximada: o Luiz
// confere e corrige na página /ajustar-sol.
// Ficaram sem direção (a confirmar): blocos de 2 colunas, blocos em fila única
// (apartamentos de frente e fundos), Mandarim, Fontvieille, Gran Thai e algumas
// colunas do meio de blocos irregulares.
//
// Formato: orientacoes[slug do condomínio][nome do bloco, igual ao masterplan.ts]
// = lista com uma direção por coluna, na ordem 01, 02, 03... `null` = a confirmar.

export type Direcao = "N" | "NE" | "L" | "SE" | "S" | "SO" | "O" | "NO";

export const DIRECOES: Direcao[] = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];

/** Ângulo da direção, em graus, contando a partir do norte no sentido do relógio. */
export const AZIMUTE: Record<Direcao, number> = { N: 0, NE: 45, L: 90, SE: 135, S: 180, SO: 225, O: 270, NO: 315 };

export const NOME_DIRECAO: Record<Direcao, string> = {
  N: "Norte",
  NE: "Nordeste",
  L: "Leste",
  SE: "Sudeste",
  S: "Sul",
  SO: "Sudoeste",
  O: "Oeste",
  NO: "Noroeste",
};

export const orientacoes: Record<string, Record<string, (Direcao | null)[]>> = {
  "via-bella": {
    "Via Natura": ["NE", "SE", "N", "S", "N", "S", "NO", "SO"],
    "Via Vita": ["NE", "SE", "N", "S", "N", "S", "NO", "SO"],
  },
  "peninsula-way": {
    "Garden Way": ["SE", "SO", "O", "O", "O", "NO", "NE", "L", "L", "L"],
    "Premium Way": ["SE", "NE", "N", "N", "N", "NO", "SO", "S", "S", "S"],
  },
  "peninsula-life": {
    "Bloco único": ["SO", "NO", "N", "N", "N", "NE", "SE", "S", "S", "S"],
  },
  "peninsula-fit": {
    "Fit 1": ["O", "SO", "SE", "L", "L", "NE", "NO", "O"],
    "Fit 2": ["O", "SO", "SE", "L", "L", "NE", "NO", "O"],
  },
  "green-ii": {
    "Green Lake": ["SO", "SE", "O", "L", "NE", "NO"],
    "Green Garden": ["SE", "SO", "L", "O", "NO", "NE"],
  },
  "green-i": {
    "Green Bay": ["SE", "SO", "NE", "NO"],
    "Green Star": ["SE", "SO", "NE", "NO"],
  },
  "360-on-the-park": {
    "Central Park": ["NO", "NE", "SE", "SO"],
    "Hyde Park": ["NO", "NE", "SE", "SO"],
    "Salt Lake": ["NO", "NE", "L", "SE", "SO", "O"],
    "Lake Tahoe": ["NO", "NE", "L", "SE", "SO", "O"],
  },
  "atmosfera": {
    "Ambience": ["NO", "SO", "SE", "NE"],
    "Essence": ["N", "O", "S", "L"],
    "Verveine": ["O", "N", "L", "S"],
    "Poeme": ["L", "N", "O", "S"],
  },
  "inside": {
    "Bloco único": ["NO", "N", "N", "NE", "SE", "S", "S", "SO"],
  },
  "saint-barth": {
    "Flamands": ["NO", "NE", "SO", "SE"],
    "Saint Jean": ["S", "L", "N", "O"],
    "Le Petit Anse": ["SO", "NO", "SE", "NO", "SE", "NE"],
    "Gouverneur": ["S", "L", "NE", "O"],
  },
  "peninsula-smart": {
    "Bloco único": ["S", "O", "NO", "SE", "N", "L", "SE", "NO"],
  },
  "paradiso": {
    "Bloco único": ["N", "L", "SE", "NO", "S", "O"],
  },
  "peninsula-style": {
    "Bloco único": ["S", "O", "NO", "NO", "N", "L", "SE", "SE"],
  },
  "la-maison-de-gauguin": {
    "Bloco único": ["S", "SO", "NO", "NO", "NE", "L"],
  },
  "evidence": {
    "Bloco único": ["N", "L", "SE", null, "SO", "O"],
  },
  "saint-martin": {
    "Saint Louis": ["L", "N", "O", "S"],
    "Marigot": ["L", "N", "O", "S"],
    "Cole Bay": ["NE", "L", "S", "S", "S", "SO", "NO", "N", "N", "N"],
    "Grand Case": ["L", "S", "SO", "SO", "SO", "O", "N", "NE", "NE", "NE"],
    "Grand Ilet": ["L", "N", "NO", "NO", "NO", "O", "S", "SE", "SE", "SE"],
  },
  "quintas-da-peninsula": {
    "Quintas do Bosque": ["SO", "NO", "NE", "SE"],
    "Quintas do Lago": ["L", "N", "O", "S"],
  },
  "soul-peninsula": {
    "Harmony": ["N", "O", "NE", "S", "L", "SO"],
    "Energy": ["L", "N", null, null, "O", "S"],
    "Liberty": ["N", "O", "SO", "S", "L", "NE"],
  },
  "be-peninsula": {
    "Bloco 4": ["N", "L", "S", "O"],
    "Bloco 5": ["N", "L", "S", "O"],
    "Bloco 6": ["SO", "NO", "NO", "NE", "SE", "SE"],
  },
  "aquarela": {
    "Aquamarine": ["SE", "SO", "N"],
    "Emerald": ["S", "L", "N", "O"],
    "Turmaline": ["NE", "SE", "SO", "O"],
  },
  "peninsula-excellence": {
    "Exclusive": ["SO", null, "NO", null, null, "NE", "NE"],
  },
  "bernini": {
    "Palazzo Barberine": ["N", "L", null, null, "SO", "O"],
  },
  "residencial-monet": {
    "Bloco único": [null, null, "N", "L", "S", "O"],
  },
  "via-privilege": {
    "Prestige": ["S", "SE", "N", "NO"],
  },
  "royal-green": {
    "Golden Royal": ["SE", "SO"],
    "Grand Royal": ["SO", "SO", "SO", "SO"],
  },
};

export const FONTE_ORIENTACAO = "lidas do masterplan de 2014 pela posição de cada coluna no bloco; leitura aproximada, ainda a conferir";
