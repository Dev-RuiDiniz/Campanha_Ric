import express from 'express'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export function frontendDistPath(serverModuleUrl) {
  return fileURLToPath(new URL('../dist/', serverModuleUrl))
}

export function attachFrontend(app, distPath, { production = false } = {}) {
  app.use(express.static(distPath, { index: false, maxAge: production ? '1h' : 0 }))
  app.get(/^\/(?!api(?:\/|$)).*/, (_request, response) => {
    response.sendFile(resolve(distPath, 'index.html'), { dotfiles: 'allow' })
  })
}
