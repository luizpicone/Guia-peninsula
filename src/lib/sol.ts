// Posição do sol na Península (Barra da Tijuca, Rio), calculada com a biblioteca
// gratuita SunCalc. Não usa internet: é só conta de astronomia.
import * as SunCalc from "suncalc";
import { AZIMUTE, DIRECOES, type Direcao } from "@/data/orientacoes";

export const PENINSULA = { lat: -22.9898, lng: -43.3525 };

/** O Rio não tem mais horário de verão: é sempre 3 horas a menos que o horário universal. */
const FUSO_RIO = -3;

export const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** Dia 21 do mês (0 = janeiro), na hora local do Rio (pode ter fração: 9.5 = 9h30). */
export function dataNoRio(mes: number, hora: number, ano = 2026): Date {
  return new Date(Date.UTC(ano, mes, 21, 0, 0) + (hora - FUSO_RIO) * 3600_000);
}

export function horaDoRio(d: Date): number {
  return ((d.getTime() / 3600_000 + FUSO_RIO) % 24 + 24) % 24;
}

export function formatHora(h: number): string {
  const min = Math.round(h * 60);
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;
}

export type PosicaoSol = { azimute: number; altura: number };

/** azimute em graus a partir do norte (sentido do relógio); altura em graus acima do horizonte. */
export function posicaoSol(d: Date): PosicaoSol {
  const p = SunCalc.getPosition(d, PENINSULA.lat, PENINSULA.lng);
  // SunCalc 2 já devolve graus, com o azimute contado a partir do norte.
  return { azimute: ((p.azimuth % 360) + 360) % 360, altura: p.altitude };
}

function diferenca(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/**
 * Quanto sol direto bate numa fachada virada para `face`: 0 = nenhum, 1 = de frente.
 * Não considera sombra de prédios vizinhos.
 */
export function intensidadeSol(face: Direcao, p: PosicaoSol): number {
  if (p.altura <= 0) return 0;
  const ang = diferenca(p.azimute, AZIMUTE[face]);
  if (ang >= 90) return 0;
  const rad = Math.PI / 180;
  return Math.cos(ang * rad) * Math.cos(p.altura * rad);
}

/** Considera que a fachada "tem sol" quando o sol bate com algum ângulo (não só raspando). */
export function temSol(face: Direcao, p: PosicaoSol): boolean {
  return intensidadeSol(face, p) > 0.1;
}

export function nomeRumo(azimute: number): Direcao {
  return DIRECOES[Math.round(azimute / 45) % 8];
}

export function nascerPorDoSol(mes: number) {
  const t = SunCalc.getTimes(dataNoRio(mes, 12), PENINSULA.lat, PENINSULA.lng);
  // Na latitude do Rio o sol sempre nasce e se põe, então as datas nunca vêm vazias.
  return { nascer: horaDoRio(t.sunrise!), por: horaDoRio(t.sunset!), meioDia: horaDoRio(t.solarNoon) };
}

/** Horas de sol direto numa fachada, no dia 21 do mês, separadas em manhã e tarde (antes/depois do meio-dia solar). */
export function horasDeSol(face: Direcao, mes: number) {
  const { meioDia } = nascerPorDoSol(mes);
  const passo = 5 / 60;
  let manha = 0;
  let tarde = 0;
  for (let h = 4; h < 21; h += passo) {
    if (temSol(face, posicaoSol(dataNoRio(mes, h)))) {
      if (h < meioDia) manha += passo;
      else tarde += passo;
    }
  }
  return { manha, tarde };
}

export type TipoSol = "frontal_manha" | "frontal_tarde" | "passante_norte" | "passante_sul";

// Frontal: a varanda está virada para onde o sol nasce (leste) ou se põe (oeste),
// e o sol bate de frente em metade do dia. Passante: a varanda está virada para
// norte ou sul, e o sol passa de lado ao longo do dia.
export const TIPO_SOL_LABEL: Record<TipoSol, string> = {
  frontal_manha: "Sol frontal da manhã",
  frontal_tarde: "Sol frontal da tarde",
  passante_norte: "Sol passante (norte): o dia todo no inverno, pouco no verão",
  passante_sul: "Sol passante (sul): só no verão, cedo e no fim da tarde",
};

export const TIPO_SOL_CURTO: Record<TipoSol, string> = {
  frontal_manha: "sol frontal da manhã",
  frontal_tarde: "sol frontal da tarde",
  passante_norte: "sol passante (norte)",
  passante_sul: "sol passante (sul)",
};

const TIPO_POR_DIRECAO: Record<Direcao, TipoSol> = {
  N: "passante_norte",
  S: "passante_sul",
  L: "frontal_manha",
  NE: "frontal_manha",
  SE: "frontal_manha",
  O: "frontal_tarde",
  NO: "frontal_tarde",
  SO: "frontal_tarde",
};

/** Tipo de sol de uma varanda, pela direção para onde ela está virada. */
export function tipoDeSol(face: Direcao): TipoSol {
  return TIPO_POR_DIRECAO[face];
}
