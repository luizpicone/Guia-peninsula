import Link from "next/link";
import Filtros from "../Filtros";

export default function Lista() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/" className="text-sm text-teal-700 hover:underline">← Voltar para a busca</Link>
      <h1 className="mt-4 text-3xl font-bold">Todos os condomínios</h1>
      <div className="mt-8">
        <Filtros />
      </div>
    </main>
  );
}
