/// <reference path="./cloudflare-email.d.ts" />
// POST /api/contact: 200 {ok:true} o 303 ?sent=1 (éxito y honeypot).
// 400 invalid (validación: fields: string[] con "name", "email" o "message").
// El cliente cuenta puntos de código tras recortar con trim(): name 1–100, message 10–5000.
// 403 forbidden (Origin no permitido) o captcha (token rechazado, action o hostname ausente o inválido).
// 413 too_large; 415 unsupported; 405 para otros métodos (Allow: POST).
// 502 verify_failed (error del servicio Siteverify o respuesta inválida) o send_failed (fallo de envío).
// 503 not_configured (TURNSTILE_SECRET ausente o rechazado por Siteverify).
// Los clientes JSON reciben el código de error en el cuerpo.
// Los formularios sin JS reciben 303; too_large y unsupported se redirigen como invalid.
import { EmailMessage } from 'cloudflare:email';

// Interfaces mínimas de los bindings disponibles en el Worker.
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  EMAIL: { send(message: EmailMessage): Promise<unknown> };
  TURNSTILE_SECRET?: string;
}

const sender = 'contact-form@miguelramos-cabrera.com';
const recipient = 'miguelramoscabrera12@gmail.com';
const encoder = new TextEncoder();
const maxBodyBytes = 16_384;
const errorStatus = {
  invalid: 400,
  forbidden: 403,
  captcha: 403,
  too_large: 413,
  unsupported: 415,
  verify_failed: 502,
  send_failed: 502,
  not_configured: 503,
};
const localPartPattern = /^[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+)*$/i;
const domainLabelPattern = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;
type ContactField = 'name' | 'email' | 'message';

// El mismo resultado sirve para clientes JSON y formularios sin JavaScript.
function respond(request: Request, error?: keyof typeof errorStatus, fields?: ContactField[]): Response {
  if (request.headers.get('Accept')?.toLowerCase().includes('application/json')) {
    return error
      ? Response.json({ ok: false, error, fields }, { status: errorStatus[error] })
      : Response.json({ ok: true });
  }

  const redirectError = error === 'unsupported' || error === 'too_large' ? 'invalid' : error;
  return new Response(null, {
    status: 303,
    headers: { Location: redirectError ? '/contact/?error=' + redirectError : '/contact/?sent=1' },
  });
}

function allowedHostname(hostname: string): boolean {
  return hostname === 'miguelramos-cabrera.com' ||
    hostname === 'www.miguelramos-cabrera.com' ||
    hostname.endsWith('.workers.dev');
}

function allowedOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    if (url.protocol === 'https:') {
      return origin.toLowerCase() === url.origin &&
        allowedHostname(url.hostname) && (!url.port || url.hostname.endsWith('.workers.dev'));
    }
    return url.protocol === 'http:' &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1') &&
      /^http:\/\/(?:localhost|127\.0\.0\.1)(?::[0-9]+)?$/i.test(origin);
  } catch {
    return false;
  }
}

function validEmail(email: string): boolean {
  const [local, domain, extra] = email.split('@');
  if (email.length > 254 || !local || local.length > 64 || !domain ||
      extra !== undefined || !localPartPattern.test(local)) return false;

  const labels = domain.split('.');
  return labels.length >= 2 && (labels[labels.length - 1]?.length ?? 0) >= 2 &&
    labels.every((label) => domainLabelPattern.test(label));
}

// Distingue el rechazo del token de un fallo de Siteverify.
async function verifyTurnstile(
  request: Request, secret: string, token: string,
): Promise<'captcha' | 'verify_failed' | 'not_configured' | undefined> {
  if (!token || token.length > 2048) return 'captcha';

  const body = new URLSearchParams({ secret, response: token });
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.set('remoteip', ip);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: controller.signal,
    });
    if (!response.ok) {
      // Siteverify responde 400 con error-codes (p. ej. invalid-input-secret): leerlos antes de rendirse.
      const failure = await response.json().catch(() => null) as { 'error-codes'?: unknown } | null;
      const failureCodes = Array.isArray(failure?.['error-codes']) ? failure['error-codes'] : [];
      console.error('siteverify http status:', response.status, JSON.stringify(failureCodes));
      if (failureCodes.includes('missing-input-secret') || failureCodes.includes('invalid-input-secret')) {
        return 'not_configured';
      }
      if (failureCodes.includes('invalid-input-response') || failureCodes.includes('timeout-or-duplicate')) {
        return 'captcha';
      }
      return 'verify_failed';
    }
    const result = await response.json() as {
      success?: unknown;
      action?: unknown;
      hostname?: unknown;
      'error-codes'?: unknown;
    } | null;
    if (!result || typeof result !== 'object' || Array.isArray(result) ||
        typeof result.success !== 'boolean') {
      console.error('siteverify invalid response');
      return 'verify_failed';
    }
    if (!result.success) {
      const codes = result['error-codes'];
      console.error('siteverify rejected:', JSON.stringify(codes));
      if (Array.isArray(codes)) {
        if (codes.includes('missing-input-secret') || codes.includes('invalid-input-secret')) return 'not_configured';
        if (codes.includes('internal-error') || codes.includes('bad-request')) return 'verify_failed';
      }
      return 'captcha';
    }
    if (/^[123]x0000000000000000000000000000000AA$/.test(secret)) return undefined;
    if (result.action !== 'contact') return 'captcha';
    if (typeof result.hostname !== 'string' || !allowedHostname(result.hostname)) return 'captcha';
    return undefined;
  } catch (error) {
    console.error('siteverify exception:', error instanceof Error ? error.message : 'unknown');
    return 'verify_failed';
  } finally {
    clearTimeout(timer);
  }
}

