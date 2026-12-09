import Link from "next/link";
import { notFound } from "next/navigation";
import { condominios, formatFaixa, LAZER_LABEL } from "@/data/condominios";
import { FONTE_MASTERPLAN, masterplan } from "@/data/masterplan";

export function generateStaticParams() {
  return condominios.map((c) => ({ slug: c.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = condominios.find((x) => x.slug === slug);
  if (!c) notFound();
  const mp = masterplan[c.slug];

  const linhas: [string, string][] = [
    ["Endereço", c.endereco ?? (c.rua ? `${c.rua} da Península` : "a confirmar")],
    ["Área privativa", formatFaixa(c.areaMin, c.areaMax, " m²")],
    ["Quartos", formatFaixa(c.quartosMin, c.quartosMax)],
    ["Porte", c.porte ?? "a confirmar"],
    ["Incorporador (masterplan)", mp?.socio ?? "a confirmar"],
    ["Nº no masterplan", mp?.numero ?? "a confirmar"],
    ["Situação", c.status === "em_obras" ? "Em obras / lançamento" : "Pronto"],
    ["Lazer citado", c.lazer.length ? c.lazer.map((l) => LAZER_LABEL[l]).join(", ") : "a confirmar"],
    ["Vista", c.vistaLagoa ? "Lagoa (citada na fonte)" : "a confirmar"],
    ["Sol", "a confirmar"],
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

      {mp && mp.blocos.length > 0 && (
        <>
          <h2 className="mt-8 font-semibold">Blocos e colunas</h2>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr className="border-b text-left text-zinc-600">
                <th className="py-1">Bloco</th>
                <th className="py-1">Colunas por andar</th>
              </tr>
            </thead>
            <tbody>
              {mp.blocos.map((b) => (
                <tr key={b.nome} className="border-b">
                  <td className="py-1">{b.nome}</td>
                  <td className="py-1">{b.colunas ?? "a confirmar"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-1 text-xs text-zinc-500">Fonte: {FONTE_MASTERPLAN}. Documento de planejamento; o construído pode diferir.</p>
          {mp.nota && <p className="mt-2 rounded bg-amber-50 p-3 text-sm text-amber-900">{mp.nota}</p>}
        </>
      )}

      {c.observacao && <p className="mt-4 rounded bg-amber-50 p-3 text-sm text-amber-900">{c.observacao}</p>}

      <h2 className="mt-8 font-semibold">Fontes</h2>
      <ul className="mt-2 list-disc pl-5 text-sm">
        {c.fontes.map((f) => (
          <li key={f.url}>
            <a href={f.url} target="_blank" rel="noreferrer" className="text-teal-700 hover:underline">{f.nome}</a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-zinc-500">Dados coletados em 9/12/2026, ainda não confirmados com as construtoras.</p>
    </main>
  );
}
