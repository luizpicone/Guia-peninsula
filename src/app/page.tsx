import Link from "next/link";
import Filtros from "./Filtros";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Guia de Condomínios da Península</h1>
      <p className="mt-2 max-w-2xl text-zinc-600">
        Filtre os condomínios da Península, na Barra da Tijuca, pelo que importa para a sua família.
        Os dados vêm de fontes públicas e ainda estão sendo conferidos.
      </p>
      <p className="mt-3">
        <Link href="/sol" className="inline-flex items-center gap-2 rounded bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-200">
          ☀️ Simular o sol da manhã e da tarde no mapa
        </Link>
      </p>
      <div className="mt-8">
        <Filtros />
      </div>
    </main>
  );
}
