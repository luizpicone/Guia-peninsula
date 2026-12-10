"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { condominios, formatFaixa, type Condominio } from "@/data/condominios";
import { colunas, type Coluna, type TipoUnidade } from "@/data/colunas";
import { localizacoes } from "@/data/localizacao";
import { distancias, minutosAPe, type Destino } from "@/data/distancias";
import { DIRECOES, NOME_DIRECAO, type Direcao } from "@/data/orientacoes";
import { tipoDeSol, type TipoSol } from "@/lib/sol";
import Mapa from "./Mapa";

// ---------- Perguntas ----------

type Respostas = {
  quartos: number; // 0 = tanto faz
  unidade: TipoUnidade | "tanto_faz";
  area: [number, number] | null;
  sol: "manha" | "sem_tarde" | "tanto_faz";
  perto: Destino | "tanto_faz";
  minutos: number;
  preco: [number, number] | null; // em R$
  pesos: Record<Criterio, number>; // 1 = pouco, 2 = importante, 4 = muito importante
};

type Criterio = "area" | "sol" | "local" | "preco";

const INICIAL: Respostas = { quartos: 0, unidade: "tanto_faz", area: null, sol: "tanto_faz", perto: "tanto_faz", minutos: 10, preco: null, pesos: { area: 2, sol: 2, local: 2, preco: 2 } };

const NIVEIS: [number, string][] = [
  [1, "Pouco"],
  [2, "Importante"],
  [4, "Muito importante"],
];

const MI = 1_000_000;

type Opcao<T> = { valor: T; rotulo: string; detalhe?: string };

const OPCOES_QUARTOS: Opcao<number>[] = [
  { valor: 2, rotulo: "2 quartos ou mais" },
  { valor: 3, rotulo: "3 quartos ou mais" },
  { valor: 4, rotulo: "4 quartos ou mais" },
  { valor: 0, rotulo: "Tanto faz" },
];

const OPCOES_UNIDADE: Opcao<Respostas["unidade"]>[] = [
  { valor: "tipo", rotulo: "Apartamento tipo" },
  { valor: "cobertura", rotulo: "Cobertura" },
  { valor: "tanto_faz", rotulo: "Tanto faz" },
];

const OPCOES_AREA: Opcao<[number, number] | null>[] = [
  { valor: [0, 90], rotulo: "Até 90 m²" },
  { valor: [90, 130], rotulo: "90 a 130 m²" },
  { valor: [130, 180], rotulo: "130 a 180 m²" },
  { valor: [180, 250], rotulo: "180 a 250 m²" },
  { valor: [250, 10000], rotulo: "Mais de 250 m²" },
  { valor: null, rotulo: "Tanto faz" },
];

const OPCOES_SOL: Opcao<Respostas["sol"]>[] = [
  { valor: "manha", rotulo: "Quero sol da manhã", detalhe: "Janelas para leste, nordeste ou sudeste" },
  { valor: "sem_tarde", rotulo: "Só não quero sol da tarde", detalhe: "Evita oeste e noroeste, que esquentam à tarde" },
  { valor: "tanto_faz", rotulo: "Tanto faz" },
];

const OPCOES_PERTO: Opcao<Respostas["perto"]>[] = [
  { valor: "mall", rotulo: "Perto do mall" },
  { valor: "portaria", rotulo: "Perto da portaria (em frente ao Fit)" },
  { valor: "tanto_faz", rotulo: "Tanto faz" },
];

const OPCOES_MINUTOS: Opcao<number>[] = [
  { valor: 5, rotulo: "Até 5 minutos a pé" },
  { valor: 10, rotulo: "Até 10 minutos a pé" },
  { valor: 15, rotulo: "Até 15 minutos a pé" },
];

