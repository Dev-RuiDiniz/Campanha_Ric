# Contribuição

## Fluxo

1. Crie uma branch a partir de `main`.
2. Faça alterações em apenas uma variante por vez sempre que possível.
3. Execute `pnpm build`.
4. Revise a página em desktop e celular.
5. Abra um pull request com objetivo, variante afetada e evidências de validação.

## Convenções

- Commits em formato objetivo, por exemplo: `feat: adiciona variante de urgência e bônus`.
- Não versionar `node_modules/`, `dist/`, ZIPs ou capturas temporárias.
- Manter assets utilizados dentro da pasta da própria página.
- Preservar textos em holandês nas interfaces e documentação técnica em português.
- Não inserir tokens, senhas, IDs privados ou credenciais no código.

## Critérios mínimos para PR

- build concluído sem erros;
- ausência de erros no console;
- CTAs verificados;
- imagens com texto alternativo;
- layout testado em 375 px e 1440 px;
- oferta, bônus e aviso de risco revisados;
- documentação atualizada quando a estrutura ou publicação mudar.
