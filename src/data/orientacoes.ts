// Para onde as janelas de cada coluna estão viradas (a "face" do apartamento).
// Fonte: ainda nenhuma. O masterplan de 2014 não tem resolução para ler isso com
// segurança, então tudo começa "a confirmar". O Luiz preenche na página
// /ajustar-sol e cola o resultado na conversa.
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

export const orientacoes: Record<string, Record<string, (Direcao | null)[]>> = {};

export const FONTE_ORIENTACAO = "Direções das colunas informadas por morador (Luiz)";
