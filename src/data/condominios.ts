// Dados coletados de fontes públicas em 2026-12-09. Nada aqui foi confirmado
// com construtoras: cada condomínio lista suas fontes. `null` = ainda não sabemos.

export type Fonte = { nome: string; url: string };

export type Status = "pronto" | "em_obras";

export type Lazer =
  | "piscina"
  | "piscina_aquecida"
  | "academia"
  | "sauna"
  | "spa"
  | "brinquedoteca"
  | "cinema"
  | "boliche"
  | "quadra"
  | "coworking";

export type Rua = "Acácias" | "Flamboyants" | "Jacarandás" | "Bromélias" | "Outra";

export type Condominio = {
  slug: string;
  nome: string;
  rua: Rua | null;
  endereco?: string;
  areaMin: number | null; // m² privativos
  areaMax: number | null;
  quartosMin: number | null;
  quartosMax: number | null;
  porte: string | null;
  destaques: string;
  lazer: Lazer[];
  vistaLagoa?: boolean;
  status: Status;
  observacao?: string;
  fontes: Fonte[];
};

const INVEXO: Fonte = {
  nome: "Invexo",
  url: "https://luxury.invexo.com.br/peninsula-barra-da-tijuca-rio-de-janeiro-rj/",
};
const PODIUM: Fonte = {
  nome: "Podium Imóveis",
  url: "https://www.podiumimoveis.com.br/condominios",
};
const INFOMONEY_TEGRA: Fonte = {
  nome: "InfoMoney (1/9/2025)",
  url: "https://www.infomoney.com.br/?p=3006620",
};

