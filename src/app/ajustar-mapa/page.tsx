import type { Metadata } from "next";
import AjustarMapa from "./AjustarMapa";

export const metadata: Metadata = { title: "Ajustar pontos do mapa", robots: { index: false } };

export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">Ajustar pontos do mapa</h1>
      <p className="mt-2 max-w-3xl text-sm text-zinc-600">
        Página de trabalho (não aparece no menu). Arraste cada nome para o lugar certo. Quem não tem
        ponto ainda começa no canto de cima, à esquerda. Quando terminar, clique em “Copiar ajustes” e
        cole o texto na conversa com o Claude. Nada é salvo no site por esta página.
      </p>
      <div className="mt-6">
        <AjustarMapa />
      </div>
    </main>
  );
}
