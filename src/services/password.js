import { randomInt } from "node:crypto";

const GROUPS = {
  UPPERCASE_LETTERS: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  LOWERCASE_LETTERS: "abcdefghijklmnopqrstuvwxyz",
  NUMBERS: "0123456789",
  SPECIAL_CHARACTERS: "!@#$%^&*()-_",
};

const MIN_LENGTH = 8;
const MAX_LENGTH = 128;
const DEFAULT_LENGTH = 16;

// Lê a configuração das variáveis de ambiente. Sem valor, o grupo fica ativado.
export function readConfig(env) {
  const length = Number(env.PASSWORD_LENGTH ?? DEFAULT_LENGTH);

  if (!Number.isInteger(length) || length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new Error(`PASSWORD_LENGTH deve ser um número inteiro entre ${MIN_LENGTH} e ${MAX_LENGTH}.`);
  }

  const groups = Object.entries(GROUPS)
    .filter(([name]) => {
      const value = (env[name] ?? "true").trim().toLowerCase();
      if (value !== "true" && value !== "false") {
        throw new Error(`${name} deve ser true ou false.`);
      }
      return value === "true";
    })
    .map(([, characters]) => characters);

  if (groups.length === 0) {
    throw new Error("Ative pelo menos um tipo de caractere.");
  }

  return { length, groups };
}

const pick = (characters) => characters[randomInt(characters.length)];

export function generatePassword({ length, groups }) {
  // Garante ao menos um caractere de cada tipo ativado.
  const password = groups.map(pick);
  const all = groups.join("");
  while (password.length < length) password.push(pick(all));

  // Embaralha, para os caracteres garantidos não ficarem sempre no começo.
  for (let i = password.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [password[i], password[j]] = [password[j], password[i]];
  }

  return password.join("");
}
