"use client";

// Simulador de sol: move um sol em volta do mapa conforme o mês e a hora,
// e pinta de amarelo as fachadas de cada condomínio que estão recebendo sol.
// Não considera a sombra de prédios vizinhos (precisaria da altura das torres).
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import { condominios } from "@/data/condominios";
import { localizacoes } from "@/data/localizacao";
import { AZIMUTE, DIRECOES, NOME_DIRECAO, orientacoes } from "@/data/orientacoes";
import {
  MESES,
  PENINSULA,
  dataNoRio,
  formatHora,
  intensidadeSol,
  nascerPorDoSol,
  nomeRumo,
  posicaoSol,
  temSol,
  type PosicaoSol,
} from "@/lib/sol";

const HORA_MIN = 5;
const HORA_MAX = 19.5;

/** Rosa dos ventos de 8 fatias; cada fatia acende conforme o sol bate naquela fachada. */
function rosaSvg(p: PosicaoSol, tamanho: number, destaque: boolean): string {
  const c = tamanho / 2;
  const r = c - 1;
  const fatias = DIRECOES.map((d) => {
    const i = intensidadeSol(d, p);
    const a0 = ((AZIMUTE[d] - 22.5 - 90) * Math.PI) / 180;
    const a1 = ((AZIMUTE[d] + 22.5 - 90) * Math.PI) / 180;
    const x0 = c + r * Math.cos(a0);
    const y0 = c + r * Math.sin(a0);
    const x1 = c + r * Math.cos(a1);
    const y1 = c + r * Math.sin(a1);
    const cor = i > 0.1 ? `rgba(250,204,21,${(0.45 + 0.55 * i).toFixed(2)})` : "rgba(71,85,105,0.55)";
    return `<path d="M${c},${c} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${cor}" stroke="#fff" stroke-width="0.8"/>`;
  }).join("");
  const borda = destaque ? `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#0f766e" stroke-width="2.5"/>` : "";
  return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 ${tamanho} ${tamanho}" style="transform:translate(-50%,-50%);display:block">${fatias}${borda}<circle cx="${c}" cy="${c}" r="2" fill="#fff"/></svg>`;
}

function colunasComSol(slug: string, p: PosicaoSol): { bloco: string; colunas: string[] }[] {
  const blocos = orientacoes[slug];
  if (!blocos) return [];
  return Object.entries(blocos)
    .map(([bloco, cols]) => ({
      bloco,
      colunas: cols.flatMap((d, i) => (d && temSol(d, p) ? [String(i + 1).padStart(2, "0")] : [])),
    }))
    .filter((b) => b.colunas.length > 0);
}

type Props = { destaque?: string; altura?: number; zoom?: number };

