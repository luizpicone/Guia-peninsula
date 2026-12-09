// Endereço e ponto no mapa de cada condomínio. Pesquisa feita em 2026-12-09
// em sites públicos (QuintoAndar, Lopes, Podium, MySide). Nada foi confirmado
// com os condomínios ou construtoras.
//
// CEP: na Península cada rua tem um CEP só (tabela dos Correios reproduzida em
// qualocep.com). Por isso o CEP aqui é o CEP da rua.
//
// confianca:
//   "confirmado"  = duas ou mais fontes trazem o mesmo endereço
//   "a_confirmar" = só uma fonte, ou fontes que discordam (ver `nota`)
//
// lat/lng: ponto que o QuintoAndar (ou MySide) usa no mapa da página do
// condomínio. É o ponto do endereço, não necessariamente a portaria.
// pontoConferido = posição arrastada no mapa por um morador (LUIZ, 9/12/2026).
// `null` = ainda não temos ponto confiável; o condomínio fica fora do mapa.

import type { Fonte } from "./condominios";

export type Confianca = "confirmado" | "a_confirmar";

export type Localizacao = {
  logradouro: string;
  numero: string | null;
  cep: string;
  lat: number | null;
  lng: number | null;
  confianca: Confianca;
  /** true = posição no mapa conferida por um morador da Península. */
  pontoConferido?: boolean;
  nota?: string;
  fontes: Fonte[];
};

export const CEP_FONTE: Fonte = {
  nome: "Qual o CEP (CEPs da Península)",
  url: "https://www.qualocep.com/cep/rj/rio-de-janeiro/barra-da-tijuca/?page=2",
};

const CEP = {
  acacias: "22776-000",
  bromelias: "22776-040",
  jacarandas: "22776-050",
  flamboyants: "22776-070",
  tamarindos: "22776-080",
  bauhineas: "22776-090",
};

const ACACIAS = "Avenida das Acácias da Península";
const FLAMB = "Avenida Flamboyants da Península";
const JACAR = "Rua dos Jacarandás da Península";
const BROM = "Rua das Bromélias da Península";
const BAUH = "Rua Bauhíneas da Península";
const TAMAR = "Rua Tamarindos da Península";

const qa = (id: string): Fonte => ({ nome: "QuintoAndar", url: `https://www.quintoandar.com.br/condominio/${id}` });
const lopes = (id: string): Fonte => ({ nome: "Lopes", url: `https://www.lopes.com.br/condominios/rj/rio-de-janeiro/barra-da-tijuca/${id}` });
const podium = (id: string): Fonte => ({ nome: "Podium Imóveis", url: `https://www.podiumimoveis.com.br/condominios/${id}` });

