# Documentação das landing pages React

## Objetivo

As quatro páginas foram criadas para testar diferentes ângulos de comunicação com o mesmo público central:

- homens e mulheres entre 40 e 60 anos;
- residentes nos Países Baixos ou na Bélgica;
- pessoas com capacidade de aporte;
- curiosos sobre investimentos ou usuários de plataformas de cripto e trading;
- idioma principal: holandês.

Cada página é um projeto Vite + React independente. Isso permite publicar, medir e atualizar uma variante sem afetar as demais.

## Arquitetura

```text
paginas-campanha/
├── 01-autoridade-profissional/
│   ├── index.html
│   ├── package.json
│   └── src/
├── 02-liberdade-financeira/
│   ├── index.html
│   ├── package.json
│   └── src/
├── 03-urgencia-bonus/
│   ├── index.html
│   ├── package.json
│   └── src/
└── 04-educacao-premium/
    ├── index.html
    ├── package.json
    └── src/
```

Em cada página:

- `src/App.jsx`: estrutura, textos e links;
- `src/styles.css`: tokens visuais, responsividade e estados de interação;
- `src/assets/`: imagens locais otimizadas;
- `index.html`: metadados da página;
- `package.json`: scripts e dependências.

## Página 01 — autoridade profissional

### Posicionamento

Apresenta a plataforma como uma entrada profissional, clara e acessível para quem deseja conhecer trading e ativos digitais.

### Hierarquia de mensagem

1. proposta de começo acompanhado;
2. confiança e facilidade de uso;
3. benefícios e funcionamento;
4. orientação para o próximo passo;
5. aviso de risco.

### Direção visual

Visual escuro e institucional, com azul-marinho predominante e laranja como cor de ação.

## Página 02 — liberdade financeira

### Posicionamento

Relaciona o aprendizado financeiro à liberdade de escolha, viagens, flexibilidade de rotina e possibilidade de trabalhar de diferentes lugares.

### Hierarquia de mensagem

1. desejo de liberdade e qualidade de vida;
2. flexibilidade da experiência digital;
3. treinamento e facilidade de início;
4. bônus promocional;
5. responsabilidade e risco.

### Direção visual

Paleta mais clara, fotografia de viagem e trabalho remoto, com linguagem emocional e otimista.

## Página 03 — urgência e bônus

### Posicionamento

Convida o visitante a parar de adiar a decisão. O bônus promocional é o principal elemento comercial acima da dobra.

### Hierarquia de mensagem

1. ação imediata;
2. início a partir de €200 e possível bônus de €800;
3. custo de continuar adiando aprendizado e experiência;
4. treinamento e início em três etapas;
5. esclarecimento de condições e riscos.

### Direção visual

Vermelho-sinal, azul-marinho, branco e amarelo. A estética usa faixas editoriais, tipografia condensada e alto contraste.

### Limites de comunicação

Para manter credibilidade e reduzir risco regulatório:

- não existe cronômetro fictício;
- não são informadas vagas limitadas sem fonte real;
- a página não promete transformação de vida ou retorno financeiro;
- “movimento diário” não é apresentado como “lucro diário”;
- o bônus é descrito como promocional, sujeito às condições atuais e não imediatamente sacável.

## Página 04 — educação premium

### Posicionamento

Apresenta uma experiência educacional Marktwijs sobre cripto, CFD, margem, alavancagem e risco. A página é desenhada para leitura consciente antes de qualquer decisão financeira.

### Hierarquia de mensagem

1. educação antes de decisão;
2. conceitos essenciais sem hype;
3. comparação entre posse de cripto e exposição via CFD;
4. riscos de alavancagem, margem, custos e contraparte;
5. avisos regulatórios e ausência de aconselhamento personalizado.

### Direção visual

Editorial premium, com foco em legibilidade, fontes generosas e conteúdo estruturado para leitura calma.

### Regras comerciais

- a variante é publicada em `/educatie/`;
- a experiência da Bélgica permanece educacional e sem referência comercial externa;
- não há promessa de retorno, sinal de compra/venda ou aconselhamento personalizado;
- o painel usa `educatie` como variante padrão para acompanhar esta campanha.

## CTAs e navegação

Os botões comerciais das variantes com CTA comercial usam o mesmo destino:

`https://www.daytradedeal.com/`

Links de navegação interna apenas deslocam o visitante para seções da própria página.

Se o endereço oficial de cadastro mudar, atualize a constante de destino no respectivo `App.jsx` e valide todos os links antes do deploy.

## Responsividade e acessibilidade

As páginas incluem:

- layouts adaptados para desktop, tablet e celular;
- áreas de toque adequadas para o público-alvo;
- foco visível para navegação por teclado;
- textos alternativos em imagens relevantes;
- hierarquia semântica de títulos;
- respeito a `prefers-reduced-motion`;
- CTA fixo no celular, sem ocultar o conteúdo final;
- prevenção de rolagem horizontal.

## Assets

As imagens das quatro páginas ficam dentro de cada projeto e são versionadas em WebP. Nenhuma página depende de caminhos locais fora do repositório.

## Manutenção

Antes de publicar uma alteração:

1. revisar os textos em holandês;
2. confirmar a oferta e as condições do bônus;
3. executar o build da página;
4. testar 375 px e 1440 px;
5. conferir console, imagens e destino de todos os CTAs;
6. validar o aviso de risco com a operação responsável.
