import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as qrService from "../src/services/qrcode.js";
import { generatePassword, readConfig } from "../src/services/password.js";

test("aceita links completos", () => {
  assert.equal(qrService.validateLink(" https://loja.com/produto?id=1 "), "https://loja.com/produto?id=1");
  assert.equal(qrService.validateLink("http://localhost:3000"), "http://localhost:3000/");
});

test("recusa links inválidos", () => {
  const links = ["", "loja.com", "https://", "https://loja", "ftp://loja.com", "https://loja.com/a b", "javascript:alert(1)"];
  for (const link of links) {
    assert.throws(() => qrService.validateLink(link), /Link inválido/, link);
  }
});

test("desenha o QR Code no terminal em dois tamanhos", async () => {
  const normal = await qrService.toTerminal("https://loja.com/");
  const small = await qrService.toTerminal("https://loja.com/", true);
  assert.ok(small.split("\n").length < normal.split("\n").length);
});

test("monta o nome do arquivo com o site, a data e a hora", () => {
  const date = new Date("2026-01-02T03:04:05.006Z");
  assert.equal(qrService.fileName("https://loja.com/p/1", date), "qrcode-loja.com-20260102030405006.png");
});

test("salva o QR Code como PNG", async () => {
  const folder = await mkdtemp(join(tmpdir(), "qrcode-"));
  try {
    const path = await qrService.savePng("https://loja.com/", join(folder, "output"));
    const content = await readFile(path);
    assert.equal(content.subarray(1, 4).toString(), "PNG");
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test("usa os padrões quando não há configuração", () => {
  const config = readConfig({});
  assert.equal(config.length, 16);
  assert.equal(config.groups.length, 4);
});

test("gera senha com o tamanho pedido e todos os tipos ativados", () => {
  const config = readConfig({ PASSWORD_LENGTH: "8" });
  for (let n = 0; n < 200; n += 1) {
    const password = generatePassword(config);
    assert.equal(password.length, 8);
    assert.match(password, /[A-Z]/);
    assert.match(password, /[a-z]/);
    assert.match(password, /\d/);
    assert.match(password, /[!@#$%^&*()\-_]/);
  }
});

test("usa somente os tipos ativados", () => {
  const config = readConfig({
    UPPERCASE_LETTERS: "false",
    LOWERCASE_LETTERS: "false",
    SPECIAL_CHARACTERS: "FALSE",
    PASSWORD_LENGTH: "20",
  });
  assert.match(generatePassword(config), /^\d{20}$/);
});

test("recusa configuração inválida", () => {
  for (const length of ["", "abc", "7", "129", "10.5"]) {
    assert.throws(() => readConfig({ PASSWORD_LENGTH: length }), /PASSWORD_LENGTH/, length);
  }
  assert.throws(() => readConfig({ NUMBERS: "sim" }), /NUMBERS/);
  assert.throws(
    () => readConfig({
      UPPERCASE_LETTERS: "false",
      LOWERCASE_LETTERS: "false",
      NUMBERS: "false",
      SPECIAL_CHARACTERS: "false",
    }),
    /pelo menos um/,
  );
});
