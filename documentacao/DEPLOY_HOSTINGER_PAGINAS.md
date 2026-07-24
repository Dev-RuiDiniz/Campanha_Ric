# Publicação das páginas na Hostinger

## Pré-requisitos

- Node.js 20 ou superior;
- pnpm 10;
- acesso ao Gerenciador de Arquivos ou FTP da Hostinger;
- domínio ou subdomínio definido para cada variante.

## Gerar os arquivos

Na raiz do repositório:

```bash
pnpm install
pnpm build
```

Cada projeto criará uma pasta `dist/`:

```text
paginas-campanha/01-autoridade-profissional/dist/
paginas-campanha/02-liberdade-financeira/dist/
paginas-campanha/03-urgencia-bonus/dist/
```

## Publicar

1. Abra o Gerenciador de Arquivos da Hostinger.
2. Entre no diretório do domínio ou subdomínio desejado.
3. Remova apenas os arquivos da versão anterior que serão substituídos.
4. Envie **o conteúdo interno** da pasta `dist/`, incluindo `index.html` e `assets/`.
5. Confirme que `index.html` está diretamente na raiz pública do domínio.
6. Limpe o cache da Hostinger/CDN, se estiver ativo.

Não envie `src/`, `node_modules/`, `package.json` ou a própria pasta `dist` como nível adicional.

## Estratégia recomendada

Publique cada variante em um subdomínio ou caminho independente:

| Variante | Exemplo |
| --- | --- |
| Autoridade profissional | `campanha.exemplo.com/profissional/` |
| Liberdade financeira | `campanha.exemplo.com/liberdade/` |
| Urgência e bônus | `campanha.exemplo.com/bonus/` |

Caso a Hostinger publique cada variante na raiz de um subdomínio, o build atual pode ser usado diretamente. Para hospedagem em subpastas, valide a configuração `base` do Vite antes do build.

## Checklist pós-publicação

- página responde com HTTPS;
- nenhuma imagem retorna 404;
- menu móvel abre e fecha;
- não existe rolagem horizontal em 375 px;
- CTAs abrem `https://www.daytradedeal.com/`;
- metadados e título estão corretos;
- aviso de risco está visível;
- ferramentas de analytics usam IDs da campanha correta;
- cache foi limpo após a atualização.

## Reversão

Antes de substituir uma versão em produção, baixe um ZIP do diretório atual. Se houver problema, restaure esse pacote e limpe novamente o cache.
