// Junta, para cada coluna (condomínio > bloco > coluna), o que sabemos de cada fonte:
// - blocos e número de colunas: masterplan de 2014 (masterplan.ts)
// - metragem, vendas e R$/m²: planilha do ITBI da Prefeitura (colunas-itbi.ts)
// - direção das janelas: leitura do masterplan (orientacoes.ts), a conferir
// - quartos: ESTIMADOS pela metragem (não temos a planta de cada coluna ainda)
import { condominios } from "./condominios";
import { masterplan } from "./masterplan";
import { orientacoes, type Direcao } from "./orientacoes";
import { colunasItbi, type ColunaItbi } from "./colunas-itbi";

export type Coluna = {
  slug: string;
  bloco: string; // nome do bloco (masterplan) ou "Bloco N" / "Prédio único"
  coluna: number; // final do apartamento: 1 = apartamentos 101, 201, 301...
  m2: number | null;
  outras: number[];
  quartos: number | null; // estimado pela metragem
  direcao: Direcao | null;
  rsm2: number | null;
  vendas: number;
  vendasRsm2: number;
  ultimas: string;
};

/** Quartos estimados pela metragem, dentro da faixa que as fontes dão para o condomínio. */
export function estimarQuartos(m2: number, min: number | null, max: number | null): number {
  let q = m2 < 85 ? 2 : m2 < 136 ? 3 : 4;
  if (min != null) q = Math.max(q, min);
  if (max != null) q = Math.min(q, max);
  return q;
}

function nomeBloco(slug: string, numero: number | null): string {
  const blocos = masterplan[slug]?.blocos ?? [];
  if (numero == null) return blocos.length === 1 ? blocos[0].nome : "Prédio único";
  // A Prefeitura numera os blocos 1, 2, 3... na mesma ordem do masterplan.
  // Be Península: o masterplan só nomeia "Bloco 4, 5 e 6", então usamos o número direto.
  const nomeDireto = `Bloco ${numero}`;
  if (blocos.some((b) => b.nome === nomeDireto)) return nomeDireto;
  if (slug === "be-peninsula") return nomeDireto;
  return blocos[numero - 1]?.nome ?? nomeDireto;
}

function montar(): Coluna[] {
  const lista: Coluna[] = [];
  const porChave = new Map<string, ColunaItbi>();
  for (const c of colunasItbi) porChave.set(`${c.slug}|${nomeBloco(c.slug, c.bloco)}|${c.coluna}`, c);

  for (const cond of condominios) {
    // Blocos e colunas: o que o masterplan desenha, mais o que aparece nas vendas.
    const blocos = new Map<string, number>();
    for (const b of masterplan[cond.slug]?.blocos ?? []) if (b.colunas) blocos.set(b.nome, b.colunas);
    const colsItbi = new Map<string, number>();
    for (const c of colunasItbi.filter((x) => x.slug === cond.slug)) {
      const nome = nomeBloco(cond.slug, c.bloco);
      colsItbi.set(nome, Math.max(colsItbi.get(nome) ?? 0, c.coluna));
    }
    for (const [nome, n] of colsItbi) blocos.set(nome, Math.max(blocos.get(nome) ?? 0, n));

    for (const [nome, n] of blocos) {
      const doMasterplan = masterplan[cond.slug]?.blocos.find((b) => b.nome === nome)?.colunas ?? 0;
      // Se as vendas mostram mais colunas do que o masterplan desenha, a leitura da direção não serve.
      const direcoesConfiaveis = (colsItbi.get(nome) ?? 0) <= doMasterplan;
      for (let i = 1; i <= n; i++) {
        const it = porChave.get(`${cond.slug}|${nome}|${i}`);
        const m2 = it?.m2 ?? null;
        lista.push({
          slug: cond.slug,
          bloco: nome,
          coluna: i,
          m2,
          outras: it?.outras ?? [],
          quartos: m2 != null ? estimarQuartos(m2, cond.quartosMin, cond.quartosMax) : null,
          direcao: direcoesConfiaveis ? orientacoes[cond.slug]?.[nome]?.[i - 1] ?? null : null,
          rsm2: it?.rsm2 ?? null,
          vendas: it?.vendas ?? 0,
          vendasRsm2: it?.vendasRsm2 ?? 0,
          ultimas: it?.ultimas ?? "",
        });
      }
    }
  }
  return lista;
}

export const colunas: Coluna[] = montar();

export const FONTE_COLUNAS =
  "Metragem e vendas por coluna: ITBI da Prefeitura do Rio (2019 a 2026). Quartos estimados pela metragem. Direção das janelas lida do masterplan de 2014, a conferir.";
