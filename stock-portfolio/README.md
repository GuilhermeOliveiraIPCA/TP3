# TP3 – Stock Portfolio Monitor
**TESP Desenvolvimento WEB e Multimédia – Programação WEB II 2025/26**

## Tecnologias
- Angular 19 (standalone components)
- TypeScript
- SCSS
- API REST: Finnhub.io (cotações em tempo real)

## Funcionalidades
- Tabela de carteira com: Ticker, Empresa, Data de Compra, QT, PU, Total (calculado), Cotação do dia (API), Valor atual (calculado), Variação % (calculada)
- Variação colorida: verde (positiva), vermelho (negativa), cinzento (nula)
- Carregar carteira a partir de ficheiro JSON
- Exportar carteira para JSON
- Adicionar / remover posições manualmente
- Persistência local (localStorage)
- Total da carteira calculado automaticamente

## Como correr
```bash
npm install
ng serve
```
Abrir em http://localhost:4200

## API
Por padrão usa a chave `demo` da Finnhub (limitada). Para cotações reais:
1. Regista em https://finnhub.io (gratuito)
2. Substituir `FINNHUB_KEY` em `src/app/services/stock.ts`

## Ficheiro JSON de exemplo
```json
{
  "carteira": [
    { "ticker": "MSFT", "empresa": "Microsoft", "dataCompra": "2026-03-01", "quantidade": 20, "precoCompra": 320.00 },
    { "ticker": "TSLA", "empresa": "Tesla", "dataCompra": "2026-03-20", "quantidade": 50, "precoCompra": 220.00 }
  ]
}
```
