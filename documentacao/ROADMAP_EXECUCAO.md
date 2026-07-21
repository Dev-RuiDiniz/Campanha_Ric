# Roadmap de execução — DayTradeDeal

**Base de planejamento:** início após pagamento, acessos e documentação mínima.  
**Prazo de publicação estimado:** 5 a 10 dias úteis se as contas e a oferta estiverem aptas. Aprovações de plataformas ou validações jurídicas podem ampliar esse prazo.

## Fase 0 — desbloqueio e conformidade (D0 a D2)

- Confirmar entidade anunciante, países, produto, fluxo financeiro e documentação.
- Validar preço e regras da oferta PRO de US$ 50.000.
- Conferir domínio, termos, privacidade, cookies, risco, KYC e reembolso.
- Revisar elegibilidade de Google Ads e Meta Ads para o produto e a região.
- Classificar cada canal como `verificado`, `pendente` ou `bloqueado`.

**Saída:** checklist assinado e lista de bloqueios. Nenhuma campanha é ativada com canal bloqueado.

## Fase 1 — instrumentação (D1 a D4)

- Definir UTMs e IDs de clique.
- Configurar GA4/GTM e consentimento no domínio aprovado.
- Implementar eventos na landing e no cadastro/checkout oficiais.
- Configurar Google Ads e Meta Pixel/CAPI, quando autorizados.
- Deduplicar compra entre navegador e servidor.
- Testar DebugView, Tag Assistant, Events Manager e logs do backend.

**Saída:** mapa de eventos com evidências e compra de teste, se o ambiente permitir.

## Fase 2 — página e criativos (D2 a D6)

- Ajustar a landing demonstrativa com revisão do cliente.
- Confirmar a versão final em holandês e revisar inglês institucional.
- Preparar anúncios do ângulo principal: comparação clara do PRO Challenge.
- Preparar variações: regras para traders experientes e processo até a avaliação.
- Revisar todos os textos para risco, transparência e políticas.

**Saída:** landing e matriz de anúncios aprovadas.

## Fase 3 — configuração e QA (D5 a D8)

- Criar campanhas, grupos, públicos, negativas, orçamento e UTMs.
- Validar domínio, conversões, pagamentos, limites e acessos.
- Testar desktop/mobile, formulário, CTAs e eventos.
- Enviar para revisão da plataforma somente após aprovação do responsável.

**Saída:** campanhas prontas ou em análise.

## Fase 4 — lançamento controlado (D7 a D10)

- Ativar primeiro o canal liberado com maior intenção.
- Limitar orçamento diário e localização aos Países Baixos.
- Monitorar reprovações, termos de busca, cliques inválidos, erros de página e eventos.
- Não tomar decisões estruturais nas primeiras horas, salvo risco, erro ou desperdício evidente.

**Saída:** tráfego real e primeira leitura de qualidade em 48–72 horas.

## Fase 5 — aprendizagem do piloto (dias 11 a 30)

- Revisão rápida a cada 2–3 dias na primeira semana.
- Negativar buscas irrelevantes e redistribuir orçamento.
- Pausar criativos com baixo CTR ou mensagem inadequada.
- Testar uma variável por vez: título, argumento ou ordem das informações.
- Analisar microconversões até haver volume de compras suficiente.
- Fechar o mês com decisão: corrigir, manter ou escalar.

## Cadência de resultados

- **Primeiros sinais:** impressões, cliques e sessões em 24–72 horas após aprovação.
- **Primeiros avanços de funil:** normalmente na primeira semana, sem garantia de compra.
- **Leitura inicial útil:** 2 semanas, desde que haja volume e rastreamento íntegro.
- **Conclusão do piloto:** 30 dias; volume pequeno exige mais tempo para conclusões estatísticas.

## Gate de escala

Escalar somente quando:

- compras estiverem atribuídas e deduplicadas;
- o CAC estiver abaixo do teto definido por margem e LTV;
- não houver reprovação recorrente ou risco jurídico;
- a landing mantiver taxa de saída para cadastro aceitável;
- houver capacidade operacional para atender novos clientes.
