"""Gera src/data/colunas-itbi.ts a partir da planilha do ITBI (aba "Todas as vendas").

Uso: python3 scripts/colunas_itbi.py caminho/vendas-itbi-peninsula-2019-2026.xlsx
A planilha foi montada a partir dos dados da Prefeitura do Rio enviados pelo Luiz.

Separa, em cada coluna (bloco + final do apartamento):
- apartamento tipo: as vendas comuns;
- cobertura: venda no último andar do bloco com área pelo menos 30% maior que a do tipo;
- outras: área 30% maior fora do último andar (garden ou unidades unidas), fica fora dos dois.
Vendas "fora do mercado" (abaixo de 60% da mediana) não entram nos preços.
"""
import json, re, sys, statistics as st
from collections import Counter, defaultdict
from pathlib import Path
import openpyxl

raiz = Path(__file__).resolve().parent.parent
ts = (raiz / "src/data/condominios.ts").read_text()
slug_por_nome = {n: s for s, n in re.findall(r'slug: "([^"]+)", nome: "([^"]+)"', ts)}

wb = openpyxl.load_workbook(sys.argv[1], read_only=True, data_only=True)
vendas = []
for r in list(wb["Todas as vendas"].iter_rows(values_only=True))[1:]:
    cond, ano, mes, unidade, area, valor, rsm2, fora, bloco, andar, coluna = r[:11]
    if not cond or coluna is None or not area:
        continue
    vendas.append(dict(slug=slug_por_nome[cond], ano=int(ano), mes=int(mes), area=float(area), valor=float(valor),
                       rsm2=float(rsm2), fora=bool(fora), bloco=int(bloco) if bloco and str(bloco).isdigit() else None,
                       andar=andar, coluna=int(coluna)))

por_bloco = defaultdict(list)
for v in vendas:
    por_bloco[(v["slug"], v["bloco"])].append(v)
ultimo_andar = {k: max((x["andar"] for x in vs if x["andar"] is not None), default=None) for k, vs in por_bloco.items()}

por_coluna = defaultdict(list)
for v in vendas:
    por_coluna[(v["slug"], v["bloco"], v["coluna"])].append(v)


def moda(areas):
    return Counter(round(a) for a in areas).most_common(1)[0][0]


def resumo(vs):
    """m² mais comum, R$/m² do meio (desde 2023, ou desde 2019 se não houver), vendas."""
    validas = [x for x in vs if not x["fora"]]
    recentes = [x for x in validas if x["ano"] >= 2023]
    base = recentes or validas
    ult = sorted(vs, key=lambda x: (x["ano"], x["mes"]), reverse=True)[:3]
    return {
        "m2": moda([x["area"] for x in vs]),
        "rsm2": round(st.median(x["rsm2"] for x in base)) if base else None,
        "vendasRsm2": len(base),
        "desde": 2023 if recentes else (min(x["ano"] for x in base) if base else None),
        "vendas": len(vs),
        "ultimas": " | ".join(
            f"{x['mes']:02d}/{x['ano']}: {x['andar']}º andar, {round(x['area'])} m², R$ {x['valor']/1e6:.2f} mi".replace(".", ",")
            for x in ult
        ),
    }


separado = {}
for (slug, bloco, coluna), vs in por_coluna.items():
    topo = ultimo_andar[(slug, bloco)]
    # Área de referência do tipo: vendas da coluna fora do último andar; se não houver, as do bloco.
    base = [x["area"] for x in vs if x["andar"] != topo] or [x["area"] for x in por_bloco[(slug, bloco)] if x["andar"] != topo] or [x["area"] for x in vs]
    ref = st.median(base)
    grande = lambda x: x["area"] > 1.3 * ref
    cob = [x for x in vs if grande(x) and topo is not None and x["andar"] == topo]
    outras = [x for x in vs if grande(x) and x not in cob]
    tipo = [x for x in vs if not grande(x)]
    separado[(slug, bloco, coluna)] = (tipo, cob, outras)

# Cobertura tem R$/m² naturalmente menor que o tipo. A planilha marcou "fora do mercado" comparando
# com todas as vendas, então para coberturas o corte de 60% é refeito comparando só com coberturas
# (do mesmo condomínio, ou da Península inteira se o condomínio teve menos de 5).
todas_cob = [x for (_, c, _) in separado.values() for x in c]
cob_por_condo = defaultdict(list)
for x in todas_cob:
    cob_por_condo[x["slug"]].append(x)
med_pen = st.median(x["rsm2"] for x in todas_cob)
for x in todas_cob:
    grupo = cob_por_condo[x["slug"]]
    med = st.median(y["rsm2"] for y in grupo) if len(grupo) >= 5 else med_pen
    x["fora"] = x["rsm2"] < 0.6 * med

linhas = []
for (slug, bloco, coluna), (tipo, cob, outras) in sorted(separado.items(), key=lambda kv: (kv[0][0], kv[0][1] or 0, kv[0][2])):
    outras = sorted({round(x["area"]) for x in outras})
    linhas.append({
        "slug": slug, "bloco": bloco, "coluna": coluna,
        "tipo": resumo(tipo) if tipo else None,
        "cobertura": resumo(cob) if cob else None,
        "outras": outras,
    })

saida = raiz / "src/data/colunas-itbi.ts"
saida.write_text(
    "// GERADO por scripts/colunas_itbi.py a partir da planilha do ITBI (Prefeitura do Rio, vendas 2019-2026).\n"
    "// Não editar à mão. bloco = número do bloco como a Prefeitura escreve (null = prédio único).\n"
    "// tipo = apartamentos comuns; cobertura = vendas no último andar com área 30% maior que a do tipo.\n"
    "// rsm2 = R$/m² do meio desde 2023 (ou desde `desde`, se não houve venda recente), sem vendas fora do mercado (corte de 60%).\n"
    "// outras = áreas maiores fora do último andar (gardens ou unidades unidas), que não entram em nenhum dos dois.\n\n"
    "export type ResumoVendas = { m2: number; rsm2: number | null; vendasRsm2: number; desde: number | null; vendas: number; ultimas: string };\n"
    "export type ColunaItbi = { slug: string; bloco: number | null; coluna: number; tipo: ResumoVendas | null; cobertura: ResumoVendas | null; outras: number[] };\n\n"
    "export const colunasItbi: ColunaItbi[] = [\n"
    + "".join("  " + json.dumps(l, ensure_ascii=False) + ",\n" for l in linhas)
    + "];\n"
)
print(len(linhas), "colunas;", sum(1 for l in linhas if l["cobertura"]), "com cobertura;", sum(1 for l in linhas if not l["tipo"]), "só cobertura")