function encodeBase64(value: string): string {
  return btoa(String.fromCharCode(...encoder.encode(value)));
}

// Divide el asunto en palabras RFC 2047 de hasta 75 caracteres sin cortar caracteres UTF-8.
function encodeSubject(subject: string): string {
  if (/^[\x20-\x7e]+$/.test(subject)) {
    let header = 'Subject:';
    let lineLength = header.length;
    for (const part of (' ' + subject).split(/(?= )/)) {
      if (lineLength + part.length > 78) {
        header += '\r\n';
        lineLength = 0;
      }
      header += part;
      lineLength += part.length;
    }
    return header;
  }

  const words: string[] = [];
  let chunk = '';
  let chunkBytes = 0;
  for (const character of subject) {
    const bytes = encoder.encode(character).length;
    // La primera palabra comparte línea con «Subject: ».
    if (chunkBytes + bytes > (words.length === 0 ? 39 : 45)) {
      words.push('=?UTF-8?B?' + encodeBase64(chunk) + '?=');
      chunk = '';
      chunkBytes = 0;
    }
    chunk += character;
    chunkBytes += bytes;
  }
  words.push('=?UTF-8?B?' + encodeBase64(chunk) + '?=');
  return 'Subject: ' + words.join('\r\n ');
}

// Construye el MIME con CRLF y líneas Base64 de hasta 76 caracteres.
function createEmail(name: string, email: string, message: string): EmailMessage {
  const body = `Name: ${name}\nEmail: ${email}\n\n${message}`.replace(/\r\n|\r|\n/g, '\r\n');
  const encodedBody = encodeBase64(body).match(/.{1,76}/g)?.join('\r\n');
  const raw = [
    `From: Portfolio contact <${sender}>`,
    `To: ${recipient}`,
    email.length + 'Reply-To: '.length <= 78 ? `Reply-To: ${email}` : `Reply-To:\r\n ${email}`,
    encodeSubject(`Portfolio contact: ${name}`),
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${crypto.randomUUID()}@miguelramos-cabrera.com>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    encodedBody,
    '',
  ].join('\r\n');
  return new EmailMessage(sender, recipient, raw);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Delega el sitio estático al binding y reserva POST para el endpoint.
    if (new URL(request.url).pathname !== '/api/contact') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    }

    const origin = request.headers.get('Origin');
    if (origin !== null && !allowedOrigin(origin)) return respond(request, 'forbidden');

    const mediaType = request.headers.get('Content-Type')?.split(';', 1)[0]?.trim().toLowerCase();
    if (mediaType !== 'application/x-www-form-urlencoded') return respond(request, 'unsupported');
    if (Number(request.headers.get('Content-Length')) > maxBodyBytes) return respond(request, 'too_large');

    let form: URLSearchParams;
    try {
      const bytes = new Uint8Array(maxBodyBytes);
      let length = 0;
      const reader = request.body?.getReader();
      if (reader) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (length + value.byteLength > maxBodyBytes) {
              void reader.cancel().catch(() => {});
              return respond(request, 'too_large');
            }
            bytes.set(value, length);
            length += value.byteLength;
          }
        } finally {
          reader.releaseLock();
        }
      }
      form = new URLSearchParams(new TextDecoder('utf-8').decode(bytes.subarray(0, length)));
    } catch {
      return respond(request, 'invalid');
    }

    // El campo trampa recibe la misma respuesta que un envío exitoso.
    const company = form.get('company');
    if (company !== null && company !== '') return respond(request);
    if (!env.TURNSTILE_SECRET) return respond(request, 'not_configured');

    const rawName = form.get('name') ?? '';
    const rawEmail = form.get('email') ?? '';
    const name = rawName.trim();
    const email = rawEmail.trim();
    const message = (form.get('message') ?? '').trim();
    const nameLength = [...name].length;
    const messageLength = [...message].length;

    const fields: ContactField[] = [];
    if (nameLength < 1 || nameLength > 100 || /[\r\n]/.test(rawName)) fields.push('name');
    if (!validEmail(email) || /[\r\n]/.test(rawEmail)) fields.push('email');
    if (messageLength < 10 || messageLength > 5000) fields.push('message');
    if (fields.length) return respond(request, 'invalid', fields);

    const token = (form.get('cf-turnstile-response') ?? '').trim();
    const verificationError = await verifyTurnstile(request, env.TURNSTILE_SECRET, token);
    if (verificationError) return respond(request, verificationError);

    // Mantiene los datos del formulario fuera de los logs incluso si el servicio falla.
    try {
      await env.EMAIL.send(createEmail(name, email, message));
      return respond(request);
    } catch (error) {
      // Solo el mensaje del error de Cloudflare (nunca nombre, email ni texto del visitante).
      console.error('send_email failed:', error instanceof Error ? error.message : 'unknown');
      return respond(request, 'send_failed');
    }
  },
};
