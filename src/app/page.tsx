import Link from "next/link";
import Busca from "./Busca";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Guia de Condomínios da Península</h1>
      <p className="mt-2 max-w-2xl text-zinc-600">
        Responda algumas perguntas e veja quais condomínios, blocos e colunas da Península, na Barra da Tijuca, combinam mais com a sua
        família. Os dados vêm de fontes públicas e ainda estão sendo conferidos.
      </p>
      <p className="mt-3 flex flex-wrap gap-2 text-sm">
        <Link href="/sol" className="rounded bg-amber-100 px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-200">☀️ Simular o sol no mapa</Link>
        <Link href="/lista" className="rounded bg-zinc-100 px-3 py-1.5 font-medium text-zinc-800 hover:bg-zinc-200">Ver todos os condomínios</Link>
      </p>
      <div className="mt-8">
        <Busca />
      </div>
    </main>
  );
}
