import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export function releasePlan(includeBonus = false) {
  return [
    { route: 'profissional', source: 'paginas-campanha/01-autoridade-profissional/dist', publish: true },
    { route: 'liberdade', source: 'paginas-campanha/02-liberdade-financeira/dist', publish: true },
    { route: 'bonus', source: 'paginas-campanha/03-urgencia-bonus/dist', publish: includeBonus },
    { route: 'educatie', source: 'paginas-campanha/04-educacao-premium/dist', publish: true },
  ]
}

export async function packageCampaignRelease({ includeBonus = process.env.INCLUDE_BONUS === 'true' } = {}) {
  const target = resolve(root, 'release', 'campanha')
  if (!target.startsWith(resolve(root, 'release'))) throw new Error('Destino de release inválido')
  await rm(target, { recursive: true, force: true })
  await mkdir(target, { recursive: true })

  for (const item of releasePlan(includeBonus)) {
    if (!item.publish) continue
    await cp(resolve(root, item.source), resolve(target, item.route), { recursive: true })
  }

  await writeFile(resolve(target, 'index.html'), '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/profissional/"><title>DayTradeDeal</title><a href="/profissional/">Continuar</a>\n')
  await writeFile(resolve(target, 'robots.txt'), 'User-agent: *\nDisallow: /bonus/\nDisallow: /educatie/\n')
  await writeFile(resolve(target, '.htaccess'), [
    'RewriteEngine On',
    'RewriteRule ^$ /profissional/ [R=302,L]',
    ...(includeBonus ? [] : ['RewriteRule ^bonus(?:/.*)?$ /profissional/ [R=302,L]']),
    '',
  ].join('\n'))
  return { target, published: releasePlan(includeBonus).filter((item) => item.publish).map((item) => item.route) }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await packageCampaignRelease()
  console.log(`Release pronta em ${result.target}: ${result.published.join(', ')}`)
}
