// Junta, para cada coluna (condomínio > bloco > coluna), o que sabemos de cada fonte:
// - blocos e número de colunas: masterplan de 2014 (masterplan.ts)
// - metragem, vendas e R$/m²: planilha do ITBI da Prefeitura (colunas-itbi.ts)
// - direção das janelas: leitura do masterplan (orientacoes.ts), a conferir
// - quartos: ESTIMADOS pela metragem (não temos a planta de cada coluna ainda)
import { condominios } from "./condominios";
import { masterplan } from "./masterplan";
import { orientacoes, type Direcao } from "./orientacoes";
import { colunasItbi, type ColunaItbi } from "./colunas-itbi";

export type TipoUnidade = "tipo" | "cobertura";

/** Uma opção de apartamento: o tipo de uma coluna, ou a cobertura dessa coluna. */
export type Coluna = {
  slug: string;
  unidade: TipoUnidade;
  bloco: string; // nome do bloco (masterplan) ou "Bloco N" / "Prédio único"
  coluna: number; // final do apartamento: 1 = apartamentos 101, 201, 301...
  m2: number | null;
  outras: number[];
  quartos: number | null; // estimado pela metragem do apartamento tipo da coluna
  direcao: Direcao | null;
  rsm2: number | null;
  vendas: number;
  vendasRsm2: number;
  desde: number | null;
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
        const m2Tipo = it?.tipo?.m2 ?? null;
        const base = {
          slug: cond.slug,
          bloco: nome,
          coluna: i,
          outras: it?.outras ?? [],
          quartos: m2Tipo != null ? estimarQuartos(m2Tipo, cond.quartosMin, cond.quartosMax) : null,
          direcao: direcoesConfiaveis ? orientacoes[cond.slug]?.[nome]?.[i - 1] ?? null : null,
        };
        const vazio = { m2: null, rsm2: null, vendas: 0, vendasRsm2: 0, desde: null, ultimas: "" };
        // Apartamento tipo: sempre existe (mesmo sem vendas, a coluna está no masterplan).
        lista.push({ ...base, unidade: "tipo", ...vazio, ...(it?.tipo ?? {}) });
        // Cobertura: só quando o ITBI mostra uma venda de cobertura nessa coluna.
        if (it?.cobertura) lista.push({ ...base, unidade: "cobertura", ...it.cobertura });
      }
    }
  }
  return lista;
}

export const colunas: Coluna[] = montar();

export const FONTE_COLUNAS =
  "Metragem e vendas por coluna: ITBI da Prefeitura do Rio (2019 a 2026). Cobertura = venda no último andar com área 30% maior. Quartos estimados pela metragem. Direção das janelas lida do masterplan de 2014, a conferir.";
