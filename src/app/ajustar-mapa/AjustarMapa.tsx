"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { condominios } from "@/data/condominios";
import { localizacoes } from "@/data/localizacao";

type Ajuste = { nome: string; lat: number; lng: number };

export default function AjustarMapa() {
  const divRef = useRef<HTMLDivElement>(null);
  const [ajustes, setAjustes] = useState<Record<string, Ajuste>>({});
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let mapa: import("leaflet").Map | null = null;
    let cancelado = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelado || !divRef.current) return;
      mapa = L.map(divRef.current).setView([-22.9898, -43.3525], 17);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(mapa);
      let semPonto = 0;
      for (const c of condominios) {
        const loc = localizacoes[c.slug];
        const temPonto = loc?.lat != null && loc.lng != null;
        const pos: [number, number] = temPonto
          ? [loc.lat!, loc.lng!]
          : [-22.9858, -43.3605 + 0.0015 * semPonto++];
        const cor = !temPonto ? "#dc2626" : c.status === "em_obras" ? "#d97706" : "#0f766e";
        const icone = L.divIcon({
          className: "",
          html: `<div style="transform:translate(-50%,-50%);display:inline-block;white-space:nowrap;background:${cor};color:#fff;font:600 11px sans-serif;padding:2px 6px;border-radius:9999px;box-shadow:0 1px 3px #0005;cursor:move">${c.nome.replace(/ \(.*\)/, "")}</div>`,
          iconSize: [0, 0],
        });
        const m = L.marker(pos, { icon: icone, draggable: true }).addTo(mapa);
        m.on("dragend", () => {
          const p = m.getLatLng();
          setAjustes((a) => ({ ...a, [c.slug]: { nome: c.nome, lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5) } }));
          setCopiado(false);
        });
      }
    })();
    return () => {
      cancelado = true;
      mapa?.remove();
    };
  }, []);

  const texto = Object.entries(ajustes)
    .map(([slug, a]) => `${slug} | ${a.nome} | ${a.lat}, ${a.lng}`)
    .join("\n");

  return (
    <div>
      <div ref={divRef} style={{ height: 600 }} className="z-0 w-full rounded border" />
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          disabled={!texto}
          onClick={async () => {
            await navigator.clipboard.writeText(texto);
            setCopiado(true);
          }}
          className="rounded bg-teal-700 px-4 py-2 text-sm text-white disabled:opacity-40"
        >
          Copiar ajustes
        </button>
        <span className="text-sm text-zinc-600">
          {copiado ? "Copiado! Agora é só colar na conversa." : `${Object.keys(ajustes).length} condomínio(s) movido(s)`}
        </span>
      </div>
      {texto && <textarea readOnly value={texto} rows={6} className="mt-3 w-full rounded border p-2 font-mono text-xs" />}
    </div>
  );
}
