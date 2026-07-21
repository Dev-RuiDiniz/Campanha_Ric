# Inventário da captura pública

## Resumo

Captura realizada em 21 de julho de 2026 sobre o domínio público `www.daytradedeal.com`, com autorização informada pelo cliente para esta demonstração.

| Resultado | Quantidade |
|---|---:|
| Assets/páginas baixados | 31 |
| Páginas EN com HTML-base NL | 5 |
| Dependências externas não empacotadas | 9 |
| Recurso oficial não encontrado | 1 |
| Rotas privadas/transacionais excluídas | 7 |
| Total de registros no CSV | 53 |

O inventário linha a linha está em `site-publico/inventario-de-conteudo.csv`.

## Páginas públicas capturadas

- Página inicial.
- Mercados (`/markten`).
- Termos (`/terms`).
- Privacidade (`/privacy`).
- Cookies (`/cookies`).

As mesmas rotas foram registradas nos diretórios NL e EN. O servidor responde com HTML-base em holandês, e a seleção de inglês é aplicada pelo JavaScript do site. Para tornar o conteúdo auditável, foram extraídos 96 textos oficiais em cada idioma para `nl/translations.json` e `en/translations.json`.

## Assets próprios

Foram armazenados os chunks JavaScript/CSS referenciados, ícone SVG, ícone PNG e manifest do site. Os nomes locais usam hash para evitar colisões.

## Limitações registradas

- `https://daytradedeal.com/og.png` retornou HTTP 404 na data da captura.
- ApexCharts e ícones de criptomoedas foram referenciados por CDN externa e não foram incorporados.
- O snapshot não é um espelho funcional do backend; é uma preservação técnica de conteúdo público.
- Rotas `/login`, `/register`, `/checkout`, `/account`, `/api`, `/dashboard` e `/storten` foram excluídas.
- Não houve tentativa de burlar autenticação, copiar dados privados ou executar pagamentos.
- O material do AD.nl/DPG Media não foi incluído.

## Uso recomendado

Use `site-publico` como referência de conteúdo e auditoria. Use `landing-demo` como artefato da campanha. Antes da produção, valide novamente valores, termos, riscos e disponibilidade do produto no site oficial.