const OPCOES_PRECO: Opcao<[number, number] | null>[] = [
  { valor: [0, 1 * MI], rotulo: "Até R$ 1 milhão" },
  { valor: [1 * MI, 1.5 * MI], rotulo: "R$ 1 a 1,5 milhão" },
  { valor: [1.5 * MI, 2 * MI], rotulo: "R$ 1,5 a 2 milhões" },
  { valor: [2 * MI, 3 * MI], rotulo: "R$ 2 a 3 milhões" },
  { valor: [3 * MI, 4.5 * MI], rotulo: "R$ 3 a 4,5 milhões" },
  { valor: [4.5 * MI, 100 * MI], rotulo: "Mais de R$ 4,5 milhões" },
  { valor: null, rotulo: "Tanto faz" },
];

// ---------- Notas ----------

const SOL: Record<Direcao, TipoSol> = Object.fromEntries(DIRECOES.map((d) => [d, tipoDeSol(d)])) as Record<Direcao, TipoSol>;
const SOL_CURTO: Record<TipoSol, string> = { manha: "sol da manhã", tarde: "sol da tarde", dia_todo: "sol o dia todo", pouco: "pouco sol" };

// R$/m² do condomínio (valor do meio das colunas com vendas), separado para tipo e cobertura,
// para colunas sem venda recente.
const RSM2_CONDO: Record<string, number> = {};
for (const cond of condominios) {
  for (const u of ["tipo", "cobertura"] as const) {
    const v = colunas.filter((c) => c.slug === cond.slug && c.unidade === u && c.rsm2).map((c) => c.rsm2!).sort((a, b) => a - b);
    if (v.length) RSM2_CONDO[`${cond.slug}|${u}`] = v[Math.floor(v.length / 2)];
  }
}

function minutosAte(slug: string, d: Destino) {
  return distancias[slug] ? minutosAPe(distancias[slug][d]) : null;
}

export function precoEstimado(c: Coluna): number | null {
  const rsm2 = c.rsm2 ?? RSM2_CONDO[`${c.slug}|${c.unidade}`];
  return c.m2 && rsm2 ? Math.round((c.m2 * rsm2) / 10_000) * 10_000 : null;
}

/** Nota de 0 a 1 por critério; null = critério não pedido; "?" = falta o dado (vale 0,5). */
type Nota = number | null | "?";

function notaFaixa(v: number | null, faixa: [number, number] | null, folga: number): Nota {
  if (!faixa) return null;
  if (v == null) return "?";
  const [a, b] = faixa;
  if (v >= a && v <= b) return 1;
  const fora = v < a ? a - v : v - b;
  return Math.max(0, 1 - fora / folga);
}

function notas(c: Coluna, r: Respostas) {
  const preco = precoEstimado(c);
  let sol: Nota = null;
  if (r.sol !== "tanto_faz") {
    if (!c.direcao) sol = "?";
    else {
      const t = SOL[c.direcao];
      sol = r.sol === "manha" ? { manha: 1, dia_todo: 0.6, pouco: 0.3, tarde: 0 }[t] : { manha: 1, pouco: 1, dia_todo: 0.5, tarde: 0 }[t];
    }
  }
  let local: Nota = null;
  if (r.perto !== "tanto_faz") {
    const m = minutosAte(c.slug, r.perto);
    local = m == null ? "?" : m <= r.minutos ? 1 : Math.max(0, 1 - (m - r.minutos) / 8);
  }
  return {
    area: notaFaixa(c.m2, r.area, 30),
    sol,
    local,
    preco: notaFaixa(preco, r.preco, r.preco ? Math.max(300_000, r.preco[1] * 0.25) : 1),
  };
}

const ROTULO_PRIORIDADE: Partial<Record<Criterio, string>> = {
  area: "Tamanho (m²)",
  sol: "Sol",
  local: "Localização",
  preco: "Caber no orçamento",
};

const CRITERIOS = [
  ["area", "m²"],
  ["sol", "Sol"],
  ["local", "Localização"],
  ["preco", "Preço"],
] as const;

