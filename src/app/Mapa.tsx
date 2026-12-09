"use client";

// Mapa gratuito: Leaflet + mapa do OpenStreetMap (não precisa de chave nem conta).
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import type { Condominio } from "@/data/condominios";
import { localizacoes, enderecoCompleto } from "@/data/localizacao";

const CENTRO: [number, number] = [-22.9898, -43.3525];

type Props = {
  condominios: Condominio[];
  altura?: number;
  zoom?: number;
  /** Quando vem, o mapa centraliza nesse condomínio. */
  destaque?: string;
};

export default function Mapa({ condominios, altura = 420, zoom = 16, destaque }: Props) {
  const divRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const camadaRef = useRef<LayerGroup | null>(null);

  useEffect(() => {
    let cancelado = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelado || !divRef.current) return;

      if (!mapRef.current) {
        const loc = destaque ? localizacoes[destaque] : undefined;
        const centro: [number, number] = loc?.lat != null && loc.lng != null ? [loc.lat, loc.lng] : CENTRO;
        mapRef.current = L.map(divRef.current, { scrollWheelZoom: false }).setView(centro, zoom);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(mapRef.current);
        camadaRef.current = L.layerGroup().addTo(mapRef.current);
      }

      const camada = camadaRef.current!;
      camada.clearLayers();
      // Lançamentos por último, para ficarem por cima quando dividem o mesmo ponto.
      const ordem = [...condominios].sort((a, b) => Number(a.status === "em_obras") - Number(b.status === "em_obras"));
      for (const c of ordem) {
        const loc = localizacoes[c.slug];
        if (!loc || loc.lat == null || loc.lng == null) continue;
        const cor = c.status === "em_obras" ? "#d97706" : "#0f766e";
        const ehDestaque = c.slug === destaque;
        const ponto = L.circleMarker([loc.lat, loc.lng], {
          radius: ehDestaque ? 11 : 8,
          color: cor,
          weight: 2,
          fillColor: cor,
          fillOpacity: loc.confianca === "confirmado" ? 0.85 : 0.25,
          dashArray: loc.confianca === "confirmado" ? undefined : "3 3",
        });
        const div = document.createElement("div");
        const titulo = document.createElement("a");
        titulo.href = `/condominio/${c.slug}`;
        titulo.textContent = c.nome;
        titulo.style.fontWeight = "600";
        const end = document.createElement("div");
        end.textContent = enderecoCompleto(loc);
        div.append(titulo, end);
        if (loc.pontoConferido) {
          const ok = document.createElement("div");
          ok.textContent = "Posição conferida por morador";
          ok.style.color = "#0f766e";
          div.append(ok);
        }
        if (loc.confianca !== "confirmado") {
          const aviso = document.createElement("div");
          aviso.textContent = "Endereço ainda a confirmar";
          aviso.style.color = "#92400e";
          div.append(aviso);
        }
        ponto.bindTooltip(c.nome).bindPopup(div);
        ponto.addTo(camada);
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [condominios, destaque, zoom]);

  useEffect(() => {
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  return <div ref={divRef} style={{ height: altura }} className="z-0 w-full rounded border" />;
}

export function LegendaMapa({ condominios }: { condominios: Condominio[] }) {
  const semPonto = condominios.filter((c) => localizacoes[c.slug]?.lat == null);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
      <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-teal-700" /> Pronto</span>
      <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-amber-600" /> Em obras</span>
      <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full border-2 border-dashed border-zinc-500" /> Endereço a confirmar</span>
      {semPonto.length > 0 && (
        <span>Ainda sem ponto no mapa: {semPonto.map((c) => c.nome).join(", ")}.</span>
      )}
    </div>
  );
}
