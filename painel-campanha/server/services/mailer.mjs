import nodemailer from 'nodemailer'

export function createMailer(config) {
  if (!config.host || !config.user || !config.password || !config.from) return null
  const transport = nodemailer.createTransport({
    host: config.host,
    port: Number(config.port || 465),
    secure: Number(config.port || 465) === 465,
    auth: { user: config.user, pass: config.password },
  })
  const send = ({ to, subject, text }) => transport.sendMail({ from: config.from, to, subject, text })
  return {
    sendPasswordReset({ to, token }) {
      const url = new URL('/reset-password', config.publicUrl)
      url.searchParams.set('token', token)
      return send({
        to,
        subject: 'Redefinição de acesso — DayTradeDeal',
        text: `Use este link em até 30 minutos para redefinir sua senha: ${url}`,
      })
    },
    sendCriticalAlert({ to, title, message }) {
      return send({ to, subject: `[Atenção] ${title}`, text: message })
    },
  }
}
