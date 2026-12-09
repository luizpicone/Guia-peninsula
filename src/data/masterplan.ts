// Dados lidos do Masterplan da Península (Carvalho Hosken, GEPRO, 27/06/2014, escala 1/5.000),
// enviado pelo Luiz em 9/12/2026. É um documento de planejamento: o que foi construído pode diferir.
// `colunas` = números desenhados dentro de cada bloco no masterplan (finais de apartamento por andar).
// `numero` = número de porta desenhado junto ao lote; a rua do número ainda precisa ser confirmada.

export type Bloco = { nome: string; colunas: number | null };

export type DadosMasterplan = {
  socio: string; // incorporador/sócio na tabela do masterplan
  numero?: string;
  blocos: Bloco[];
  nota?: string;
};

export const FONTE_MASTERPLAN = "Masterplan Península (Carvalho Hosken, 27/06/2014)";

export const masterplan: Record<string, DadosMasterplan> = {
  "via-bella": { socio: "Via", numero: "550", blocos: [{ nome: "Via Natura", colunas: 8 }, { nome: "Via Vita", colunas: 8 }] },
  "peninsula-way": { socio: "RJZ Cyrela", numero: "100", blocos: [{ nome: "Garden Way", colunas: 10 }, { nome: "Premium Way", colunas: 10 }], nota: "No mesmo lote há o Península Office (comercial)." },
  mandarim: { socio: "RJZ Cyrela", numero: "960", blocos: [{ nome: "Torre única (em L)", colunas: null }] },
  "peninsula-life": { socio: "Cymbal", numero: "500", blocos: [{ nome: "Bloco único", colunas: 10 }] },
  "peninsula-excellence": { socio: "Comasa / Calçada", numero: "1.259", blocos: [{ nome: "Exclusive", colunas: 7 }, { nome: "Unique", colunas: 4 }] },
  "green-ii": { socio: "Gafisa", numero: "150", blocos: [{ nome: "Green Lake", colunas: 6 }, { nome: "Green Garden", colunas: 6 }] },
  "peninsula-smart": { socio: "Saí Azul", numero: "1.070", blocos: [{ nome: "Bloco único", colunas: 8 }] },
  "peninsula-fit": { socio: "Gafisa", numero: "350", blocos: [{ nome: "Fit 1", colunas: 8 }, { nome: "Fit 2", colunas: 8 }], nota: "No masterplan fica na Av. das Acácias, dentro da Península." },
  "saint-martin": { socio: "RJZ Cyrela", numero: "300", blocos: [{ nome: "Saint Louis", colunas: 4 }, { nome: "Marigot", colunas: 4 }, { nome: "Cole Bay", colunas: 10 }, { nome: "Grand Case", colunas: 10 }, { nome: "Grand Ilet", colunas: 10 }] },
  "peninsula-style": { socio: "Cymbal", numero: "1.015", blocos: [{ nome: "Bloco único", colunas: 8 }] },
  "quintas-da-peninsula": { socio: "Canopus", numero: "1.160", blocos: [{ nome: "Quintas do Sol", colunas: 2 }, { nome: "Quintas do Mar", colunas: 2 }, { nome: "Quintas do Bosque", colunas: 4 }, { nome: "Quintas do Lago", colunas: 4 }] },
  "soul-peninsula": { socio: "Canopus", blocos: [{ nome: "Harmony", colunas: 6 }, { nome: "Energy", colunas: 6 }, { nome: "Liberty", colunas: 6 }] },
  "be-peninsula": { socio: "Canopus", blocos: [{ nome: "Bloco 4", colunas: 4 }, { nome: "Bloco 5", colunas: 4 }, { nome: "Bloco 6", colunas: 6 }], nota: "No masterplan estes blocos aparecem dentro do lote do Soul, sem nome. Segundo o Luiz, são do Be Península." },
  evidence: { socio: "Cymbal", numero: "1.067", blocos: [{ nome: "Bloco único", colunas: 6 }] },
  "la-maison-de-gauguin": { socio: "Carmo e Calçada", numero: "50", blocos: [{ nome: "Bloco único", colunas: 6 }] },
  "360-on-the-park": { socio: "RJZ Cyrela", blocos: [{ nome: "Central Park", colunas: 4 }, { nome: "Hyde Park", colunas: 4 }, { nome: "Salt Lake", colunas: 6 }, { nome: "Lake Tahoe", colunas: 6 }], nota: "No masterplan aparece como \"On the Park\"." },
  paradiso: { socio: "Saí Azul", numero: "1.020", blocos: [{ nome: "Bloco único", colunas: 6 }] },
  "green-i": { socio: "Gafisa", numero: "280", blocos: [{ nome: "Green Bay", colunas: 4 }, { nome: "Green Star", colunas: 4 }] },
  "royal-green": { socio: "Multiplan", numero: "410", blocos: [{ nome: "Golden Royal", colunas: 2 }, { nome: "Grand Royal", colunas: 4 }], nota: "Fica na Av. das Acácias, de frente para a lagoa (confirmado pelo Luiz)." },
  inside: { socio: "RJZ Cyrela", blocos: [{ nome: "Bloco único", colunas: 8 }], nota: "No masterplan o lote aparece como \"Way 7\" (LT.7 / QD.9). Segundo o Luiz, é o Inside." },
  "gran-thai": { socio: "Tegra (lotes originalmente da RJZ Cyrela)", blocos: [], nota: "Ocupa os lotes que o masterplan chama de \"Way 3\" e \"Way 6\", ao lado do parque, com 2 blocos desenhados. O projeto atual terá 3 torres (informado pelo Luiz)." },
  "via-privilege": { socio: "Via", numero: "1.000", blocos: [{ nome: "Prestige", colunas: 4 }, { nome: "Classique", colunas: 2 }, { nome: "Maxime", colunas: 2 }] },
  "saint-barth": { socio: "RJZ Cyrela", numero: "155", blocos: [{ nome: "Flamands", colunas: 4 }, { nome: "Saint Jean", colunas: 4 }, { nome: "Lorient", colunas: 4 }, { nome: "Le Petit Anse", colunas: 6 }, { nome: "Gouverneur", colunas: 4 }] },
  mondrian: { socio: "Comasa / Calçada", numero: "1.100", blocos: [{ nome: "Amsterdan", colunas: 2 }, { nome: "Rotterdan", colunas: 2 }] },
  aquarela: { socio: "Canopus", numero: "880", blocos: [{ nome: "Aquamarine", colunas: 3 }, { nome: "Emerald", colunas: 4 }, { nome: "Turmaline", colunas: 4 }] },
  atmosfera: { socio: "RJZ Cyrela", numero: "540", blocos: [{ nome: "Ambience", colunas: 4 }, { nome: "Essence", colunas: 4 }, { nome: "Verveine", colunas: 4 }, { nome: "Poeme", colunas: 4 }] },
  bernini: { socio: "Carmo e Calçada", numero: "1.250", blocos: [{ nome: "Palazzo Barberine", colunas: 6 }, { nome: "Palazzo Ludovisi", colunas: 4 }] },
  fontvieille: { socio: "Carvalho Hosken", numero: "607", blocos: [{ nome: "Torre A, Maison Grimald", colunas: 2 }, { nome: "Torre B, Maison Charles Premier", colunas: 2 }, { nome: "Torre C, Maison Saint-Charles", colunas: 2 }, { nome: "Torre D, Maison des Guelfes", colunas: 2 }] },
  "residencial-monet": { socio: "Carmo e Calçada", numero: "1.180", blocos: [{ nome: "Bloco único", colunas: 6 }] },
};

// Empreendimentos que estão no masterplan e ainda não estão na lista do guia.
export const foraDaLista = [
  { nome: "Sixty", socio: "RJZ Cyrela", numero: "555", blocos: "1 bloco, 4 colunas" },
  { nome: "Opportunity (LT.1 / QD.2)", socio: "Opportunity", numero: null, blocos: "1 bloco, 4 colunas" },
];
