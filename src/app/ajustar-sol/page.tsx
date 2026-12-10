import type { Metadata } from "next";
import AjustarSol from "./AjustarSol";

export const metadata: Metadata = { title: "Ajustar direção das colunas", robots: { index: false } };

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold">Ajustar direção das colunas</h1>
      <p className="mt-2 max-w-3xl text-sm text-zinc-600">
        Página de trabalho (não aparece no menu). Escolha um condomínio e, para cada coluna, marque para onde
        ficam as janelas da sala. Se não souber, deixe em branco. O que você marcar fica guardado neste
        navegador até você limpar. Quando terminar, clique em “Copiar” e cole o texto na conversa com o Claude.
      </p>
      <div className="mt-6">
        <AjustarSol />
      </div>
    </main>
  );
}
