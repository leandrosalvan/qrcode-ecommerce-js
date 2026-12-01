import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import QRCode from "qrcode";

// Aceita apenas endereços completos de páginas da web.
export function validateLink(text) {
  const link = text.trim();
  const invalid = new Error("Link inválido. Use um endereço completo, como https://loja.com/produto.");

  if (!/^https?:\/\/\S+$/i.test(link)) throw invalid;

  let url;
  try {
    url = new URL(link);
  } catch {
    throw invalid;
  }

  if (!url.hostname.includes(".") && url.hostname !== "localhost") throw invalid;
  return url.href;
}

export const toTerminal = (link, small = false) =>
  QRCode.toString(link, { type: "terminal", small });

// Monta um nome de arquivo com o site, a data e a hora.
export function fileName(link, date = new Date()) {
  const host = new URL(link).hostname.replace(/[^a-z0-9.-]/gi, "-");
  const stamp = date.toISOString().replace(/\D/g, "");
  return `qrcode-${host}-${stamp}.png`;
}

export async function savePng(link, folder, name = fileName(link)) {
  await mkdir(folder, { recursive: true });
  const path = join(folder, name);
  await QRCode.toFile(path, link, { width: 600, margin: 4 });
  return path;
}
