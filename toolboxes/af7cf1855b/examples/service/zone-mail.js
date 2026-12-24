import { LogLevel, WorkerMailer } from 'worker-mailer';

export async function sendThroughZone(env, message) {
  await WorkerMailer.send({
    host: 'smtp.zone.eu',
    port: 465,
    secure: true,
    credentials: { username: env.EMAIL_FROM, password: env.ZONE_SMTP_PASSWORD },
    authType: ['plain', 'login'],
    logLevel: LogLevel.NONE,
    socketTimeoutMs: 8_000,
    responseTimeoutMs: 8_000
  }, {
    ...message,
    ...(env.EMAIL_REPLY_TO && { reply: env.EMAIL_REPLY_TO })
  });
}
