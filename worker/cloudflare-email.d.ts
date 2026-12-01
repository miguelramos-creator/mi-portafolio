// Tipos mínimos del módulo nativo para construir el correo MIME.
declare module 'cloudflare:email' {
  export class EmailMessage {
    constructor(from: string, to: string, raw: string | ReadableStream<Uint8Array>);
  }
}
