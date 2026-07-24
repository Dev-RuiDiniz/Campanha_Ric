# QA das três landing pages React

Data: 24 de julho de 2026

## Escopo

- `paginas-campanha/01-autoridade-profissional`
- `paginas-campanha/02-liberdade-financeira`
- `paginas-campanha/03-urgencia-bonus`

## Build

Comando:

```bash
pnpm build
```

Resultado: as três variantes foram compiladas com Vite sem erros. Cada projeto gerou seu próprio diretório `dist/`.

## Testes do repositório

```bash
python -m unittest discover -s tests -v
node --test tests/landing.test.mjs
```

Resultados:

- 10 testes Python aprovados;
- 3 testes Node aprovados;
- nenhuma falha.

## Verificação visual executada

As páginas foram revisadas durante a criação em:

- desktop: 1440 × 1000;
- celular: 375 × 812.

Itens verificados:

- carregamento dos assets locais;
- ausência de rolagem horizontal;
- funcionamento do menu móvel;
- CTA móvel fixo;
- links comerciais direcionados para `https://www.daytradedeal.com/`;
- textos alternativos nas imagens;
- aviso de risco;
- responsividade das seções;
- ausência de erros no console na variante 03 após o build final.

## Observações

- As pastas `dist/` são artefatos de build e não são versionadas.
- As imagens WebP utilizadas pelas páginas são versionadas em `src/assets/`.
- A oferta e as condições do bônus devem ser reconfirmadas antes de cada campanha.