/** Média das notas, pesada pela importância que a pessoa deu a cada critério. */
function total(n: ReturnType<typeof notas>, pesos: Respostas["pesos"]): number {
  let soma = 0;
  let pesoTotal = 0;
  for (const [k, v] of Object.entries(n) as [Criterio, Nota][]) {
    if (v === null) continue;
    soma += (v === "?" ? 0.5 : v) * pesos[k];
    pesoTotal += pesos[k];
  }
  return pesoTotal ? soma / pesoTotal : 1;
}

type ColunaNota = { c: Coluna; n: ReturnType<typeof notas>; nota: number; preco: number | null };
type Ranking = { cond: Condominio; melhores: ColunaNota[]; nota: number; boas: number };

function ranquear(r: Respostas, incluirObras: boolean): Ranking[] {
  const lista: Ranking[] = [];
  for (const cond of condominios) {
    if (!incluirObras && cond.status === "em_obras") continue;
    const cols = colunas
      .filter((c) => c.slug === cond.slug)
      // Quartos é eliminatório: coluna com menos quartos que o pedido sai.
      .filter((c) => r.quartos === 0 || (c.quartos ?? 0) >= r.quartos)
      // Tipo ou cobertura também é eliminatório.
      .filter((c) => r.unidade === "tanto_faz" || c.unidade === r.unidade)
      .map((c) => {
        const n = notas(c, r);
        return { c, n, nota: total(n, r.pesos), preco: precoEstimado(c) };
      })
      .sort((a, b) => b.nota - a.nota || (a.preco ?? 1e12) - (b.preco ?? 1e12));
    if (!cols.length) continue;
    const nota = cols[0].nota;
    lista.push({ cond, melhores: cols, nota, boas: cols.filter((x) => x.nota >= nota - 0.001).length });
  }
  return lista.sort((a, b) => b.nota - a.nota || b.boas - a.boas);
}

// ---------- Tela ----------

function formatPreco(v: number) {
  return v >= MI ? `R$ ${(v / MI).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} mi` : `R$ ${Math.round(v / 1000)} mil`;
}

function Selo({ n }: { n: Nota }) {
  if (n === null) return null;
  if (n === "?") return <span className="rounded bg-zinc-100 px-1.5 text-zinc-500">?</span>;
  if (n >= 0.99) return <span className="rounded bg-emerald-100 px-1.5 text-emerald-800">✓</span>;
  if (n >= 0.5) return <span className="rounded bg-amber-100 px-1.5 text-amber-800">quase</span>;
  return <span className="rounded bg-rose-100 px-1.5 text-rose-800">✗</span>;
}