export const condominios: Condominio[] = [
  { slug: "via-bella", nome: "Via Bella", rua: "Acácias", areaMin: 65, areaMax: 79, quartosMin: 2, quartosMax: 2, porte: "1 torre", destaques: "Arquitetura neoclássica", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "endless", nome: "Endless Península (Edsa)", rua: null, areaMin: 69, areaMax: 253, quartosMin: 2, quartosMax: 4, porte: null, destaques: "Lançamento", lazer: [], status: "em_obras", observacao: "Metragens tiradas de anúncios; confirmar com a construtora.", fontes: [{ nome: "Trovit", url: "https://imoveis.trovit.com.br/cobertura-peninsula-barra-tijuca" }] },
  { slug: "peninsula-way", nome: "Península Way (Garden Way e Premium Way)", rua: "Flamboyants", areaMin: 69, areaMax: 90, quartosMin: 2, quartosMax: 3, porte: "2 prédios", destaques: "Piscina, spinning", lazer: ["piscina", "academia"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "mandarim", nome: "Mandarim", rua: "Flamboyants", areaMin: 69, areaMax: 278, quartosMin: 2, quartosMax: 3, porte: "Torre em meia-lua", destaques: "1 a 2 vagas", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "inside", nome: "Inside (In Side)", rua: "Flamboyants", areaMin: 73, areaMax: 213, quartosMin: 2, quartosMax: 3, porte: null, destaques: "Piscina de 25 m, spa, sauna, brinquedoteca", lazer: ["piscina", "spa", "sauna", "brinquedoteca"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "be-peninsula", nome: "Be Península", rua: "Jacarandás", areaMin: 74, areaMax: 269, quartosMin: null, quartosMax: 3, porte: null, destaques: "Apartamentos e coberturas lineares, até 3 suítes", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "peninsula-life", nome: "Península Life", rua: null, areaMin: 93, areaMax: 110, quartosMin: 2, quartosMax: 3, porte: null, destaques: "Ao lado do Green Park; academia, sauna", lazer: ["academia", "sauna"], status: "pronto", fontes: [INVEXO] },
  { slug: "peninsula-excellence", nome: "Península Excellence", rua: "Flamboyants", areaMin: 94, areaMax: 204, quartosMin: 2, quartosMax: 4, porte: null, destaques: "Piscina central, sauna, academia", lazer: ["piscina", "sauna", "academia"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "green-ii", nome: "Green Garden e Green Lake (Green II)", rua: "Acácias", areaMin: 96, areaMax: 142, quartosMin: 2, quartosMax: 3, porte: "2 prédios", destaques: "Em frente ao Green Park", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "peninsula-smart", nome: "Península Smart", rua: "Flamboyants", areaMin: 96, areaMax: 118, quartosMin: 2, quartosMax: 3, porte: "1 prédio", destaques: "Piscina, brinquedoteca, ofurô", lazer: ["piscina", "brinquedoteca"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "peninsula-fit", nome: "Península Fit", rua: "Outra", endereco: "Av. Luiz Aranha", areaMin: 98, areaMax: 132, quartosMin: 2, quartosMax: 4, porte: null, destaques: "Perto do Green Park; academia, piscina, cinema", lazer: ["academia", "piscina", "cinema"], status: "pronto", observacao: "Confirmar se fica dentro da Península.", fontes: [INVEXO, PODIUM] },
  { slug: "saint-martin", nome: "Saint Martin", rua: "Jacarandás", areaMin: 107, areaMax: 160, quartosMin: 2, quartosMax: 4, porte: "5 torres de 15 andares", destaques: "2 a 4 suítes; boliche, cinema infantil", lazer: ["boliche", "cinema"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "peninsula-style", nome: "Península Style", rua: "Flamboyants", areaMin: 110, areaMax: 190, quartosMin: 3, quartosMax: 3, porte: "1 prédio", destaques: "Ao lado do Lagoon Park", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "quintas-da-peninsula", nome: "Quintas da Península", rua: "Jacarandás", areaMin: 119, areaMax: 224, quartosMin: 3, quartosMax: 4, porte: "4 prédios (Sol, Mar, Lago, Bosque)", destaques: "", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "soul-peninsula", nome: "Soul Península", rua: "Bromélias", areaMin: 127, areaMax: 346, quartosMin: 3, quartosMax: 4, porte: "3 torres, 270 unidades", destaques: "Terreno de 12.965 m²", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "gran-thai", nome: "Gran Thai Leisure Residence", rua: "Flamboyants", areaMin: 127, areaMax: 405, quartosMin: 3, quartosMax: 4, porte: null, destaques: "Tegra, Península Collection. Gardens e coberturas de 162 a 405 m²; paisagismo Burle Marx", lazer: ["spa", "brinquedoteca", "coworking", "academia", "piscina", "sauna"], status: "em_obras", fontes: [INFOMONEY_TEGRA] },
  { slug: "evidence", nome: "Evidence", rua: "Flamboyants", areaMin: 136, areaMax: 146, quartosMin: 4, quartosMax: 4, porte: "1 torre", destaques: "Junto ao Lagoon Park; quadra, sauna, ofurô", lazer: ["quadra", "sauna"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "la-maison-de-gauguin", nome: "La Maison de Gauguin", rua: "Flamboyants", areaMin: 139, areaMax: 142, quartosMin: 4, quartosMax: 4, porte: "1 prédio", destaques: "Em frente ao Open Mall", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "360-on-the-park", nome: "360° On the Park", rua: "Flamboyants", areaMin: 154, areaMax: 406, quartosMin: 3, quartosMax: 4, porte: null, destaques: "Cinema, gazebos, salão de beleza", lazer: ["cinema"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "paradiso", nome: "Paradiso", rua: "Flamboyants", areaMin: 154, areaMax: 406, quartosMin: 3, quartosMax: 5, porte: null, destaques: "", lazer: [], status: "pronto", observacao: "A fonte diverge: 154 a 406 m² ou 158 a 222 m².", fontes: [INVEXO, PODIUM] },
  { slug: "green-i", nome: "Green Bay e Green Star (Green I)", rua: "Acácias", areaMin: 157, areaMax: 179, quartosMin: 4, quartosMax: 4, porte: "2 prédios", destaques: "Vista para a lagoa", lazer: [], vistaLagoa: true, status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "royal-green", nome: "Royal Green", rua: "Bromélias", areaMin: 178, areaMax: 231, quartosMin: 4, quartosMax: 4, porte: "2 prédios", destaques: "Vista para a lagoa; cinema", lazer: ["cinema"], vistaLagoa: true, status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "via-privilege", nome: "Via Privilège", rua: "Jacarandás", areaMin: 197, areaMax: 259, quartosMin: 4, quartosMax: 4, porte: "3 torres", destaques: "2 a 4 suítes; piscina aquecida", lazer: ["piscina", "piscina_aquecida"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "saint-barth", nome: "Saint Barth", rua: "Flamboyants", endereco: "Av. Flamboyants da Península, 155", areaMin: 220, areaMax: 310, quartosMin: 4, quartosMax: 4, porte: "5 torres", destaques: "4 suítes; 2.100 m² de lazer, parque aquático, boliche", lazer: ["piscina", "boliche"], status: "pronto", fontes: [INVEXO, PODIUM, { nome: "Imóveis Península Barra", url: "https://imoveispeninsulabarra.com/condominio/saint-barth-peninsula/" }] },
  { slug: "insigna", nome: "Insigna Península", rua: null, areaMin: 221, areaMax: 364, quartosMin: 4, quartosMax: 4, porte: "3 torres, 39 unidades", destaques: "Carvalho Hosken e Azo; piscina de 25 m, sauna, mirante da floresta", lazer: ["piscina", "sauna", "academia"], status: "em_obras", observacao: "Em obras segundo a MySide (entrega prevista jul/2027); confirmar com a construtora.", fontes: [INVEXO, { nome: "Diário do Rio (5/10/2024)", url: "https://diariodorio.com/peninsula-na-barra-tera-condominio-de-luxo-com-conceito-de-casas-suspensas/" }] },
  { slug: "singular", nome: "Singular", rua: "Acácias", endereco: "Av. das Acácias da Península, 540", areaMin: 222, areaMax: 229, quartosMin: 4, quartosMax: 4, porte: null, destaques: "Tegra, Península Collection. 4 suítes; paisagismo Burle Marx", lazer: ["spa", "brinquedoteca", "coworking", "academia", "piscina", "sauna"], status: "em_obras", observacao: "Lopes cita área até 452 m².", fontes: [INFOMONEY_TEGRA, { nome: "Lopes", url: "https://www.lopes.com.br/lancamento/REM24674/peninsula-collection-singular-rio-de-janeiro-barra-da-tijuca" }] },
  { slug: "mondrian", nome: "Mondrian", rua: "Jacarandás", areaMin: 229, areaMax: 368, quartosMin: 4, quartosMax: 4, porte: "46 unidades", destaques: "Fachada de vidro, junto ao Lagoon Park", lazer: [], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "aquarela", nome: "Aquarela", rua: "Jacarandás", areaMin: null, areaMax: null, quartosMin: null, quartosMax: null, porte: "3 torres", destaques: "Vista para a lagoa; spa, pilates, academia, saunas", lazer: ["piscina", "spa", "academia", "sauna"], vistaLagoa: true, status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "atmosfera", nome: "Atmosfera", rua: "Acácias", areaMin: null, areaMax: null, quartosMin: 4, quartosMax: 4, porte: null, destaques: "Perto das trilhas e do píer; piscina, academia", lazer: ["piscina", "academia"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "bernini", nome: "Bernini", rua: "Flamboyants", endereco: "Av. Flamboyants da Península, 1250", areaMin: null, areaMax: null, quartosMin: null, quartosMax: null, porte: "1 prédio", destaques: "Piscina de 25 m, spa, sauna, playground", lazer: ["piscina", "spa", "sauna"], status: "pronto", fontes: [INVEXO, PODIUM] },
  { slug: "fontvieille", nome: "Fontvieille", rua: null, areaMin: null, areaMax: null, quartosMin: null, quartosMax: null, porte: "4 torres", destaques: "Acervo de arte, golfe, quadras de tênis", lazer: ["quadra"], status: "pronto", fontes: [INVEXO] },
  { slug: "residencial-monet", nome: "Residencial Monet", rua: "Flamboyants", areaMin: null, areaMax: null, quartosMin: null, quartosMax: null, porte: null, destaques: "", lazer: [], status: "pronto", fontes: [PODIUM] },
];

export const LAZER_LABEL: Record<Lazer, string> = {
  piscina: "Piscina",
  piscina_aquecida: "Piscina aquecida",
  academia: "Academia",
  sauna: "Sauna",
  spa: "Spa",
  brinquedoteca: "Brinquedoteca",
  cinema: "Cinema",
  boliche: "Boliche",
  quadra: "Quadra",
  coworking: "Coworking",
};

export function formatFaixa(min: number | null, max: number | null, unidade = ""): string {
  if (min == null && max == null) return "a confirmar";
  if (min == null) return `até ${max}${unidade}`;
  if (max == null || min === max) return `${min}${unidade}`;
  return `${min} a ${max}${unidade}`;
}