export default function SolNoMapa({ destaque, altura = 520, zoom = 16 }: Props) {
  const [mes, setMes] = useState(5); // começa em junho (inverno), quando a diferença entre as fachadas é maior
  const [hora, setHora] = useState(9);
  const [tocando, setTocando] = useState(false);

  const divRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const camadaRef = useRef<LayerGroup | null>(null);
  const [pronto, setPronto] = useState(false);

  const pos = useMemo(() => posicaoSol(dataNoRio(mes, hora)), [mes, hora]);
  const dia = useMemo(() => nascerPorDoSol(mes), [mes]);
  const centro = useMemo<[number, number]>(() => {
    const loc = destaque ? localizacoes[destaque] : undefined;
    return loc?.lat != null && loc.lng != null ? [loc.lat, loc.lng] : [PENINSULA.lat, PENINSULA.lng];
  }, [destaque]);

  // Cria o mapa uma vez.
  useEffect(() => {
    let cancelado = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelado || !divRef.current || mapRef.current) return;
      const mapa = L.map(divRef.current, { scrollWheelZoom: false }).setView(centro, zoom);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(mapa);
      mapRef.current = mapa;
      camadaRef.current = L.layerGroup().addTo(mapa);
      setPronto(true);
    })();
    return () => {
      cancelado = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redesenha sol e rosas sempre que mês ou hora mudam.
  useEffect(() => {
    if (!pronto) return;
    let cancelado = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelado || !mapRef.current) return;
      const mapa = mapRef.current;
      const deDia = pos.altura > 0;

      // Escurece o mapa de noite e no começo/fim do dia.
      const brilho = deDia ? 0.75 + 0.25 * Math.min(1, pos.altura / 20) : 0.45;
      const tiles = mapa.getPane("tilePane");
      if (tiles) tiles.style.filter = `brightness(${brilho.toFixed(2)})${deDia ? "" : " saturate(0.5)"}`;

      const camada = camadaRef.current!;
      camada.clearLayers();
      for (const c of condominios) {
        const loc = localizacoes[c.slug];
        if (!loc || loc.lat == null || loc.lng == null) continue;
        const ehDestaque = c.slug === destaque;
        const icone = L.divIcon({ className: "", iconSize: [0, 0], html: rosaSvg(pos, ehDestaque ? 40 : 26, ehDestaque) });
        const m = L.marker([loc.lat, loc.lng], { icon: icone, zIndexOffset: ehDestaque ? 1000 : 0 });

        const div = document.createElement("div");
        const t = document.createElement("a");
        t.href = `/condominio/${c.slug}`;
        t.textContent = c.nome;
        t.style.fontWeight = "600";
        div.append(t);
        const faces = DIRECOES.filter((d) => temSol(d, pos));
        const linha = document.createElement("div");
        linha.textContent = faces.length ? `Fachadas com sol agora: ${faces.map((d) => NOME_DIRECAO[d]).join(", ")}` : "Sem sol agora";
        div.append(linha);
        const cols = colunasComSol(c.slug, pos);
        const temDados = !!orientacoes[c.slug];
        const linhaCols = document.createElement("div");
        linhaCols.style.marginTop = "4px";
        if (!temDados) {
          linhaCols.textContent = "Direção das colunas: a confirmar";
          linhaCols.style.color = "#92400e";
        } else if (cols.length === 0) {
          linhaCols.textContent = "Nenhuma coluna com sol agora";
        } else {
          linhaCols.textContent = "Colunas com sol: " + cols.map((b) => `${b.bloco} ${b.colunas.join(", ")}`).join("; ");
        }
        div.append(linhaCols);
        m.bindTooltip(c.nome).bindPopup(div);
        m.addTo(camada);
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [pronto, pos, centro, destaque]);

  // Botão "ver o dia passar": avança 10 minutos a cada 120 ms.
  useEffect(() => {
    if (!tocando) return;
    const id = setInterval(() => {
      setHora((h) => {
        const prox = h + 1 / 6;
        return prox > HORA_MAX ? HORA_MIN : prox;
      });
    }, 120);
    return () => clearInterval(id);
  }, [tocando]);

  const faces = DIRECOES.filter((d) => temSol(d, pos));
  const deDia = pos.altura > 0;

  return (
    <div>
      <div className="grid gap-3 rounded border bg-zinc-50 p-3 text-sm sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block">
          <span className="font-medium">Mês: {MESES[mes]}</span>
          <input type="range" min={0} max={11} step={1} value={mes} onChange={(e) => setMes(+e.target.value)} className="mt-1 w-full accent-amber-500" />
        </label>
        <label className="block">
          <span className="font-medium">Hora: {formatHora(hora)}</span>
          <input
            type="range"
            min={HORA_MIN}
            max={HORA_MAX}
            step={0.25}
            value={Math.min(HORA_MAX, Math.max(HORA_MIN, hora))}
            onChange={(e) => setHora(+e.target.value)}
            className="mt-1 w-full accent-amber-500"
          />
        </label>
        <button
          type="button"
          onClick={() => setTocando((t) => !t)}
          className="rounded bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
        >
          {tocando ? "Pausar" : "▶ Ver o dia passar"}
        </button>
      </div>

      <p className="mt-2 text-sm text-zinc-700">
        {deDia ? (
          <>
            Dia 21 de {MESES[mes].toLowerCase()}, {formatHora(hora)}: o sol está a <b>{NOME_DIRECAO[nomeRumo(pos.azimute)].toLowerCase()}</b>,{" "}
            {Math.round(pos.altura)}° acima do horizonte. Fachadas com sol:{" "}
            <b>{faces.length ? faces.map((d) => NOME_DIRECAO[d]).join(", ") : "nenhuma"}</b>.
          </>
        ) : (
          <>Dia 21 de {MESES[mes].toLowerCase()}, {formatHora(hora)}: é noite.</>
        )}{" "}
        <span className="text-zinc-500">
          Nascer do sol {formatHora(dia.nascer)}, pôr do sol {formatHora(dia.por)}.
        </span>
      </p>

      <div className="relative mt-2">
        <div ref={divRef} style={{ height: altura }} className="z-0 w-full rounded border" />
        <DesenhoSol pos={pos} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
        <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm bg-yellow-400" /> Fachada recebendo sol</span>
        <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm bg-slate-500/60" /> Fachada sem sol</span>
        <span>Cada rosinha é um condomínio; a fatia de cima é a fachada norte. Clique para ver quais colunas têm sol.</span>
        <span>Não mostra ainda a sombra dos prédios vizinhos.</span>
      </div>
    </div>
  );
}

/**
 * Sol desenhado por cima do mapa, na borda, na direção em que ele está
 * (em cima = norte). Quanto mais alto no céu, maior e mais perto do centro.
 */
function DesenhoSol({ pos }: { pos: PosicaoSol }) {
  const deDia = pos.altura > 0;
  const rad = (pos.azimute * Math.PI) / 180;
  // distância do centro, em % da metade do mapa: 90% no horizonte, 35% quando está quase em cima
  const dist = deDia ? 90 - 55 * Math.min(1, pos.altura / 90) : 90;
  const x = 50 + (dist / 2) * Math.sin(rad);
  const y = 50 - (dist / 2) * Math.cos(rad);
  const tamanho = deDia ? 30 + Math.round(18 * Math.min(1, pos.altura / 60)) : 24;
  return (
    <div className="pointer-events-none absolute inset-0 z-[500] overflow-hidden rounded">
      {deDia && (
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1={x} y1={y} x2={50} y2={50} stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <div
        className="absolute"
        style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%,-50%)", width: tamanho, height: tamanho }}
      >
        {deDia ? (
          <div
            className="h-full w-full rounded-full"
            style={{ background: "radial-gradient(circle,#fde047 40%,#f59e0b)", boxShadow: "0 0 24px 10px rgba(250,204,21,.55)" }}
          />
        ) : (
          <div className="text-xl">🌙</div>
        )}
      </div>
    </div>
  );
}
