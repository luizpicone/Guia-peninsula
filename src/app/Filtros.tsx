"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  condominios,
  formatFaixa,
  LAZER_LABEL,
  type Lazer,
  type Rua,
} from "@/data/condominios";
import { localizacoes } from "@/data/localizacao";
import { distancias, minutosAPe, type Destino } from "@/data/distancias";
import Mapa, { LegendaMapa } from "./Mapa";

const RUAS: Rua[] = ["Acácias", "Flamboyants", "Jacarandás", "Bromélias"];
const LAZERES = Object.keys(LAZER_LABEL) as Lazer[];

export default function Filtros() {
  const [areaMin, setAreaMin] = useState("");
  const [areaMax, setAreaMax] = useState("");
  const [quartos, setQuartos] = useState(0);
  const [ruas, setRuas] = useState<Rua[]>([]);
  const [lazer, setLazer] = useState<Lazer[]>([]);
  const [vistaLagoa, setVistaLagoa] = useState(false);
  const [incluirObras, setIncluirObras] = useState(true);
  const [maxMinMall, setMaxMinMall] = useState(0);
  const [maxMinPortaria, setMaxMinPortaria] = useState(0);
  const [ordem, setOrdem] = useState<"padrao" | Destino>("padrao");

  const resultado = useMemo(() => {
    const min = Number(areaMin) || 0;
    const max = Number(areaMax) || Infinity;
    const minutos = (slug: string, d: Destino) => (distancias[slug] ? minutosAPe(distancias[slug][d]) : Infinity);
    const lista = condominios.filter((c) => {
      // Faixa de área: o condomínio entra se tem alguma planta dentro da faixa pedida.
      if ((min > 0 || max < Infinity) && (c.areaMin == null || c.areaMax == null)) return false;
      if (c.areaMax != null && c.areaMax < min) return false;
      if (c.areaMin != null && c.areaMin > max) return false;
      if (quartos > 0 && (c.quartosMax == null || c.quartosMax < quartos)) return false;
      if (ruas.length > 0 && (c.rua == null || !ruas.includes(c.rua))) return false;
      if (lazer.some((l) => !c.lazer.includes(l))) return false;
      if (vistaLagoa && !c.vistaLagoa) return false;
      if (!incluirObras && c.status === "em_obras") return false;
      if (maxMinMall > 0 && minutos(c.slug, "mall") > maxMinMall) return false;
      if (maxMinPortaria > 0 && minutos(c.slug, "portaria") > maxMinPortaria) return false;
      return true;
    });
    if (ordem !== "padrao") lista.sort((a, b) => minutos(a.slug, ordem) - minutos(b.slug, ordem));
    return lista;
  }, [areaMin, areaMax, quartos, ruas, lazer, vistaLagoa, incluirObras, maxMinMall, maxMinPortaria, ordem]);

  function alterna<T>(lista: T[], item: T, set: (v: T[]) => void) {
    set(lista.includes(item) ? lista.filter((x) => x !== item) : [...lista, item]);
  }

  return (
    <div className="grid gap-8 md:grid-cols-[260px_1fr]">
      <aside className="space-y-6 text-sm">
        <fieldset>
          <legend className="font-semibold mb-2">Área privativa (m²)</legend>
          <div className="flex gap-2">
            <input aria-label="Área mínima" inputMode="numeric" placeholder="mín." value={areaMin} onChange={(e) => setAreaMin(e.target.value)} className="w-full rounded border px-2 py-1" />
            <input aria-label="Área máxima" inputMode="numeric" placeholder="máx." value={areaMax} onChange={(e) => setAreaMax(e.target.value)} className="w-full rounded border px-2 py-1" />
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold mb-2">Quartos (pelo menos)</legend>
          <div className="flex gap-1">
            {[0, 2, 3, 4, 5].map((q) => (
              <button key={q} type="button" onClick={() => setQuartos(q)} className={`rounded border px-3 py-1 ${quartos === q ? "bg-teal-700 text-white" : ""}`}>
                {q === 0 ? "Todos" : `${q}+`}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold mb-2">Rua</legend>
          {RUAS.map((r) => (
            <label key={r} className="flex items-center gap-2">
              <input type="checkbox" checked={ruas.includes(r)} onChange={() => alterna(ruas, r, setRuas)} />
              {r}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend className="font-semibold mb-2">Lazer obrigatório</legend>
          {LAZERES.map((l) => (
            <label key={l} className="flex items-center gap-2">
              <input type="checkbox" checked={lazer.includes(l)} onChange={() => alterna(lazer, l, setLazer)} />
              {LAZER_LABEL[l]}
            </label>
          ))}
          <p className="mt-1 text-xs text-zinc-500">Só conta o lazer citado nas fontes. Muitos condomínios ainda estão incompletos.</p>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="font-semibold mb-2">A pé (caminho real)</legend>
          {([
            ["Até o mall", maxMinMall, setMaxMinMall],
            ["Até a portaria do Fit", maxMinPortaria, setMaxMinPortaria],
          ] as const).map(([rotulo, valor, set]) => (
            <label key={rotulo} className="flex items-center justify-between gap-2">
              {rotulo}
              <select value={valor} onChange={(e) => set(Number(e.target.value))} className="rounded border px-2 py-1">
                <option value={0}>Qualquer</option>
                <option value={5}>até 5 min</option>
                <option value={10}>até 10 min</option>
                <option value={15}>até 15 min</option>
              </select>
            </label>
          ))}
          <label className="flex items-center justify-between gap-2">
            Ordenar por
            <select value={ordem} onChange={(e) => setOrdem(e.target.value as typeof ordem)} className="rounded border px-2 py-1">
              <option value="padrao">Padrão</option>
              <option value="mall">Mais perto do mall</option>
              <option value="portaria">Mais perto da portaria</option>
            </select>
          </label>
        </fieldset>

        <fieldset className="space-y-1">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={vistaLagoa} onChange={(e) => setVistaLagoa(e.target.checked)} />
            Vista para a lagoa
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={incluirObras} onChange={(e) => setIncluirObras(e.target.checked)} />
            Incluir lançamentos em obras
          </label>
        </fieldset>
      </aside>

      <section>
        <p className="mb-3 text-sm text-zinc-600">
          {resultado.length} de {condominios.length} condomínios
        </p>
        <div className="mb-6">
          <Mapa condominios={resultado} />
          <LegendaMapa condominios={resultado} />
        </div>
        <ul className="divide-y rounded border">
          {resultado.map((c) => (
            <li key={c.slug}>
              <Link href={`/condominio/${c.slug}`} className="block p-4 hover:bg-zinc-50">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold">{c.nome}</span>
                  {c.status === "em_obras" && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">Em obras</span>
                  )}
                </div>
                <div className="mt-1 text-sm text-zinc-600">
                  {localizacoes[c.slug]
                    ? `${localizacoes[c.slug].logradouro.replace(" da Península", "")}, ${localizacoes[c.slug].numero ?? "s/nº"}`
                    : c.rua ?? "Rua a confirmar"} · {formatFaixa(c.areaMin, c.areaMax, " m²")} ·{" "}
                  {formatFaixa(c.quartosMin, c.quartosMax)} quartos
                  {c.porte ? ` · ${c.porte}` : ""}
                </div>
                {distancias[c.slug] && (
                  <div className="mt-1 text-sm text-zinc-600">
                    A pé: mall {minutosAPe(distancias[c.slug].mall)} min · portaria {minutosAPe(distancias[c.slug].portaria)} min
                  </div>
                )}
                {c.destaques && <div className="mt-1 text-sm">{c.destaques}</div>}
              </Link>
            </li>
          ))}
          {resultado.length === 0 && (
            <li className="p-4 text-sm text-zinc-600">Nenhum condomínio com esses filtros.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
