# Mapa de eventos e mensuração

## Eventos disponíveis na landing demonstrativa

| Evento | Disparo | Parâmetros principais | Status |
|---|---|---|---|
| `view_landing` | carregamento da página | `language`, `campaign` | implementado no `dataLayer` |
| `view_item` | oferta PRO carregada | `item_id`, `account_size`, `fee` | implementado |
| `select_item` | escolha de um plano | `item_id` | implementado |
| `outbound_register` | clique para `/register` | `plan`, `account_size`, `destination` | implementado |
| `generate_lead_start` | abertura do formulário demo | `source`, `account_size` | implementado |
| `generate_lead` | validação completa do demo | `account_size`, `mode` | implementado; sem transmissão |
| `faq_open` | abertura de pergunta | `index`, `question` | implementado |

Cada objeto também recebe `timestamp` em ISO 8601. A aplicação dispara um `CustomEvent` chamado `campaign:event`, útil para testes e integrações futuras.

## Eventos necessários no ambiente oficial

| Evento comercial | Nome recomendado | Local | Requisito |
|---|---|---|---|
| Oferta visualizada | `view_item` | landing | ID do produto/plano |
| Challenge selecionado | `select_item` | landing/aplicação | valor e tamanho da conta |
| Cadastro iniciado | `sign_up_start` | `/register` | UTMs e ID de sessão preservados |
| Cadastro concluído | `sign_up` | aplicação | identificador interno não sensível |
| Checkout iniciado | `begin_checkout` | checkout | moeda, valor, item |
| Pagamento aprovado | `purchase` | backend/sucesso | `transaction_id`, valor, moeda e item |

## Regras técnicas

- O evento `purchase` deve vir de confirmação confiável do backend, não apenas de uma página visitada.
- Usar o mesmo `event_id` para deduplicar Pixel/CAPI ou navegador/servidor.
- Nunca enviar nome, e-mail ou telefone em texto puro a GA4, Google Ads ou Meta.
- Vincular UTMs e IDs de clique ao registro apenas com aviso e base de tratamento adequados.
- Respeitar consentimento antes de tags não essenciais e configurar Consent Mode conforme a solução aprovada.
- Definir a moeda real de cada transação; não converter silenciosamente US$ em €.
- Registrar reembolsos/cancelamentos no painel para calcular receita líquida.

## Status de integração

- GA4/GTM de produção: **pendente de acesso**.
- Google Ads conversions: **bloqueado até validação da conta/política**.
- Meta Pixel/CAPI: **bloqueado até validação e consentimento**.
- Eventos internos de cadastro, checkout e compra: **pendentes de acesso ao produto**.
- `dataLayer` da landing: **verificado localmente**.
