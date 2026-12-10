"""Gera src/data/colunas-itbi.ts a partir da planilha do ITBI (aba "Por coluna").

Uso: python3 scripts/colunas_itbi.py caminho/vendas-itbi-peninsula-2019-2026.xlsx
A planilha foi montada a partir dos dados da Prefeitura do Rio enviados pelo Luiz.
"""
import json, re, sys
from pathlib import Path
import openpyxl

raiz = Path(__file__).resolve().parent.parent
ts = (raiz / "src/data/condominios.ts").read_text()
slug_por_nome = {n: s for s, n in re.findall(r'slug: "([^"]+)", nome: "([^"]+)"', ts)}

wb = openpyxl.load_workbook(sys.argv[1], read_only=True, data_only=True)
linhas = []
for r in list(wb["Por coluna"].iter_rows(values_only=True))[1:]:
    if not r[0]:
        continue
    slug = slug_por_nome[r[0]]
    m = re.match(r"Bloco (\d+)", r[1] or "")
    outras = [int(x) for x in re.findall(r"\d+", str(r[4]))] if r[4] else []
    linhas.append({
        "slug": slug,
        "bloco": int(m.group(1)) if m else None,
        "coluna": int(r[2]),
        "m2": r[3],
        "outras": outras,
        "vendas": r[5],
        "rsm2": r[6],
        "vendasRsm2": r[7] or 0,
        "ultimas": r[8] or "",
    })

saida = raiz / "src/data/colunas-itbi.ts"
saida.write_text(
    "// GERADO por scripts/colunas_itbi.py a partir da planilha do ITBI (Prefeitura do Rio, vendas 2019-2026).\n"
    "// Não editar à mão. bloco = número do bloco como a Prefeitura escreve (null = prédio único).\n"
    "// m2 = metragem mais vendida na coluna; outras = coberturas, gardens ou unidades unidas.\n"
    "// rsm2 = R$/m² mediano desde 2023, sem coberturas e sem vendas fora do mercado (corte de 60%).\n\n"
    "export type ColunaItbi = { slug: string; bloco: number | null; coluna: number; m2: number; outras: number[]; vendas: number; rsm2: number | null; vendasRsm2: number; ultimas: string };\n\n"
    "export const colunasItbi: ColunaItbi[] = [\n"
    + "".join("  " + json.dumps(l, ensure_ascii=False) + ",\n" for l in linhas)
    + "];\n"
)
print(len(linhas), "colunas")
