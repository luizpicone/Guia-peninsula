import type { Metadata } from "next";
import Link from "next/link";
import SolNoMapa from "../SolNoMapa";
import { DIRECOES, NOME_DIRECAO } from "@/data/orientacoes";
import { horasDeSol, tipoDeSol, formatHora, TIPO_SOL_LABEL } from "@/lib/sol";

export const metadata: Metadata = { title: "Sol da manhã e da tarde na Península" };

function horas(h: { manha: number; tarde: number }) {
  const t = (x: number) => formatHora(Math.round(x * 4) / 4).replace(/h00$/, "h");
  const partes = [h.manha >= 0.25 && `${t(h.manha)} de manhã`, h.tarde >= 0.25 && `${t(h.tarde)} à tarde`].filter(Boolean);
  return partes.length ? partes.join(" · ") : "sem sol direto";
}

export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/" className="text-sm text-teal-700 hover:underline">← Voltar para a lista</Link>
      <h1 className="mt-4 text-3xl font-bold">Sol da manhã e da tarde</h1>
      <p className="mt-2 max-w-3xl text-zinc-600">
        Escolha o mês e a hora, ou aperte “Ver o dia passar”. O sol anda em volta do mapa e cada condomínio
        mostra quais lados do prédio estão recebendo sol naquele momento. O cálculo usa a posição real do sol
        na Península em cada dia do ano.
      </p>
      <div className="mt-6">
        <SolNoMapa />
      </div>

      <h2 className="mt-10 text-xl font-semibold">Quanto sol cada direção recebe</h2>
      <p className="mt-1 max-w-3xl text-sm text-zinc-600">
        Horas de sol direto numa janela virada para cada direção, no dia 21 do mês, sem contar sombra de
        prédios vizinhos. Junho é o auge do inverno e dezembro o auge do verão. Na Península o sol de
        inverno vem do norte, e no verão passa quase em cima da cabeça ao meio-dia.
      </p>
      <ul className="mt-3 max-w-3xl list-disc pl-5 text-sm text-zinc-700">
        <li>
          <b>Sol frontal:</b> a varanda está virada para leste (sol da manhã) ou oeste (sol da tarde). O sol
          bate de frente, entra fundo no apartamento, mas só durante metade do dia.
        </li>
        <li>
          <b>Sol passante:</b> a varanda está virada para norte ou sul. O sol passa de lado ao longo do dia.
          No norte, pega sol o dia todo no inverno; no sul, só no verão, cedo e no fim da tarde.
        </li>
      </ul>
      <table className="mt-3 w-full max-w-3xl text-sm">
        <thead>
          <tr className="border-b text-left text-zinc-600">
            <th className="py-1">Janela virada para</th>
            <th className="py-1">Resumo</th>
            <th className="py-1">Inverno (junho)</th>
            <th className="py-1">Verão (dezembro)</th>
          </tr>
        </thead>
        <tbody>
          {DIRECOES.map((d) => (
            <tr key={d} className="border-b">
              <td className="py-1 font-medium">{NOME_DIRECAO[d]}</td>
              <td className="py-1">{TIPO_SOL_LABEL[tipoDeSol(d)]}</td>
              <td className="py-1">{horas(horasDeSol(d, 5))}</td>
              <td className="py-1">{horas(horasDeSol(d, 11))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
