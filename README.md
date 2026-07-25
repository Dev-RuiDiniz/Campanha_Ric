# Campanha Ric — DayTradeDeal

Repositório de pesquisa, estratégia e implementação das campanhas DayTradeDeal para os Países Baixos e a Bélgica.

O projeto reúne referências públicas autorizadas, documentação, três landing pages React e um painel privado de métricas com API Node.js e PostgreSQL.

## Landing pages da campanha

As novas páginas ficam em [`paginas-campanha/`](paginas-campanha/):

| Página | Ângulo de comunicação | Comando local |
| --- | --- | --- |
| [`01-autoridade-profissional`](paginas-campanha/01-autoridade-profissional/) | Confiança, profissionalismo e facilidade de uso | `pnpm dev:autoridade` |
| [`02-liberdade-financeira`](paginas-campanha/02-liberdade-financeira/) | Viagens, autonomia e qualidade de vida | `pnpm dev:liberdade` |
| [`03-urgencia-bonus`](paginas-campanha/03-urgencia-bonus/) | Ação imediata, bônus e custo do adiamento | `pnpm dev:urgencia` |

As landings são responsivas, preservam a atribuição e direcionam os CTAs para o cadastro. A variante de bônus permanece bloqueada por padrão.

## Painel privado

O app em [`painel-campanha/`](painel-campanha/) reúne Google Ads, GA4 e vendas em EUR e no fuso `Europe/Amsterdam`. Inclui papéis `admin` e `viewer`, 2FA para administradores, importação CSV, alertas SMTP e sincronização idempotente.

```bash
pnpm dev:painel-api
pnpm dev:painel
```

Sem `DATABASE_URL`, o servidor usa dados demonstrativos locais. Em produção, configure [`painel-campanha/.env.example`](painel-campanha/.env.example).

## Começar

Requisitos:

- Node.js 20 ou superior;
- pnpm 10.

Na raiz:

```bash
pnpm install
pnpm build
```

Para desenvolver uma variante:

```bash
pnpm dev:autoridade
pnpm dev:liberdade
pnpm dev:urgencia
```

## Estrutura principal

```text
.
├── paginas-campanha/  # três landing pages React independentes
├── painel-campanha/    # dashboard React, API Node.js e PostgreSQL
├── deploy/             # Nginx, systemd, backup e rotação de logs
├── landing-demo/      # landing estática já existente
├── landing-moderna/   # experiência React já existente
├── site-publico/      # captura e inventário do site público
├── documentacao/      # escopo, campanha, métricas, deploy e arquitetura
├── tests/             # verificações automatizadas existentes
├── tools/             # utilitários do pacote
└── verification/      # relatórios de QA
```

## Documentação

- [Visão técnica das três páginas](documentacao/PAGINAS_CAMPANHA_REACT.md)
- [Deploy na Hostinger](documentacao/DEPLOY_HOSTINGER_PAGINAS.md)
- [Deploy do painel no VPS](documentacao/DEPLOY_VPS_PAINEL.md)
- [Escopo original](documentacao/ESCOPO_PROJETO_DAYTRADEDEAL_LANDING.md)
- [Plano de campanha e métricas](documentacao/PLANO_CAMPANHA_METRICAS.md)
- [Roadmap de execução](documentacao/ROADMAP_EXECUCAO.md)
- [Como contribuir](CONTRIBUTING.md)

## Testes existentes

```bash
pnpm test
```

## Observações de campanha

- Projeções e hipóteses não representam garantia de resultado.
- O uso de bônus deve seguir as condições comerciais atuais.
- As páginas não prometem retorno financeiro e exibem avisos de risco.
- A variante de urgência não utiliza cronômetro ou escassez fictícia.
- Mídia paga e parcerias devem ser ativadas somente após validação jurídica e operacional.
- Nenhuma credencial ou contato pessoal deve ser versionado.

Preparado por Arcane Tecnologia.
