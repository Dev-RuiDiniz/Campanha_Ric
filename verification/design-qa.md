# Relatório de QA — landing DayTradeDeal

Data: 21 de julho de 2026

## Resultado

**Aprovada como demonstração.** A página foi revisada em navegador real no preview local e passou nos testes automatizados de contrato e lógica.

## Verificações concluídas

- Hierarquia visual e legibilidade desktop.
- Hero, oferta PRO, taxa, regras e aviso de risco visíveis.
- Navegação por âncoras e menu responsivo implementados.
- CTA principal apontando para `https://www.daytradedeal.com/register`.
- Modal de lead abre, fecha e valida campos obrigatórios.
- Envio válido exibe confirmação e não realiza requisição de dados.
- Estados de foco, rótulos, `aria-invalid`, `dialog` e link de salto presentes.
- Breakpoints em 940 px e 640 px revisados no CSS; grids e CTAs colapsam para uma coluna no mobile.
- Nenhum contato pessoal, DB Tecnologia ou material AD.nl/DPG na landing.
- Nenhum asset remoto necessário para renderizar a landing.

## Testes automatizados

- Python: 10 casos aprovados.
- Node.js: 3 casos aprovados.
- Build Vite 7.3.6: aprovado, 6 módulos transformados e sem dependências ausentes.

## Limites da validação

- A rota oficial `/register` não foi submetida, pois é externa e transacional.
- GA4, Google Ads, Meta e backend não foram conectados nesta demonstração.
- A aprovação de políticas financeiras é uma etapa separada e permanece bloqueada até documentação do cliente.
