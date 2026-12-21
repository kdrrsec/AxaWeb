/*
 * Haalt de officiële webfonts op bij Fontshare (Indian Type Foundry).
 *
 * Waarom bij de build en niet in git: de ITF Free Font License staat
 * commercieel gebruik en self-hosting toe, maar verbiedt het verspreiden van
 * de fontbestanden via o.a. een publieke repository. De bestanden staan daarom
 * in fonts/ (genegeerd door git) en worden van hieruit door de eigen site
 * geserveerd. Gaat downloaden mis, dan faalt de build: geen stille fallback.
 *
 * De bestanden worden niet aangepast (geen subsetting of conversie), zoals de
 * licentie voorschrijft.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { inflateRawSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const fontsDir = join(root, "fonts");

export const fontFamilies = [
  {
    slug: "clash-grotesk",
    files: ["ClashGrotesk-Variable.woff2"],
  },
  {
    slug: "switzer",
    files: ["Switzer-Variable.woff2", "Switzer-VariableItalic.woff2"],
  },
];

const LICENSE_FILE = "LICENSE-ITF-FFL.txt";

function isWoff2(buffer) {
  return buffer.length > 1000 && buffer.subarray(0, 4).toString("latin1") === "wOF2";
}

/** Minimale zip-lezer (central directory + deflate/stored). */
function readZipEntries(zip) {
  const eocdSig = 0x06054b50;
  let eocd = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 65557); i -= 1) {
    if (zip.readUInt32LE(i) === eocdSig) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Geen geldig zip-bestand ontvangen van Fontshare.");

  const count = zip.readUInt16LE(eocd + 10);
  let offset = zip.readUInt32LE(eocd + 16);
  const entries = new Map();

  for (let n = 0; n < count; n += 1) {
    if (zip.readUInt32LE(offset) !== 0x02014b50) throw new Error("Beschadigde zip (central directory).");
    const method = zip.readUInt16LE(offset + 10);
    const compressedSize = zip.readUInt32LE(offset + 20);
    const nameLength = zip.readUInt16LE(offset + 28);
    const extraLength = zip.readUInt16LE(offset + 30);
    const commentLength = zip.readUInt16LE(offset + 32);
    const localOffset = zip.readUInt32LE(offset + 42);
    const name = zip.subarray(offset + 46, offset + 46 + nameLength).toString("utf8");

    entries.set(name, () => {
      const localNameLength = zip.readUInt16LE(localOffset + 26);
      const localExtraLength = zip.readUInt16LE(localOffset + 28);
      const start = localOffset + 30 + localNameLength + localExtraLength;
      const data = zip.subarray(start, start + compressedSize);
      if (method === 0) return Buffer.from(data);
      if (method === 8) return inflateRawSync(data);
      throw new Error(`Onbekende zip-compressie (${method}) voor ${name}.`);
    });

    offset += 46 + nameLength + extraLength + commentLength;
  }

  return entries;
}

async function download(url) {
  const response = await fetch(url, { headers: { "User-Agent": "axaweb-build" } });
  if (!response.ok) throw new Error(`Download mislukt (${response.status}) voor ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

function allPresent() {
  const fonts = fontFamilies.flatMap((family) => family.files);
  return (
    existsSync(join(fontsDir, LICENSE_FILE)) &&
    fonts.every((file) => {
      const path = join(fontsDir, file);
      return existsSync(path) && isWoff2(readFileSync(path));
    })
  );
}

export async function fetchFonts({ force = false } = {}) {
  if (!force && allPresent()) {
    console.log("Fonts: al aanwezig in fonts/");
    return;
  }

  mkdirSync(fontsDir, { recursive: true });

  for (const family of fontFamilies) {
    const zip = await download(`https://api.fontshare.com/v2/fonts/download/${family.slug}`);
    const entries = readZipEntries(zip);

    for (const file of family.files) {
      const entryName = [...entries.keys()].find((name) => name.endsWith(`/WEB/fonts/${file}`));
      if (!entryName) throw new Error(`${file} niet gevonden in de Fontshare-download van ${family.slug}.`);
      const data = entries.get(entryName)();
      if (!isWoff2(data)) throw new Error(`${file} is geen geldig WOFF2-bestand.`);
      writeFileSync(join(fontsDir, file), data);
      console.log(`Fonts: ${file} (${Math.round(data.length / 1024)} KB)`);
    }

    const licenseName = [...entries.keys()].find((name) => /\/License\/FFL\.txt$/i.test(name));
    if (!licenseName) throw new Error(`Licentiebestand ontbreekt in de download van ${family.slug}.`);
    writeFileSync(join(fontsDir, LICENSE_FILE), entries.get(licenseName)());
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  fetchFonts({ force: process.argv.includes("--force") }).catch((error) => {
    console.error(`Fonts konden niet worden opgehaald: ${error.message}`);
    process.exit(1);
  });
}
