import Link from "next/link";
import { notFound } from "next/navigation";
import { DESTINOS, distancias, FONTE_DISTANCIAS, minutosAPe, type Destino } from "@/data/distancias";
import { condominios, formatFaixa, LAZER_LABEL } from "@/data/condominios";
import { localizacoes, enderecoCompleto, CEP_FONTE } from "@/data/localizacao";
import Mapa from "../../Mapa";
import { FONTE_MASTERPLAN, masterplan } from "@/data/masterplan";
import SolNoMapa from "../../SolNoMapa";
import { FONTE_ORIENTACAO, NOME_DIRECAO, orientacoes } from "@/data/orientacoes";
import { TIPO_SOL_CURTO, tipoDeSol, type TipoSol } from "@/lib/sol";

export function generateStaticParams() {
  return condominios.map((c) => ({ slug: c.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = condominios.find((x) => x.slug === slug);
  if (!c) notFound();
  const loc = localizacoes[c.slug];
  const mp = masterplan[c.slug];
  const ori = orientacoes[c.slug];

  // Resumo do sol: quantas colunas de cada tipo, entre as que já têm direção conhecida.
  const contagem = new Map<TipoSol, number>();
  for (const cols of Object.values(ori ?? {})) {
    for (const d of cols) if (d) contagem.set(tipoDeSol(d), (contagem.get(tipoDeSol(d)) ?? 0) + 1);
  }
  const resumoSol = contagem.size
    ? [...contagem].map(([t, n]) => `${TIPO_SOL_CURTO[t][0].toUpperCase()}${TIPO_SOL_CURTO[t].slice(1)}: ${n} coluna${n > 1 ? "s" : ""}`).join(" · ") + " (leitura do masterplan, a conferir)"
    : "a confirmar";

  const linhas: [string, string][] = [
    ["Endereço", loc ? enderecoCompleto(loc) + (loc.confianca === "confirmado" ? "" : " (a confirmar)") : c.endereco ?? (c.rua ? `${c.rua} da Península` : "a confirmar")],
    ["Área privativa", formatFaixa(c.areaMin, c.areaMax, " m²")],
    ["Quartos", formatFaixa(c.quartosMin, c.quartosMax)],
    ["Porte", c.porte ?? "a confirmar"],
    ["Incorporador (masterplan)", mp?.socio ?? "a confirmar"],
    ["Situação", c.status === "em_obras" ? "Em obras / lançamento" : "Pronto"],
    ["Lazer citado", c.lazer.length ? c.lazer.map((l) => LAZER_LABEL[l]).join(", ") : "a confirmar"],
    ["Vista", c.vistaLagoa ? "Lagoa (citada na fonte)" : "a confirmar"],
    ["Sol", resumoSol],
    ["Ano de entrega", "a confirmar"],
    ["Valor do condomínio", "a confirmar"],
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/" className="text-sm text-teal-700 hover:underline">← Voltar para a lista</Link>
      <h1 className="mt-4 text-3xl font-bold">{c.nome}</h1>
      {c.destaques && <p className="mt-2 text-zinc-700">{c.destaques}</p>}

      <dl className="mt-6 divide-y rounded border">
        {linhas.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[180px_1fr] gap-4 p-3 text-sm">
            <dt className="font-medium text-zinc-600">{k}</dt>
            <dd className={v === "a confirmar" ? "text-zinc-400" : ""}>{v}</dd>
          </div>
        ))}
      </dl>

      {distancias[c.slug] && (
        <>
          <h2 className="mt-8 font-semibold">A pé</h2>
          <dl className="mt-2 divide-y rounded border">
            {(Object.keys(DESTINOS) as Destino[]).map((d) => (
              <div key={d} className="grid grid-cols-[180px_1fr] gap-4 p-3 text-sm">
                <dt className="font-medium text-zinc-600">{DESTINOS[d].rotulo}</dt>
                <dd>
                  {distancias[c.slug][d].toLocaleString("pt-BR")} m · cerca de {minutosAPe(distancias[c.slug][d])} min caminhando
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-1 text-xs text-zinc-500">
            Pelo caminho real de pedestre (ruas e calçadas do{" "}
            <a href={FONTE_DISTANCIAS.url} target="_blank" rel="noreferrer" className="underline">OpenStreetMap</a>), não em linha reta. Minutos a passo
            normal de adulto (80 m por minuto).
          </p>
        </>
      )}

      {loc?.lat != null && (
        <div className="mt-6">
          <Mapa condominios={condominios} destaque={c.slug} altura={320} zoom={17} />
          <p className="mt-1 text-xs text-zinc-500">O ponto maior é este condomínio. Clique nos outros para ver quem são.</p>
        </div>
      )}
      {loc?.nota && <p className="mt-4 rounded bg-amber-50 p-3 text-sm text-amber-900">Endereço: {loc.nota}</p>}
      {mp && mp.blocos.length > 0 && (
        <>
          <h2 className="mt-8 font-semibold">Blocos e colunas</h2>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr className="border-b text-left text-zinc-600">
                <th className="py-1">Bloco</th>
                <th className="py-1">Colunas por andar</th>
                {ori && <th className="py-1">Sol por coluna</th>}
              </tr>
            </thead>
            <tbody>
              {mp.blocos.map((b) => (
                <tr key={b.nome} className="border-b">
                  <td className="py-1">{b.nome}</td>
                  <td className="py-1">{b.colunas ?? "a confirmar"}</td>
                  {ori && (
                    <td className="py-1">
                      {(ori[b.nome] ?? []).map((d, i) =>
                        d ? (
                          <div key={i}>
                            {String(i + 1).padStart(2, "0")}: {NOME_DIRECAO[d]}, {TIPO_SOL_CURTO[tipoDeSol(d)]}
                          </div>
                        ) : null,
                      )}
                      {!ori[b.nome]?.some(Boolean) && <span className="text-zinc-400">a confirmar</span>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-1 text-xs text-zinc-500">
            Fonte: {FONTE_MASTERPLAN}. Documento de planejamento; o construído pode diferir.
            {ori && ` Direções: ${FONTE_ORIENTACAO}.`}
          </p>
          {mp.nota && <p className="mt-2 rounded bg-amber-50 p-3 text-sm text-amber-900">{mp.nota}</p>}
        </>
      )}

      {loc?.lat != null && (
        <>
          <h2 className="mt-8 font-semibold">Simular o sol</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Mexa no mês e na hora para ver de que lado do prédio o sol bate.{" "}
            <Link href="/sol" className="text-teal-700 hover:underline">Ver tabela de sol por direção</Link>
          </p>
          <div className="mt-2">
            <SolNoMapa destaque={c.slug} altura={360} zoom={17} />
          </div>
        </>
      )}

      {c.observacao && <p className="mt-4 rounded bg-amber-50 p-3 text-sm text-amber-900">{c.observacao}</p>}

      <h2 className="mt-8 font-semibold">Fontes</h2>
      <ul className="mt-2 list-disc pl-5 text-sm">
        {[...c.fontes, ...(loc ? [...loc.fontes, CEP_FONTE] : [])].filter((f, i, a) => a.findIndex((x) => x.url === f.url) === i).map((f) => (
          <li key={f.url}>
            <a href={f.url} target="_blank" rel="noreferrer" className="text-teal-700 hover:underline">{f.nome}</a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-zinc-500">Dados coletados em 9/12/2026, ainda não confirmados com as construtoras.</p>
    </main>
  );
}
