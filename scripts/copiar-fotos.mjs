import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdir, readdir, readFile, realpath } from 'node:fs/promises';
import { dirname, extname, isAbsolute, join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const origen = join(raiz, 'contexto', 'fotos');
const destino = join(raiz, 'src', 'assets', 'fotos');
const publico = join(raiz, 'public');
const extensiones = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic']);
const rellenos = new Map();
const fotos = new Map();

const estadoOrigen = await siExiste(() => lstat(origen));
if (!estadoOrigen?.isDirectory() || estadoOrigen.isSymbolicLink()) {
  console.warn('Se omite contexto/fotos porque falta o no es un directorio directo.');
  process.exit(0);
}
const origenReal = await realpath(origen);

async function validarEntrada(carpeta, nombre) {
  const archivo = join(carpeta, nombre);
  const estado = await siExiste(() => lstat(archivo));
  if (!estado) return;

  const rutaReal = await siExiste(() => realpath(archivo));
  if (!rutaReal) return;
  const desdeOrigen = relative(origenReal, rutaReal);
  if (desdeOrigen === '..' || desdeOrigen.startsWith(`..${sep}`) || isAbsolute(desdeOrigen)) {
    console.warn(`Se omite ${archivo} porque su ruta real está fuera de contexto/fotos.`);
    return;
  }
  if (!estado.isSymbolicLink()) return { archivo: rutaReal, estado };
}

async function validarRuta(ruta) {
  let carpeta = origenReal;
  let entrada;
  for (const nombre of ruta.split('/')) {
    entrada = await validarEntrada(carpeta, nombre);
    if (!entrada) return;
    carpeta = entrada.archivo;
  }
  return entrada;
}

const manifiesto = await validarRuta('.relleno.txt');
const contenido = manifiesto?.estado.isFile()
  ? await siExiste(() => readFile(manifiesto.archivo, 'utf8'))
  : '';
for (const linea of (contenido ?? '').split(/\r?\n/)) {
  const coincidencia = linea.match(/^([a-f\d]{40})\s+(.+)$/i);
  if (coincidencia) {
    const [, hash, ruta] = coincidencia;
    rellenos.set(ruta.replaceAll('\\', '/'), hash.toLowerCase());
  }
}

async function recorrer(carpeta, carpetaReal) {
  const entradas = await readdir(carpetaReal, { withFileTypes: true });
  entradas.sort((a, b) => a.name.localeCompare(b.name));

  for (const entrada of entradas) {
    if (entrada.name.startsWith('.')) continue;
    const ruta = posix.join(carpeta, entrada.name);
    const validada = await validarEntrada(carpetaReal, entrada.name);
    if (!validada) continue;
    const { archivo, estado } = validada;
    if (estado.isDirectory()) {
      if (carpeta.split('/')[0] === 'proyectos' && entrada.name.toLowerCase() === 'cad') continue;
      await recorrer(ruta, archivo);
      continue;
    }

    const extension = extname(entrada.name);
    if (!estado.isFile() || !extensiones.has(extension.toLowerCase())) continue;

    const datos = await readFile(archivo);
    const hash = createHash('sha1').update(datos).digest('hex');
    const relleno = rellenos.get(ruta) === hash;
    const salida = ruta.slice(0, -extension.length) + '.jpg';
    const clave = process.platform === 'win32' ? salida.toLowerCase() : salida;
    const foto = { ruta, salida, relleno, fecha: estado.mtimeMs };
    const anterior = fotos.get(clave);

    if (!anterior) {
      fotos.set(clave, foto);
      continue;
    }

    const gana = relleno === anterior.relleno ? foto.fecha > anterior.fecha : !relleno;
    if (gana) fotos.set(clave, foto);
    console.warn(`Colisión entre ${anterior.ruta} y ${ruta}. Se copia ${fotos.get(clave).ruta}.`);
  }
}

async function siExiste(operacion) {
  try {
    return await operacion();
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
  }
}

async function copiarExtra(ruta, salida) {
  const entrada = await validarRuta(ruta);
  if (!entrada?.estado.isFile()) return;
  const objetivo = join(publico, salida);
  await mkdir(dirname(objetivo), { recursive: true });
  await copyFile(entrada.archivo, objetivo);
  console.log(`Extra copiado: public/${salida}`);
}

for (const carpeta of ['yo', 'proyectos', 'leadership']) {
  const entrada = await validarRuta(carpeta);
  if (entrada?.estado.isDirectory()) await recorrer(carpeta, entrada.archivo);
}

const reales = [];
let cantidadRellenos = 0;
for (const foto of fotos.values()) {
  const entrada = await validarRuta(foto.ruta);
  if (!entrada?.estado.isFile()) continue;
  const objetivo = join(destino, foto.salida);
  await mkdir(dirname(objetivo), { recursive: true });
  try {
    await sharp(entrada.archivo)
      .rotate()
      .resize({ width: 2400, withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toFile(objetivo);
  } catch (error) {
    throw new Error(`Error al procesar ${foto.ruta}: ${error.message}`, { cause: error });
  }
  if (foto.relleno) cantidadRellenos++;
  else reales.push(foto.salida);
}

await copiarExtra('cv/CV_publico.pdf', 'cv/CV_publico.pdf');
await copiarExtra('proyectos/prothesia-foot/cad/prothesia-foot.glb', 'models/prothesia-foot.glb');

const carpetaVideos = await validarRuta('videos');
const videos = carpetaVideos?.estado.isDirectory() ? await readdir(carpetaVideos.archivo) : [];
for (const video of videos) {
  if (!video.startsWith('.') && extname(video).toLowerCase() === '.mp4') {
    await copiarExtra(`videos/${video}`, `videos/${video}`);
  }
}

console.log(`Fotos copiadas: ${reales.length} reales y ${cantidadRellenos} de relleno.`);
console.log(reales.length ? `Fotos reales:\n${reales.join('\n')}` : 'Fotos reales: ninguna.');
