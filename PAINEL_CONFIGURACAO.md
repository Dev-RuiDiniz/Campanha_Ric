# Configuração do Painel da Campanha

Este arquivo lista o que ainda precisa ser configurado para o painel receber dados reais de Google Ads, GA4, vendas e alertas.

Status em 30 Jul 2026:

- Painel em produção: `https://painel.campaincryto.com/`
- Banco PostgreSQL ativo: `campanha_metrics`
- Variante padrão do painel: `educatie`
- Google Ads, GA4, Sales API e SMTP: ainda não configurados na VPS

Secrets reais não devem ser versionados. Guarde valores em `~/Desktop/campanha-secrets.md` e aplique na VPS em `/opt/campanha/.env`.

---

## 1. Google Ads API

Necessário para preencher `ads_daily` e `ads_search_terms_daily`.

Variáveis:

```env
GOOGLE_ADS_DEVELOPER_TOKEN=
GOOGLE_ADS_CUSTOMER_ID=
GOOGLE_ADS_LOGIN_CUSTOMER_ID=
```

O que obter:

- `GOOGLE_ADS_DEVELOPER_TOKEN`: token da Google Ads API, obtido em uma conta manager/MCC no menu `Admin > API Center`.
- `GOOGLE_ADS_CUSTOMER_ID`: ID da conta Google Ads que contém as campanhas, sem hífens.
- `GOOGLE_ADS_LOGIN_CUSTOMER_ID`: ID da conta manager/MCC que emitiu o developer token, sem hífens.

Exemplo de formato:

```env
GOOGLE_ADS_CUSTOMER_ID=1234567890
GOOGLE_ADS_LOGIN_CUSTOMER_ID=9876543210
```

---

## 2. OAuth Google

Necessário para o painel gerar access tokens e consultar Google Ads/GA4.

Variáveis:

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
```

Escopo necessário para Google Ads:

```text
https://www.googleapis.com/auth/adwords
```

O usuário que autoriza o OAuth precisa ter acesso à conta Google Ads e à propriedade GA4.

---

## 3. GA4

Necessário para preencher `analytics_daily`.

Variável:

```env
GA4_PROPERTY_ID=
```

O `GA4_PROPERTY_ID` é o ID numérico da propriedade GA4, não o measurement ID `G-XXXX`.

Eventos esperados pelo painel:

- `outbound_register`
- `sign_up_start`

Dimensão usada para classificar variantes:

- `landingPagePlusQueryString`

Para `/educatie/`, o painel classifica a variante como `educatie`.

---

## 4. Sales API

Necessário para preencher vendas automaticamente em `sales_daily`.

Variáveis:

```env
SALES_API_URL=
SALES_API_TOKEN=
```

Formato esperado da resposta:

```json
{
  "rows": [
    {
      "date": "2026-07-30",
      "variant": "educatie",
      "source": "google",
      "medium": "cpc",
      "campaign": "nl_educatie",
      "device": "mobile",
      "registrations": 0,
      "checkouts": 0,
      "purchases": 0,
      "refunds": 0,
      "grossRevenueEur": 0,
      "refundRevenueEur": 0
    }
  ]
}
```

Se não houver Sales API, use a importação CSV do painel.

Variantes aceitas no CSV:

- `educatie`
- `profissional`
- `liberdade`
- `bonus`

---

## 5. SMTP e Alertas

Necessário para envio de alertas críticos.

Variáveis:

```env
SMTP_HOST=
SMTP_PORT=465
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=
ALERT_EMAIL=
```

Alertas implementados:

- fonte de dados desatualizada
- cliques sem saída para cadastro
- orçamento acima do limite
- checkouts sem compra
- falha na sincronização

---

## 6. Aplicar na VPS

Editar `/opt/campanha/.env` na VPS e preencher as variáveis.

Depois reiniciar somente o painel:

```bash
cd /opt/campanha
docker compose up -d painel
```

Verificar healthcheck:

```bash
curl -s https://painel.campaincryto.com/api/health
```

---

## 7. Validar Sincronização

Depois de preencher as credenciais, a sync automática roda diariamente às 06:15 no fuso `Europe/Amsterdam`.

Para verificar o status no banco:

```bash
cd /opt/campanha
docker compose exec -T postgres psql -U campanha -d campanha_metrics -c "select id, status, sources, started_at, error from sync_runs order by started_at desc limit 5;"
docker compose exec -T postgres psql -U campanha -d campanha_metrics -c "select count(*) from ads_daily;"
docker compose exec -T postgres psql -U campanha -d campanha_metrics -c "select count(*) from ads_search_terms_daily;"
docker compose exec -T postgres psql -U campanha -d campanha_metrics -c "select count(*) from analytics_daily;"
```

Se `sources` mostrar `ads: unconfigured`, faltam variáveis de Google Ads/OAuth.

Se `ads` mostrar `error`, consultar:

```bash
docker compose logs --tail=120 painel
```

---

## 8. Estado Atual Confirmado

Última verificação em 30 Jul 2026:

- `sync_runs`: últimas execuções com `ads`, `analytics` e `sales` como `unconfigured`.
- `ads_daily`: 0 linhas.
- `ads_search_terms_daily`: 0 linhas.
- `analytics_daily`: 0 linhas para `educatie`.

Ou seja: o painel está preparado, mas ainda não está recebendo dados reais do Google Ads.
