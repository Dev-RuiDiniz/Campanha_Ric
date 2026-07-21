# DayTradeDeal — pacote de campanha e landing demonstrativa

**Preparado por Arcane Tecnologia**  
Data da captura e da versão: 21 de julho de 2026

Este pacote reúne a captura autorizada do conteúdo público da DayTradeDeal, uma landing page demonstrativa em holandês para a oferta PRO de US$ 50.000, a estratégia inicial de aquisição para os Países Baixos e a documentação de implementação.

## O que está incluído

- `landing-demo/`: landing estática, responsiva e sem dependência externa em tempo de execução.
- `site-publico/`: páginas públicas capturadas, assets próprios, traduções oficiais NL/EN e inventário.
- `documentacao/`: escopo, roadmap, campanha, métricas, eventos e inventário técnico.
- `tests/`: testes automatizados de conteúdo, rotas, validação e segurança do pacote.
- `tools/`: utilitários reproduzíveis de captura, extração de traduções e empacotamento.
- `verification/`: resultado da revisão funcional e visual.

## Visualizar a landing

Opção rápida: abra `landing-demo/index.html` em um navegador moderno.

Opção recomendada para desenvolvimento:

```bash
cd landing-demo
npm install
npm run dev
```

A landing não envia nem armazena os dados do formulário. O CTA principal abre o cadastro oficial em `https://www.daytradedeal.com/register`.

## Testes

Na raiz deste pacote:

```bash
python -m unittest discover -s tests -v
node --test tests/landing.test.mjs
```

## Observações importantes

- O investimento de mídia considerado é de **€ 2.000** para o piloto; honorários e ferramentas não estão incluídos nesse valor.
- Resultados projetados são hipóteses de planejamento, não garantias.
- Google Ads, Meta Ads e qualquer parceria com influenciadores permanecem bloqueados até validação da entidade anunciante, classificação jurídica da oferta, contas de anúncio e documentação aplicável aos Países Baixos.
- Rotas autenticadas, cadastro, checkout, conta e APIs não foram copiadas.
- O material do AD.nl/DPG Media foi deliberadamente excluído.
- O servidor público entrega o HTML-base em holandês; o inglês é aplicado no navegador. As traduções oficiais extraídas estão em `site-publico/en/translations.json`.

Não há contato pessoal inserido neste material.
