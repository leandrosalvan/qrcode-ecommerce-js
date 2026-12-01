import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import * as qrService from "./services/qrcode.js";
import { generatePassword, readConfig } from "./services/password.js";

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

// O arquivo .env é opcional: sem ele, valem os padrões.
try {
  process.loadEnvFile(fromRoot(".env"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const rl = createInterface({ input: process.stdin });
// Ler pelo iterador funciona tanto com o teclado quanto com entrada redirecionada.
const lines = rl[Symbol.asyncIterator]();

async function ask(question) {
  process.stdout.write(question);
  const { value, done } = await lines.next();
  return done ? null : value.trim();
}

const MENU = `
=== Kit E-commerce ===
1. Gerar QR Code
2. Gerar senha
0. Sair`;

async function createQrCode() {
  const link = qrService.validateLink((await ask("Link do produto: ")) ?? "");

  const size = await ask("Tamanho no terminal (1 - normal, 2 - pequeno): ");
  if (size !== "1" && size !== "2") {
    console.log("Escolha apenas 1 ou 2.");
    return;
  }

  console.log(`\n${await qrService.toTerminal(link, size === "2")}`);

  const save = await ask("Salvar como imagem PNG? (s/N): ");
  if (save?.toLowerCase() === "s") {
    const path = await qrService.savePng(link, fromRoot("output"));
    console.log(`Imagem salva em: ${path}`);
  }
}

function createPassword() {
  console.log(`Senha gerada: ${generatePassword(readConfig(process.env))}`);
}

const actions = {
  1: createQrCode,
  2: createPassword,
};

console.log("Bem-vindo(a) ao Kit E-commerce!");

while (true) {
  console.log(MENU);
  const option = await ask("Opção: ");

  if (option === null || option === "0") break;

  if (!Object.hasOwn(actions, option)) {
    console.log("Opção inválida.");
    continue;
  }

  try {
    await actions[option]();
  } catch (error) {
    console.log(`Erro: ${error.message}`);
  }
}

console.log("\nAté logo!");
rl.close();
