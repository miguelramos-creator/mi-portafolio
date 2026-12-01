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

// Écriture: contexto/escritos → PDF a public/escritos/, portadas a src/assets/escritos/
const origenEscritos = join(raiz, 'contexto', 'escritos');
const estadoEscritos = await siExiste(() => lstat(origenEscritos));
if (estadoEscritos?.isDirectory() && !estadoEscritos.isSymbolicLink()) {
  const escritosReal = await realpath(origenEscritos);
  const validarEscrito = async (ruta) => {
    let carpeta = escritosReal;
    let entrada;
    for (const nombre of ruta.split('/')) {
      const archivo = join(carpeta, nombre);
      const estado = await siExiste(() => lstat(archivo));
      const real = estado && (await siExiste(() => realpath(archivo)));
      if (!estado || !real || estado.isSymbolicLink()) return;
      const desde = relative(escritosReal, real);
      if (desde === '..' || desde.startsWith(`..${sep}`) || isAbsolute(desde)) return;
      entrada = { archivo: real, estado };
      carpeta = real;
    }
    return entrada;
  };
  const escritos = [
    ['ensayos/ensayo-01-loin-de-mon-pere-ru.pdf', 'ecriture-essai-loin-de-mon-pere-ru.pdf'],
    ['libros/libro-01-french-civilization.pdf', 'ecriture-french-civilization-for-dummies.pdf'],
    ['proyectos/geographie-de-l-histoire.pdf', 'ecriture-geographie-de-l-histoire.pdf'],
  ];
  for (const [ruta, nombre] of escritos) {
    const entrada = await validarEscrito(ruta);
    if (!entrada?.estado.isFile()) continue;
    const objetivo = join(publico, 'escritos', nombre);
    await mkdir(dirname(objetivo), { recursive: true });
    await copyFile(entrada.archivo, objetivo);
    console.log(`Escrito copiado: public/escritos/${nombre}`);
  }
  const portadas = [
    ['ensayos/ensayo-01-portada.jpg', 'ecriture-essai-loin-de-mon-pere-ru.jpg'],
    ['libros/libro-01-portada.jpg', 'ecriture-french-civilization-for-dummies.jpg'],
    ['proyectos/geographie-portada.jpg', 'ecriture-geographie-de-l-histoire.jpg'],
  ];
  for (const [ruta, nombre] of portadas) {
    const entrada = await validarEscrito(ruta);
    if (!entrada?.estado.isFile()) continue;
    const objetivo = join(raiz, 'src', 'assets', 'escritos', nombre);
    await mkdir(dirname(objetivo), { recursive: true });
    await sharp(entrada.archivo)
      .rotate()
      .resize({ width: 2400, withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toFile(objetivo);
    console.log(`Portada copiada: src/assets/escritos/${nombre}`);
  }
}


const estadoOrigen = await siExiste(() => lstat(origen));
const hayFotos = Boolean(estadoOrigen?.isDirectory() && !estadoOrigen.isSymbolicLink());
if (!hayFotos) console.warn('Se omite contexto/fotos porque falta o no es un directorio directo.');
const origenReal = hayFotos ? await realpath(origen) : origen;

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

const manifiesto = hayFotos ? await validarRuta('.relleno.txt') : undefined;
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

for (const carpeta of hayFotos ? ['yo', 'proyectos', 'leadership'] : []) {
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

if (hayFotos) {
await copiarExtra('cv/CV_publico.pdf', 'cv/CV_publico.pdf');
await copiarExtra('proyectos/prothesia-foot/cad/prothesia-foot.glb', 'models/prothesia-foot.glb');

const carpetaVideos = await validarRuta('videos');
const videos = carpetaVideos?.estado.isDirectory() ? await readdir(carpetaVideos.archivo) : [];
for (const video of videos) {
  if (!video.startsWith('.') && extname(video).toLowerCase() === '.mp4') {
    await copiarExtra(`videos/${video}`, `videos/${video}`);
  }
}
}

console.log(`Fotos copiadas: ${reales.length} reales y ${cantidadRellenos} de relleno.`);
console.log(reales.length ? `Fotos reales:\n${reales.join('\n')}` : 'Fotos reales: ninguna.');
