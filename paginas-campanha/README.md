# Landing pages da campanha DayTradeDeal

Esta pasta reúne quatro páginas React independentes para campanhas destinadas principalmente a pessoas de 40 a 60 anos nos Países Baixos e na Bélgica. Todas usam textos em holandês, são responsivas e preservam UTMs e IDs de clique quando há CTA comercial.

Destino comercial padrão: `https://www.daytradedeal.com/register`.

## Variantes

| Página | Conceito | Direção visual | Argumento principal |
| --- | --- | --- | --- |
| `01-autoridade-profissional` | Confiança e profissionalismo | Azul-marinho, azul e laranja | Plataforma acessível e jornada de investimento |
| `02-liberdade-financeira` | Liberdade, viagens e qualidade de vida | Tons claros, azul e laranja | Flexibilidade, treinamento e possibilidade de começar |
| `03-urgencia-bonus` | Ação imediata e custo do adiamento | Vermelho-sinal, azul-marinho e amarelo | Bônus promocional de €800 e início a partir de €200 |
| `04-educacao-premium` | Educação e leitura consciente de risco | Editorial premium | Marktwijs, conteúdo educacional para NL/BE |

## Desenvolvimento

Na raiz do repositório:

```bash
pnpm install
pnpm dev:autoridade
pnpm dev:liberdade
pnpm dev:urgencia
pnpm dev:educatie
```

Cada comando inicia uma página por vez. Também é possível entrar na pasta desejada e usar `pnpm dev`.

## Build

Para compilar todas as páginas:

```bash
pnpm build
```

O resultado de cada variante será gerado em sua própria pasta `dist/`.

Para gerar o pacote publicável em `release/campanha/`:

```bash
pnpm release:campanha
```

O pacote publica `/profissional/`, `/liberdade/` e `/educatie/`, redireciona a raiz para `/profissional/` e bloqueia `/bonus/`. Use `INCLUDE_BONUS=true` somente depois de aprovação jurídica registrada.

## Regras de campanha

- Não há formulários ou armazenamento de dados pessoais nestas páginas.
- Não há promessas de retorno ou garantia de ganhos.
- A terceira página usa urgência editorial, sem cronômetro ou escassez falsa.
- O bônus é apresentado como capital promocional sujeito às condições vigentes.
- A variante `/educatie/` é educacional; para Bélgica, mantém a experiência sem referência comercial externa.
- As imagens são assets originais do projeto, comprimidas em WebP.
- Antes de ativar tráfego pago, o texto jurídico e as condições comerciais devem ser validados pela operação responsável.

Consulte também:

- [`documentacao/PAGINAS_CAMPANHA_REACT.md`](../documentacao/PAGINAS_CAMPANHA_REACT.md)
- [`documentacao/DEPLOY_HOSTINGER_PAGINAS.md`](../documentacao/DEPLOY_HOSTINGER_PAGINAS.md)
