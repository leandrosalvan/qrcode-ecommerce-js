# Gerador de QR Codes para E-commerce com Node.js

Kit de utilidades para lojas virtuais, executado no terminal. É um desafio de projeto da Formação Node.js Fundamentals, da [DIO](https://www.dio.me/).

## Funcionalidades

**QR Code**

- Gera o QR Code de um link, em tamanho normal ou pequeno, direto no terminal
- Salva o código como imagem PNG, para usar na loja ou imprimir
- Recusa endereços incompletos ou que não sejam `http` ou `https`

**Senha**

- Usa o gerador aleatório seguro do Node.js (`crypto.randomInt`)
- Inclui pelo menos um caractere de cada tipo ativado
- Permite configurar o tamanho e os tipos de caracteres

## Como executar

Requer Node.js 20.12 ou superior.

```bash
npm install
npm start
```

Para rodar os testes:

```bash
npm test
```

As imagens são salvas na pasta `output/`.

## Configuração da senha

Opcional. Copie `.env.example` para `.env` e altere os valores. Sem o arquivo, a senha tem 16 caracteres e usa todos os tipos.

| Variável             | Valores         |
| -------------------- | --------------- |
| `PASSWORD_LENGTH`    | de 8 a 128      |
| `UPPERCASE_LETTERS`  | `true`, `false` |
| `LOWERCASE_LETTERS`  | `true`, `false` |
| `NUMBERS`            | `true`, `false` |
| `SPECIAL_CHARACTERS` | `true`, `false` |

## Estrutura

```text
src/
  index.js            menu interativo
  services/
    qrcode.js         validação do link, QR no terminal e em PNG
    password.js       configuração e geração de senha
test/
  services.test.js    testes das regras
```

## Passo a passo

1. **Organização:** separei o menu das regras, com um serviço para cada ferramenta, para facilitar a inclusão de outras.
2. **QR Code:** usei a biblioteca `qrcode`, que desenha o código no terminal e também gera a imagem.
3. **Validação:** o link é conferido antes de gerar o código.
4. **Senha:** li as opções das variáveis de ambiente e troquei o sorteio comum por um seguro.
5. **Testes:** cobri as regras com o executor de testes nativo do Node.js (`node:test`).

## Links úteis

- [Biblioteca qrcode](https://www.npmjs.com/package/qrcode)
- [crypto.randomInt](https://nodejs.org/api/crypto.html#cryptorandomintmin-max-callback)
- [process.loadEnvFile](https://nodejs.org/api/process.html#processloadenvfilepath)
- [Executor de testes do Node.js](https://nodejs.org/api/test.html)