export const localizacoes: Record<string, Localizacao> = {
  "via-bella": {
    logradouro: BAUH, numero: "200", cep: CEP.bauhineas, lat: -22.98766, lng: -43.35762, pontoConferido: true, confianca: "confirmado",
    nota: "Fica na Rua Bauhíneas, não na Av. das Acácias como dizia a primeira versão.",
    fontes: [qa("via-bella-barra-da-tijuca-rio-de-janeiro-2drrsnxxnd"), lopes("REC212939/condominio-via-bella-peninsula-rua-bauhineas-da-peninsula-200"), podium("via-bella")],
  },
  endless: {
    logradouro: TAMAR, numero: "55", cep: CEP.tamarindos, lat: -22.98647, lng: -43.35811, pontoConferido: true, confianca: "a_confirmar",
    nota: "Só uma fonte com número (MySide). Ela informa CEP 22776-070, mas a tabela de CEPs dá 22776-080 para a Rua Tamarindos. Entrega prevista dez/2028.",
    fontes: [{ nome: "MySide", url: "https://myside.com.br/apartamento-venda-endless-peninsula-by-edsa-rio-de-janeiro-rj" }],
  },
  "peninsula-way": {
    logradouro: FLAMB, numero: "100", cep: CEP.flamboyants, lat: -22.9871, lng: -43.3576, pontoConferido: true, confianca: "confirmado",
    fontes: [qa("peninsula-way-barra-da-tijuca-rio-de-janeiro-vk87s79grp"), lopes("REC244865/condominio-grupamento-peninsula-way-office-avenida-flamboyants-da-peninsula-100")],
  },
  mandarim: {
    logradouro: FLAMB, numero: "960", cep: CEP.flamboyants, lat: -22.99051, lng: -43.35175, confianca: "confirmado",
    fontes: [qa("mandarim-barra-da-tijuca-rio-de-janeiro-vk87s7v34p"), lopes("REC224983/condominio-mandarim-avenida-flamboyants-da-peninsula-960")],
  },
  inside: {
    logradouro: FLAMB, numero: "550", cep: CEP.flamboyants, lat: -22.98755, lng: -43.35391, pontoConferido: true, confianca: "confirmado",
    fontes: [qa("in-side-peninsula-home-design-barra-da-tijuca-rio-de-janeiro-9d37sm63ep"), lopes("REC219487/condominio-in-side-peninsula-home-design-avenida-flamboyants-da-peninsula-550")],
  },
  "be-peninsula": {
    logradouro: JACAR, numero: "900", cep: CEP.jacarandas, lat: -22.99052, lng: -43.34785, confianca: "a_confirmar",
    nota: "QuintoAndar dá Jacarandás, 900. A Lopes põe o Soul Península no mesmo número, provavelmente por engano.",
    fontes: [qa("be-peninsula-barra-da-tijuca-rio-de-janeiro-k99s1l73ok")],
  },
  "peninsula-life": {
    logradouro: FLAMB, numero: "150", cep: CEP.flamboyants, lat: -22.98809, lng: -43.35761, pontoConferido: true, confianca: "a_confirmar",
    nota: "Fontes discordam da rua: QuintoAndar dá Av. Flamboyants, 150; Lopes dá Rua Bauhíneas, 150 (CEP 22776-090). Pode ser prédio de esquina.",
    fontes: [qa("peninsula-life-barra-da-tijuca-rio-de-janeiro-wdw2s1y13d"), lopes("REC227829/condominio-peninsula-life-rua-bauhineas-da-peninsula-150")],
  },
  "peninsula-excellence": {
    logradouro: FLAMB, numero: "1259", cep: CEP.flamboyants, lat: -22.9932, lng: -43.3506, confianca: "a_confirmar",
    nota: "Só uma fonte (Podium). Ponto colocado à mão (aproximado) a partir da indicação de um morador: fica na esquina da Rua dos Jacarandás com a Av. Flamboyants.",
    fontes: [podium("excellence")],
  },
  "green-ii": {
    logradouro: ACACIAS, numero: "150", cep: CEP.acacias, lat: -22.98923, lng: -43.35642, pontoConferido: true, confianca: "confirmado",
    nota: "Podium escreve 151; Lopes e QuintoAndar, 150.",
    fontes: [lopes("REC213097/condominio-edificio-green-lake-e-green-garden-avenida-das-acacias-da-peninsula-150"), qa("peninsula-barra-da-tijuca-rio-de-janeiro-pqmsw0602d"), podium("green-ii")],
  },
  "peninsula-smart": {
    logradouro: FLAMB, numero: "1070", cep: CEP.flamboyants, lat: -22.99142, lng: -43.35109, pontoConferido: true, confianca: "confirmado",
    fontes: [qa("peninsula-smart-barra-da-tijuca-rio-de-janeiro-wdw2sw8lgd"), lopes("REC216172/condominio-peninsula-smart-avenida-flamboyants-da-peninsula-1070")],
  },
  "peninsula-fit": {
    logradouro: ACACIAS, numero: "60", cep: CEP.acacias, lat: -22.98923, lng: -43.35739, pontoConferido: true, confianca: "a_confirmar",
    nota: "Fontes discordam: QuintoAndar e Lopes dão Av. das Acácias, 60; Podium e outra página da Lopes dão Av. João Cabral de Mello Neto, 350 (CEP 22775-057). Provavelmente é esquina.",
    fontes: [qa("peninsula-fit-barra-da-tijuca-rio-de-janeiro-rp0gsgz4rk"), lopes("REC243667/condominio-peninsula-fit-avenida-das-acacias-da-peninsula-60"), podium("peninsula-fit")],
  },
  "saint-martin": {
    logradouro: JACAR, numero: "300", cep: CEP.jacarandas, lat: -22.98859, lng: -43.34971, pontoConferido: true, confianca: "confirmado",
    fontes: [qa("saint-martin-barra-da-tijuca-rio-de-janeiro-6knzsxewgk"), lopes("REC223173/condominio-grupamento-residencial-saint-martin-rua-jacarandas-da-peninsula-300")],
  },
  "peninsula-style": {
    logradouro: FLAMB, numero: "1015", cep: CEP.flamboyants, lat: -22.99059, lng: -43.35076, confianca: "a_confirmar",
    nota: "Imovelguide dá Flamboyants, 1015 (o CEP que ele mostra está errado). O ponto vem de uma página do QuintoAndar sem nome do condomínio nesse mesmo número. Podium traz outro endereço, que parece copiado do Via Bella.",
    fontes: [{ nome: "Imovelguide", url: "https://imovelguide.com.br/condominio/condominio-peninsula-style/70841" }, qa("peninsula-barra-da-tijuca-rio-de-janeiro-wk27s4xe1p")],
  },
  "quintas-da-peninsula": {
    logradouro: JACAR, numero: "1160", cep: CEP.jacarandas, lat: -22.99286, lng: -43.35002, confianca: "confirmado",
    fontes: [qa("quintas-da-peninsula-barra-da-tijuca-rio-de-janeiro-0d71sqjj8d"), lopes("REC242586/condominio-quintas-da-peninsula-rua-jacarandas-da-peninsula-1160")],
  },
  "soul-peninsula": {
    logradouro: BROM, numero: "400", cep: CEP.bromelias, lat: -22.98994, lng: -43.34911, confianca: "confirmado",
    fontes: [qa("soul-peninsula-barra-da-tijuca-rio-de-janeiro-9dzqszo9wd"), lopes("REC240480/condominio-soul-peninsula-rua-das-bromelias-da-peninsula-400")],
  },
  "gran-thai": {
    logradouro: FLAMB, numero: null, cep: CEP.flamboyants, lat: -22.98824, lng: -43.35346, pontoConferido: true, confianca: "a_confirmar",
    nota: "Lançamento: as fontes só dizem Av. Flamboyants da Península, sem número.",
    fontes: [{ nome: "A+ Boutique Imobiliária", url: "https://amaisboutiqueimobiliaria.com.br/empreendimento/peninsula-collection-gran-thai/" }],
  },
  evidence: {
    logradouro: FLAMB, numero: "1067", cep: CEP.flamboyants, lat: -22.99098, lng: -43.35045, confianca: "confirmado",
    fontes: [qa("evidence-barra-da-tijuca-rio-de-janeiro-9p6js35w3k"), lopes("REC247547/condominio-peninsula-evidence-avenida-flamboyants-da-peninsula-1067")],
  },
  "la-maison-de-gauguin": {
    logradouro: FLAMB, numero: "50", cep: CEP.flamboyants, lat: -22.99019, lng: -43.35106, confianca: "a_confirmar",
    nota: "Número da Podium. O ponto vem de uma página do QuintoAndar sem nome nesse número e parece longe do início da avenida: conferir.",
    fontes: [podium("la-maison-de-gauguin"), qa("peninsula-barra-da-tijuca-rio-de-janeiro-keys5o32zp")],
  },
  "360-on-the-park": {
    logradouro: FLAMB, numero: "300", cep: CEP.flamboyants, lat: -22.98707, lng: -43.35584, pontoConferido: true, confianca: "confirmado",
    fontes: [qa("360-on-the-park-barra-da-tijuca-rio-de-janeiro-p0gs54m93k"), lopes("REC218238/condominio-360-on-the-park-avenida-flamboyants-da-peninsula-300")],
  },
  paradiso: {
    logradouro: FLAMB, numero: "1020", cep: CEP.flamboyants, lat: -22.99108, lng: -43.35147, pontoConferido: true, confianca: "a_confirmar",
    nota: "Só o QuintoAndar. A Podium põe o Residencial Monet no mesmo número.",
    fontes: [qa("paradiso-barra-da-tijuca-rio-de-janeiro-0d71sqq42d")],
  },
  "green-i": {
    logradouro: ACACIAS, numero: "280", cep: CEP.acacias, lat: -22.98923, lng: -43.35519, pontoConferido: true, confianca: "a_confirmar",
    nota: "Lopes dá Acácias, 280 (e outra página, 909). A Podium repete o número do Royal Green (410).",
    fontes: [lopes("REC244843/condominio-green-bay-e-green-star-avenida-das-acacias-da-peninsula-280"), qa("peninsula-barra-da-tijuca-rio-de-janeiro-9dzqszgj5d")],
  },
  "royal-green": {
    logradouro: ACACIAS, numero: "410", cep: CEP.acacias, lat: -22.98996, lng: -43.3541, pontoConferido: true, confianca: "confirmado",
    nota: "QuintoAndar e Podium dão Av. das Acácias, 410. A primeira versão do guia dizia Rua das Bromélias: talvez seja esquina.",
    fontes: [qa("royal-green-barra-da-tijuca-rio-de-janeiro-8kojs408ld"), podium("royal-green")],
  },
  "via-privilege": {
    logradouro: JACAR, numero: "1000", cep: CEP.jacarandas, lat: -22.9923, lng: -43.3482, confianca: "confirmado",
    nota: "Ponto colocado à mão (aproximado) a partir da indicação de um morador: fica entre o Aquarela e o Mondrian.",
    fontes: [qa("residencial-via-privilege-barra-da-tijuca-rio-de-janeiro-9p6jsxz04k"), lopes("REC230834/condominio-grupamento-residencial-via-privilege-rua-jacarandas-da-peninsula-1000")],
  },
  "saint-barth": {
    logradouro: FLAMB, numero: "155", cep: CEP.flamboyants, lat: -22.98902, lng: -43.35198, pontoConferido: true, confianca: "confirmado",
    fontes: [qa("saint-barth-barra-da-tijuca-rio-de-janeiro-rp0gs26zrk"), lopes("REC226330/condominio-peninsula-saint-barth-avenida-flamboyants-da-peninsula-155")],
  },
  insigna: {
    logradouro: JACAR, numero: "1021", cep: CEP.jacarandas, lat: -22.99253, lng: -43.34753, pontoConferido: true, confianca: "a_confirmar",
    nota: "Só uma fonte (MySide), que também diz que está em obras, com entrega prevista para jul/2027.",
    fontes: [{ nome: "MySide", url: "https://myside.com.br/apartamento-venda-peninsula-insigna-rio-de-janeiro-rj" }],
  },
  singular: {
    logradouro: ACACIAS, numero: "540", cep: CEP.acacias, lat: -22.98965, lng: -43.3536, pontoConferido: true, confianca: "a_confirmar",
    nota: "A Lopes dá Acácias, 540, que é o mesmo número do Atmosfera. Conferir o número com a Tegra.",
    fontes: [{ nome: "Lopes", url: "https://www.lopes.com.br/lancamento/REM24674/peninsula-collection-singular-rio-de-janeiro-barra-da-tijuca" }],
  },
  mondrian: {
    logradouro: JACAR, numero: "1100", cep: CEP.jacarandas, lat: -22.99251, lng: -43.34925, confianca: "confirmado",
    fontes: [qa("mondrian-barra-da-tijuca-rio-de-janeiro-d37s512wvp"), lopes("REC247987/condominio-residencial-mondrian-rua-jacarandas-da-peninsula-1100")],
  },
  aquarela: {
    logradouro: JACAR, numero: "880", cep: CEP.jacarandas, lat: -22.9921, lng: -43.3471, confianca: "confirmado",
    fontes: [qa("aquarela-peninsula-barra-da-tijuca-rio-de-janeiro-jpqms26ged"), lopes("REC251469/condominio-aquarela-peninsula-rua-jacarandas-da-peninsula-880")],
  },
  atmosfera: {
    logradouro: ACACIAS, numero: "540", cep: CEP.acacias, lat: -22.98995, lng: -43.35264, pontoConferido: true, confianca: "confirmado",
    fontes: [qa("atmosfera-barra-da-tijuca-rio-de-janeiro-jpqmswg50d"), lopes("REC218426/condominio-atmosfera-avenida-das-acacias-da-peninsula-540")],
  },
  bernini: {
    logradouro: FLAMB, numero: "2412", cep: CEP.flamboyants, lat: -22.99307, lng: -43.35125, confianca: "a_confirmar",
    nota: "Duas numerações: 1250 (Lopes, primeira versão do guia) e 2412 (QuintoAndar e outra página da Lopes). O ponto é o do 2412.",
    fontes: [qa("bernini-barra-da-tijuca-rio-de-janeiro-xplgs26vyk"), lopes("REC240897/condominio-bernini-peninsula-avenida-flamboyants-da-peninsula-2412"), lopes("REC215017/condominio-bernini-avenida-flamboyants-da-peninsula-1250")],
  },
  fontvieille: {
    logradouro: ACACIAS, numero: "607", cep: CEP.acacias, lat: -22.98928, lng: -43.35288, pontoConferido: true, confianca: "confirmado",
    fontes: [qa("fontvieille-peninsula-barra-da-tijuca-rio-de-janeiro-1d47sjo17d"), lopes("REC209019/condominio-edificio-font-vieille-avenida-das-acacias-da-peninsula-607")],
  },
  "residencial-monet": {
    logradouro: FLAMB, numero: "1180", cep: CEP.flamboyants, lat: -22.9923, lng: -43.3512, confianca: "a_confirmar",
    nota: "Lopes dá 1180; Podium dá 1020 (mesmo número do Paradiso). Ponto colocado à mão (aproximado) a partir da indicação de um morador: fica entre o Bernini e o Smart.",
    fontes: [lopes("REC250287/condominio-peninsula-monet-avenida-flamboyants-da-peninsula-1180"), podium("monet")],
  },
};

export function enderecoCompleto(l: Localizacao): string {
  return `${l.logradouro}, ${l.numero ?? "s/nº"} · Barra da Tijuca, Rio de Janeiro/RJ · CEP ${l.cep}`;
}
