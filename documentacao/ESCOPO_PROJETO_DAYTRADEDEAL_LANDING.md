# Escopo do projeto — campanha DayTradeDeal

**Arcane Tecnologia · aquisição, landing e mensuração**  
Mercado inicial: Países Baixos  
Idioma da campanha: holandês  
Investimento de mídia do piloto: € 2.000

## 1. Objetivo comercial

Validar uma rota de aquisição mensurável para a DayTradeDeal, levando usuários com intenção compatível a uma página específica da oferta PRO e, depois, ao cadastro oficial. O projeto deve permitir identificar campanha, anúncio, visita, escolha do desafio, avanço no cadastro, checkout e compra.

## 2. Produto principal da primeira campanha

| Item | Oferta usada na landing |
|---|---|
| Challenge | PRO |
| Conta nominal | US$ 50.000 |
| Taxa publicada | US$ 330 |
| Estrutura | 2 fases |
| Metas publicadas | 8% e 5% |
| Perda total máxima publicada | 10% |
| Limite diário publicado | 5% |
| Plataforma publicada | MT5 |
| Divisão de lucro publicada | até 90%, sujeita aos termos oficiais |

Antes da veiculação, preço, regras e termos devem ser reconfirmados pelo responsável da DayTradeDeal. A landing não promete aprovação, conta financiada, lucro ou pagamento.

## 3. Público inicial

- Residentes nos Países Baixos, maiores de idade e legalmente elegíveis.
- Pessoas que já pesquisam por prop trading, funded account, trading challenge, MT5 e comparação de desafios.
- Traders com experiência suficiente para compreender drawdown, metas de avaliação e risco.
- Exclusão sugerida: menores, públicos sem elegibilidade territorial, clientes já convertidos e listas de bloqueio.

Não será usada segmentação que implique renda, situação financeira vulnerável ou resultado garantido. Influenciadores ou celebridades só podem entrar em uma fase posterior, com contrato, autorização de uso de imagem, identificação de publicidade, roteiro aprovado e revisão jurídica.

## 4. Funil proposto

1. **Anúncio:** intenção explícita e mensagem educativa/comparativa.
2. **Landing NL:** oferta PRO, preço, regras, riscos, comparação e perguntas frequentes.
3. **CTA principal:** saída registrada para o cadastro oficial `/register`.
4. **Cadastro oficial:** início e conclusão identificados por evento e identificador de campanha.
5. **Checkout:** início do pagamento, sem dados financeiros na landing.
6. **Compra:** confirmação no backend, deduplicada e enviada às plataformas apenas com consentimento e base técnica apropriada.
7. **Otimização:** análise por canal, campanha, criativo, dispositivo e etapa do funil.

O CTA secundário abre um formulário demonstrativo. Nesta versão ele valida os campos localmente, mas não transmite nem guarda dados.

## 5. Entregas incluídas

- Captura autorizada das páginas e assets públicos próprios encontrados no site.
- Traduções públicas em holandês e inglês extraídas do frontend.
- Landing demonstrativa em holandês, responsiva e acessível.
- CTA real para `https://www.daytradedeal.com/register`.
- Formulário demonstrativo de interesse, sem transmissão.
- Camada `dataLayer` com eventos da landing.
- Plano de campanha e investimento inicial de € 2.000.
- Mapa de mensuração GA4, Google Ads e Meta.
- Inventário técnico e registro de exclusões/limitações.
- Testes automatizados e relatório de QA.

## 6. Fora do escopo desta demonstração

- Backend, CRM, disparo de e-mail ou armazenamento de leads.
- Alterações no cadastro, checkout ou área autenticada da DayTradeDeal.
- Instalação efetiva de tags nas propriedades do cliente sem acesso.
- Upload e ativação de campanhas antes da aprovação de compliance.
- Parecer jurídico, obtenção de licença ou garantia de aprovação das plataformas.
- Conteúdo de AD.nl/DPG Media e assets de terceiros não pertencentes ao domínio.

## 7. Dependências do cliente

- Razão social, endereço, países atendidos e entidade que recebe o pagamento.
- Classificação jurídica da oferta e parecer aplicável aos Países Baixos.
- Termos, política de privacidade, KYC, reembolso e avisos de risco vigentes.
- Confirmação formal de preços e regras.
- Acesso administrativo a GA4, GTM, Google Ads, Meta Business Manager e backend/checkout.
- Contas de anúncio verificadas e elegíveis para a categoria.
- Consent mode/cookie banner compatível com a configuração aprovada.

## 8. Estado de conformidade

| Componente | Estado | Condição para liberar |
|---|---|---|
| Landing demonstrativa | Verificado | Conteúdo e funcionamento revisados |
| Mensuração local da landing | Verificado | Eventos disponíveis no `dataLayer` |
| Google Ads | Bloqueado | Verificação da entidade, política financeira e conta |
| Meta Ads | Bloqueado | Verificação comercial, política financeira e conta |
| Eventos de cadastro/checkout/compra | Pendente | Acesso e integração com aplicação oficial |
| Influenciadores/celebridades | Bloqueado | Contrato, disclosures, direitos e revisão jurídica |
| Publicação da landing | Pendente | Aprovação final do cliente e domínio de produção |

## 9. Critérios de aceite

- A oferta, o público, o destino e o risco estão claros.
- Há apenas um `h1`, CTAs funcionais e aviso de risco visível.
- O CTA principal aponta para o cadastro oficial.
- O formulário demonstrativo valida nome, e-mail, conta e consentimento sem transmitir dados.
- O funil e seus eventos estão documentados de ponta a ponta.
- Valores e condições não são apresentados como promessa de resultado.
- O pacote passa nos testes automatizados e na revisão visual.

## 10. Resultado esperado do piloto

O piloto não tem como objetivo provar escala em 30 dias. Ele deve estabelecer o custo de uma visita qualificada, a taxa de saída para cadastro, a taxa de conclusão do cadastro e, quando a integração estiver pronta, o custo por compra. A decisão de escalar será tomada com base em dados reais e margem/LTV confirmados.
