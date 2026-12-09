# Guia de Condomínios da Península

Site para filtrar e comparar os condomínios da Península (Barra da Tijuca, Rio).

## Rodar no computador

1. Instale o Node.js 22 ou mais novo.
2. Nesta pasta: `npm install` e depois `npm run dev`.
3. Abra http://localhost:3000

## Onde estão os dados

`src/data/condominios.ts`: um item por condomínio, com as fontes. `null` quer dizer "ainda não sabemos".

## Próximos passos

- Login (Supabase) e pagamento (Stripe, Pix e cartão)
- Mapa, fotos e vídeos
- Preço de venda e aluguel por m²