export default function Busca() {
  const [passo, setPasso] = useState(0);
  const [r, setR] = useState<Respostas>(INICIAL);
  const [incluirObras, setIncluirObras] = useState(true);
  const [aberto, setAberto] = useState<string | null>(null);

  const perguntas = [
    { titulo: "Quantos quartos você precisa?", opcoes: OPCOES_QUARTOS, valor: r.quartos, set: (v: number) => setR({ ...r, quartos: v }) },
    { titulo: "Apartamento tipo ou cobertura?", sub: "Cobertura = último andar, com área bem maior que a dos outros andares.", opcoes: OPCOES_UNIDADE, valor: r.unidade, set: (v: Respostas["unidade"]) => setR({ ...r, unidade: v }) },
    { titulo: "Qual o tamanho do apartamento?", sub: "Área privativa do apartamento.", opcoes: OPCOES_AREA, valor: r.area, set: (v: [number, number] | null) => setR({ ...r, area: v }) },
    { titulo: "E o sol?", sub: "Pela direção das janelas de cada coluna.", opcoes: OPCOES_SOL, valor: r.sol, set: (v: Respostas["sol"]) => setR({ ...r, sol: v }) },
    { titulo: "O que precisa ficar perto, a pé?", opcoes: OPCOES_PERTO, valor: r.perto, set: (v: Respostas["perto"]) => setR({ ...r, perto: v }) },
    ...(r.perto !== "tanto_faz"
      ? [{ titulo: `Quanto tempo de caminhada até ${r.perto === "mall" ? "o mall" : "a portaria"}?`, opcoes: OPCOES_MINUTOS, valor: r.minutos, set: (v: number) => setR({ ...r, minutos: v }) }]
      : []),
    { titulo: "Qual a sua faixa de preço para comprar?", sub: "Usamos o valor das vendas registradas na Prefeitura (ITBI) para estimar o preço de cada coluna.", opcoes: OPCOES_PRECO, valor: r.preco, set: (v: [number, number] | null) => setR({ ...r, preco: v }) },
  ] as const;

  const ranking = useMemo(() => ranquear(r, incluirObras), [r, incluirObras]);
  const respondidos = CRITERIOS.filter(([k]) =>
    k === "area" ? r.area : k === "sol" ? r.sol !== "tanto_faz" : k === "local" ? r.perto !== "tanto_faz" : r.preco,
  );
  // Só pergunta prioridades se a pessoa escolheu pelo menos 2 critérios.
  const temPrioridades = respondidos.length >= 2;
  const totalPassos = perguntas.length + (temPrioridades ? 1 : 0);
  const terminou = passo >= totalPassos;

  const barra = (
    <div className="mb-4 flex items-center justify-between text-xs text-zinc-500">
      <span>Pergunta {passo + 1} de {totalPassos}</span>
      <div className="flex gap-1">
        {Array.from({ length: totalPassos }, (_, i) => (
          <span key={i} className={`h-1.5 w-6 rounded ${i <= passo ? "bg-teal-700" : "bg-zinc-200"}`} />
        ))}
      </div>
    </div>
  );

  if (!terminou && passo === perguntas.length) {
    return (
      <div className="mx-auto max-w-xl rounded-lg border bg-white p-6 shadow-sm">
        {barra}
        <h2 className="text-2xl font-semibold">O que pesa mais para você?</h2>
        <p className="mt-1 text-sm text-zinc-600">O ranking dá mais peso ao que for muito importante.</p>
        <div className="mt-5 space-y-4">
          {respondidos.map(([k, rot]) => (
            <div key={k}>
              <div className="mb-1 font-medium">{ROTULO_PRIORIDADE[k] ?? rot}</div>
              <div className="flex gap-1">
                {NIVEIS.map(([v, nome]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setR({ ...r, pesos: { ...r.pesos, [k]: v } })}
                    className={`flex-1 rounded border px-2 py-2 text-sm ${r.pesos[k] === v ? "border-teal-700 bg-teal-700 text-white" : "hover:bg-zinc-50"}`}
                  >
                    {nome}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {["Vista", "Estrutura do condomínio (lazer, áreas comuns)"].map((rot) => (
            <div key={rot} className="opacity-50">
              <div className="mb-1 font-medium">{rot} <span className="text-xs font-normal">(em breve)</span></div>
              <div className="flex gap-1">
                {NIVEIS.map(([v, nome]) => (
                  <span key={v} className="flex-1 rounded border px-2 py-2 text-center text-sm">{nome}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-between">
          <button type="button" onClick={() => setPasso(passo - 1)} className="text-sm text-teal-700 hover:underline">← Voltar</button>
          <button type="button" onClick={() => setPasso(passo + 1)} className="rounded bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800">
            Ver o ranking
          </button>
        </div>
      </div>
    );
  }

  if (!terminou) {
    const p = perguntas[passo] as {
      titulo: string;
      sub?: string;
      opcoes: Opcao<unknown>[];
      valor: unknown;
      set: (v: unknown) => void;
    };
    return (
      <div className="mx-auto max-w-xl rounded-lg border bg-white p-6 shadow-sm">
        {barra}
        <h2 className="text-2xl font-semibold">{p.titulo}</h2>
        {p.sub && <p className="mt-1 text-sm text-zinc-600">{p.sub}</p>}
        <div className="mt-5 grid gap-2">
          {p.opcoes.map((o) => (
            <button
              key={o.rotulo}
              type="button"
              onClick={() => {
                p.set(o.valor);
                setPasso(passo + 1);
              }}
              className={`rounded-lg border px-4 py-3 text-left hover:border-teal-700 hover:bg-teal-50 ${JSON.stringify(o.valor) === JSON.stringify(p.valor) ? "border-teal-700" : ""}`}
            >
              <span className="font-medium">{o.rotulo}</span>
              {o.detalhe && <span className="block text-sm text-zinc-500">{o.detalhe}</span>}
            </button>
          ))}
        </div>
        {passo > 0 && (
          <button type="button" onClick={() => setPasso(passo - 1)} className="mt-4 text-sm text-teal-700 hover:underline">
            ← Voltar
          </button>
        )}
      </div>
    );
  }

  const resumo = [
    r.quartos ? `${r.quartos}+ quartos` : null,
    r.unidade === "tipo" ? "apartamento tipo" : r.unidade === "cobertura" ? "cobertura" : null,
    r.area ? OPCOES_AREA.find((o) => JSON.stringify(o.valor) === JSON.stringify(r.area))?.rotulo : null,
    r.sol !== "tanto_faz" ? OPCOES_SOL.find((o) => o.valor === r.sol)?.rotulo.toLowerCase() : null,
    r.perto !== "tanto_faz" ? `até ${r.minutos} min do ${r.perto === "mall" ? "mall" : "portaria"}` : null,
    r.preco ? OPCOES_PRECO.find((o) => JSON.stringify(o.valor) === JSON.stringify(r.preco))?.rotulo : null,
  ].filter(Boolean);
  const muito = temPrioridades ? respondidos.filter(([k]) => r.pesos[k] === 4).map(([k]) => (ROTULO_PRIORIDADE[k] ?? k).toLowerCase()) : [];

  const top = ranking.slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-zinc-50 p-4 text-sm">
        <div>
          <span className="font-semibold">Você pediu:</span> {resumo.length ? resumo.join(" · ") : "nenhuma preferência"}
          {muito.length > 0 && <span className="text-zinc-600"> · mais importante: {muito.join(", ")}</span>}
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={incluirObras} onChange={(e) => setIncluirObras(e.target.checked)} />
            Incluir em obras
          </label>
          <button type="button" onClick={() => setPasso(0)} className="rounded border bg-white px-3 py-1.5 hover:bg-zinc-100">
            Mudar respostas
          </button>
        </div>
      </div>

      <h2 className="text-xl font-semibold">
        Os condomínios que mais combinam com você <span className="text-sm font-normal text-zinc-500">({ranking.length} com alguma opção)</span>
      </h2>

      <Mapa condominios={top.map((x) => x.cond)} />

      <ol className="space-y-3">
        {ranking.map(({ cond, melhores, nota, boas }, i) => {
          const loc = localizacoes[cond.slug];
          const mall = minutosAte(cond.slug, "mall");
          const port = minutosAte(cond.slug, "portaria");
          const m = melhores[0];
          const mostrar = aberto === cond.slug ? melhores : melhores.slice(0, 3);
          return (
            <li key={cond.slug} className="rounded-lg border">
              <div className="flex flex-wrap items-start gap-4 p-4">
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full bg-teal-700 text-white">
                  <span className="text-lg font-bold leading-none">{i + 1}º</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <Link href={`/condominio/${cond.slug}`} className="text-lg font-semibold hover:underline">{cond.nome}</Link>
                    <span className="text-sm text-zinc-600">combina {Math.round(nota * 100)}%</span>
                    {cond.status === "em_obras" && <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">Em obras</span>}
                    {m.c.unidade === "cobertura" && (
                      <span className="rounded bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-800">Melhor opção é cobertura</span>
                    )}
                  </div>
                  <div className="text-sm text-zinc-600">
                    {loc ? `${loc.logradouro.replace(" da Península", "")}, ${loc.numero ?? "s/nº"}` : cond.rua ?? "Rua a confirmar"}
                    {mall != null && ` · a pé: mall ${mall} min, portaria ${port} min`}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {CRITERIOS.filter(([k]) => m.n[k] !== null).map(([k, rot]) => (
                      <span key={k} className="flex items-center gap-1">
                        {rot} <Selo n={m.n[k]} />
                      </span>
                    ))}
                    <span className="text-zinc-500">
                      · {boas} {boas > 1 ? "opções" : "opção"} com essa nota
                    </span>
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto border-t">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50 text-xs text-zinc-500">
                    <tr>
                      <th className="px-4 py-2 font-medium">Bloco</th>
                      <th className="px-2 py-2 font-medium">Final</th>
                      <th className="px-2 py-2 font-medium">Tipo</th>
                      <th className="px-2 py-2 font-medium">m²</th>
                      <th className="px-2 py-2 font-medium">Quartos*</th>
                      <th className="px-2 py-2 font-medium">Janelas</th>
                      <th className="px-2 py-2 font-medium">Preço estimado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {mostrar.map(({ c, preco }) => (
                      <tr key={`${c.bloco}-${c.coluna}-${c.unidade}`} className={c.unidade === "cobertura" ? "bg-violet-50/60" : undefined} title={c.ultimas ? `Últimas vendas: ${c.ultimas}` : undefined}>
                        <td className="px-4 py-2">{c.bloco}</td>
                        <td className="px-2 py-2">{String(c.coluna).padStart(2, "0")}</td>
                        <td className="px-2 py-2">
                          {c.unidade === "cobertura" ? <span className="font-medium text-violet-800">Cobertura</span> : "Tipo"}
                        </td>
                        <td className="px-2 py-2">{c.m2 ?? <span className="text-zinc-400">?</span>}</td>
                        <td className="px-2 py-2">{c.quartos ?? <span className="text-zinc-400">?</span>}</td>
                        <td className="px-2 py-2">
                          {c.direcao ? `${NOME_DIRECAO[c.direcao]}, ${SOL_CURTO[SOL[c.direcao]]}` : <span className="text-zinc-400">a conferir</span>}
                        </td>
                        <td className="px-2 py-2">
                          {preco ? (
                            <>
                              {formatPreco(preco)}
                              {!c.rsm2 && <span className="text-xs text-zinc-500"> (pela média do condomínio)</span>}
                              {c.rsm2 && c.desde != null && c.desde < 2023 && <span className="text-xs text-zinc-500"> (vendas desde {c.desde})</span>}
                            </>
                          ) : (
                            <span className="text-zinc-400">sem vendas</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {melhores.length > 3 && (
                  <button type="button" onClick={() => setAberto(aberto === cond.slug ? null : cond.slug)} className="px-4 py-2 text-sm text-teal-700 hover:underline">
                    {aberto === cond.slug ? "Mostrar menos" : `Ver todas as ${melhores.length} opções`}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {incluirObras && (
        <p className="text-sm text-zinc-500">
          Lançamentos sem dados por coluna ainda não entram no ranking:{" "}
          {condominios
            .filter((c) => !colunas.some((x) => x.slug === c.slug))
            .map((c) => `${c.nome} (${formatFaixa(c.areaMin, c.areaMax, " m²")})`)
            .join(", ")}
          .
        </p>
      )}

      <p className="text-xs text-zinc-500">
        Como a nota é calculada: cada coluna recebe uma nota de 0 a 100% em cada pergunta respondida (m², sol, localização e preço), a nota final
        é a média pesada pelas prioridades (muito importante vale 4, importante 2, pouco 1) e a nota do condomínio é a da sua melhor coluna. Quartos e tipo/cobertura são eliminatórios. Quando falta um dado, ele vale meio ponto. * Quartos estimados pela metragem
        (até 84 m²: 2; até 135 m²: 3; acima: 4). Preço estimado = m² × valor do meio do R$/m² das vendas da coluna desde 2023 no ITBI da Prefeitura,
        sem vendas fora do mercado. Tipo e cobertura têm preços separados: cobertura é a venda no último andar com área pelo
        menos 30% maior que a do tipo, e os quartos dela são estimados pela metragem do tipo da mesma coluna. Direção das janelas lida do masterplan de 2014, ainda a conferir.
      </p>
    </div>
  );
}
