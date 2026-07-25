# Deploy do painel e da campanha no VPS

## Gate 0 — confirmar o plano Hostinger

Este projeto exige um VPS, não hospedagem compartilhada. Antes de publicar, confirme:

```bash
id
sudo -n true
node --version
psql --version
systemctl --version
```

O esperado é acesso administrativo, Node.js 20+, PostgreSQL 15+ e `systemd`. Também devem estar disponíveis DNS, portas 80/443, SMTP de saída e espaço para backups.

## Preparação

1. Crie o usuário de serviço `daytradedeal`, o banco e `/opt/daytradedeal`.
2. Execute `pnpm install --frozen-lockfile`, `pnpm test` e `pnpm build`.
3. Copie `painel-campanha` para `/opt/daytradedeal/painel-campanha`.
4. Rode `pnpm release:campanha` e copie `release/campanha/` para `/var/www/daytradedeal-campanha`.
5. Crie `/etc/daytradedeal/painel.env` a partir de `painel-campanha/.env.example`, com permissão `600`.

Não versione segredos. O refresh token do Google deve ter acesso somente de leitura. A API de vendas deve devolver agregados por data, variante, origem, mídia, campanha e dispositivo.

## Serviços e HTTPS

Copie os arquivos de `deploy/systemd`, `deploy/nginx` e `deploy/logrotate` para os diretórios equivalentes:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now daytradedeal-dashboard
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d painel.daytradedeal.com -d campanha.daytradedeal.com
curl -fsS https://painel.daytradedeal.com/api/health
```

O firewall deve liberar apenas SSH, HTTP e HTTPS. O PostgreSQL deve escutar somente em `127.0.0.1` ou rede privada.

## Backup e agendamento

Salve a URL do banco em `/etc/daytradedeal/database-url` com permissão `600`. Instale `deploy/scripts/backup-postgres.sh` em `/usr/local/sbin/` e agende:

```cron
20 2 * * * root /usr/local/sbin/backup-postgres.sh
```

Teste a restauração de um `.dump` antes da produção.

## Homologação e gate de produção

1. Configure primeiro subdomínios de homologação.
2. Rode uma sincronização completa e compare um período conhecido com Google Ads, GA4 e vendas.
3. Navegue com UTMs, clique no cadastro e conclua uma compra de teste.
4. Confirme funil, atribuição e ausência de dados pessoais nas tabelas.
5. Confirme um alerta SMTP e restaure um backup.
6. Só então aponte os DNS de produção.

`/bonus/` permanece redirecionada e fora do pacote padrão. Apenas aprovação jurídica explícita autoriza `INCLUDE_BONUS=true pnpm release:campanha` e a remoção do bloqueio no Nginx.

## Operação diária

- Sincronização automática: 06:15 em `Europe/Amsterdam`.
- Falha de sincronização preserva o último dado e sinaliza a fonte.
- Logs: `/var/log/daytradedeal/`.
- Processo: `systemctl status daytradedeal-dashboard`.
- Logs recentes: `journalctl -u daytradedeal-dashboard --since today`.
