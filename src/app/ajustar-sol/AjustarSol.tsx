"use client";

import { useEffect, useState } from "react";
import { condominios } from "@/data/condominios";
import { masterplan } from "@/data/masterplan";
import { DIRECOES, NOME_DIRECAO, orientacoes, type Direcao } from "@/data/orientacoes";
import { TIPO_SOL_LABEL, tipoDeSol } from "@/lib/sol";

type Marcacoes = Record<string, Record<string, (Direcao | null)[]>>;
const CHAVE = "guia-peninsula:ajustar-sol";

export default function AjustarSol() {
  const comBlocos = condominios.filter((c) => masterplan[c.slug]?.blocos.some((b) => b.colunas));
  const [slug, setSlug] = useState(comBlocos[0]?.slug ?? "");
  const [marc, setMarc] = useState<Marcacoes>({});
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (salvo) setMarc(JSON.parse(salvo));
    } catch {}
  }, []);

  function marcar(bloco: string, i: number, total: number, d: Direcao | null) {
    setMarc((m) => {
      const atual = m[slug]?.[bloco] ?? orientacoes[slug]?.[bloco] ?? Array(total).fill(null);
      const cols = Array.from({ length: total }, (_, k) => atual[k] ?? null);
      cols[i] = d;
      const novo = { ...m, [slug]: { ...m[slug], [bloco]: cols } };
      localStorage.setItem(CHAVE, JSON.stringify(novo));
      return novo;
    });
    setCopiado(false);
  }

  const mp = masterplan[slug];
  const texto = Object.entries(marc)
    .flatMap(([s, blocos]) =>
      Object.entries(blocos).map(
        ([b, cols]) => `${s} | ${b} | ${cols.map((d, i) => `${String(i + 1).padStart(2, "0")}=${d ?? "?"}`).join(", ")}`,
      ),
    )
    .join("\n");

  return (
    <div>
      <label className="block text-sm font-medium">
        Condomínio
        <select value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-1 block w-full rounded border p-2">
          {comBlocos.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nome}
              {marc[c.slug] ? " ✓" : ""}
            </option>
          ))}
        </select>
      </label>

      {mp?.blocos
        .filter((b) => b.colunas)
        .map((b) => {
          const cols = marc[slug]?.[b.nome] ?? orientacoes[slug]?.[b.nome] ?? [];
          return (
            <div key={b.nome} className="mt-6">
              <h2 className="font-semibold">{b.nome}</h2>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {Array.from({ length: b.colunas! }, (_, i) => {
                  const d = cols[i] ?? null;
                  return (
                    <label key={i} className="flex items-center gap-2 rounded border p-2 text-sm">
                      <span className="w-20 font-medium">Coluna {String(i + 1).padStart(2, "0")}</span>
                      <select
                        value={d ?? ""}
                        onChange={(e) => marcar(b.nome, i, b.colunas!, (e.target.value || null) as Direcao | null)}
                        className="rounded border p-1"
                      >
                        <option value="">não sei</option>
                        {DIRECOES.map((x) => (
                          <option key={x} value={x}>
                            {NOME_DIRECAO[x]}
                          </option>
                        ))}
                      </select>
                      {d && <span className="text-xs text-zinc-500">{TIPO_SOL_LABEL[tipoDeSol(d)]}</span>}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!texto}
          onClick={async () => {
            await navigator.clipboard.writeText(texto);
            setCopiado(true);
          }}
          className="rounded bg-teal-700 px-4 py-2 text-sm text-white disabled:opacity-40"
        >
          Copiar
        </button>
        <button
          type="button"
          disabled={!texto}
          onClick={() => {
            localStorage.removeItem(CHAVE);
            setMarc({});
          }}
          className="rounded border px-4 py-2 text-sm disabled:opacity-40"
        >
          Limpar tudo
        </button>
        <span className="text-sm text-zinc-600">{copiado ? "Copiado! Agora é só colar na conversa." : ""}</span>
      </div>
      {texto && <textarea readOnly value={texto} rows={6} className="mt-3 w-full rounded border p-2 font-mono text-xs" />}
    </div>
  );
}
