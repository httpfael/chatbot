// =====================================
// IMPORTAÇÕES
// =====================================
const qrcode = require("qrcode-terminal");
const { Client, MessageMedia, LocalAuth } = require("whatsapp-web.js");

// =====================================
// CONFIGURAÇÃO DO CLIENTE
// =====================================
const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--single-process",
    ],
  },
});

// =====================================
// QR CODE
// =====================================
client.on("qr", (qr) => {
  console.log("📲 Escaneie o QR Code abaixo:");
  qrcode.generate(qr, { small: true });
});

// =====================================
// WHATSAPP CONECTADO
// =====================================
client.on("ready", () => {
  console.log("✅ Tudo certo! WhatsApp conectado.");
});

// =====================================
// DESCONEXÃO
// =====================================
client.on("disconnected", (reason) => {
  console.log("⚠️ Desconectado:", reason);
});

// =====================================
// INICIALIZA
// =====================================
client.initialize();

// =====================================
// FUNÇÃO DE DELAY
// =====================================
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// =====================================
// FUNIL DE MENSAGENS (SOMENTE PRIVADO)
// =====================================
// =====================================
// CONTROLE DE USUÁRIOS (ETAPAS)
// =====================================

const usuarios = {};
const ADMIN = "553180207756@c.us";

client.on("message", async (msg) => {
  try {
    if (!msg.from || msg.from.endsWith("@g.us")) return;

    const chat = await msg.getChat();
    if (chat.isGroup) return;

    const numero = msg.from;
    const texto = msg.body ? msg.body.trim().toLowerCase() : "";

    if (!usuarios[numero]) {
      usuarios[numero] = { etapa: "menu" };
    }

    const typing = async () => {
      await chat.sendStateTyping();
      await delay(2000);
    };

    // =====================================
    // MENU PRINCIPAL
    // =====================================

    const enviarMenu = async () => {
      await typing();

      await client.sendMessage(
        numero,
        `👋 *BEM-VINDO À INTEC IPTV!*\n\n` +
        `1️⃣ Assistência Técnica\n` +
        `2️⃣ Conhecer IPTV\n` +
        `3️⃣ Ver Planos\n` +
        `4️⃣ Chave PIX\n` +
        `5️⃣ Falar com Atendente\n\n` +
        `_Digite o número da opção desejada._`
      );

      usuarios[numero].etapa = "menu";
    };

    if (/^(menu|oi|olá|ola|bom dia|boa tarde|boa noite|boa noite!)$/i.test(texto)) {
      await enviarMenu();
      return;
    }

    // =====================================
    // TRATAMENTO ASSISTÊNCIA
    // =====================================

    if (usuarios[numero].etapa === "assistencia") {

      await client.sendMessage(
        ADMIN,
        `🛠 NOVA SOLICITAÇÃO DE SUPORTE\n\nNúmero: ${numero}\nMensagem: ${msg.body}`
      );

      await client.sendMessage(
        numero,
        "✅ Sua solicitação foi enviada. Aguarde atendimento."
      );

      usuarios[numero].etapa = "menu";
      return;
    }

    // =====================================
    // TRATAMENTO PLANOS (ORGANIZADO)
    // =====================================

if (usuarios[numero].etapa === "planos") {

  let planoEscolhido = null;
  let imagemPix = null;

  if (texto === "1" || texto.includes("mensal")) {
    planoEscolhido = "Plano Mensal - R$ 29,90";
    imagemPix = "./pixmensal.jpeg";
  }

  else if (texto === "2" || texto.includes("trimestral")) {
    planoEscolhido = "Plano Trimestral - R$ 79,90";
    imagemPix = "./pixtrimestral.jpeg";
  }

  else if (texto === "3" || texto.includes("anual")) {
    planoEscolhido = "Plano Anual - R$ 249,90";
    imagemPix = "./pixanual.jpeg";
  }

  if (planoEscolhido) {

    await typing();

    await client.sendMessage(
      numero,
      `✅ Você escolheu: *${planoEscolhido}*\n\nRealize o pagamento via PIX abaixo:`
    );

    const pixImagem = MessageMedia.fromFilePath(imagemPix);

    await client.sendMessage(
      numero,
      pixImagem,
      {
        caption:
          `💳 *CHAVE PIX*\n\n` +
          `👤 Nome: RAFAEL ALEX MENDES DE SENA\n\n` +
          `Após o pagamento, envie o comprovante aqui.`
      }
    );

    // salva o plano escolhido
    usuarios[numero].plano = planoEscolhido;
    usuarios[numero].etapa = "pix";

    return;

  } else {

    await client.sendMessage(
      numero,
      "❌ Escolha uma opção válida:\n\n1 - Mensal\n2 - Trimestral\n3 - Anual\n\nOu digite o nome do plano."
    );
    return;

  }
}

    // =====================================
    // TRATAMENTO PIX (COMPROVANTE)
    // =====================================

      if (usuarios[numero].etapa === "pix") {

      if (msg.hasMedia) {

       const media = await msg.downloadMedia();

      if (
        media &&
        (
          media.mimetype.includes("image") ||
          media.mimetype === "application/pdf"
        )
      ) {

          await client.sendMessage(
            ADMIN,
            `💳 COMPROVANTE RECEBIDO\n\nNúmero: ${numero}`,
            { media }
          );

          await client.sendMessage(
            numero,
            "✅ Comprovante recebido! Em breve liberaremos seu acesso."
          );

          usuarios[numero].etapa = "menu";
          return;

        } else {
          await client.sendMessage(
            numero,
            "❌ Envie apenas imagem ou PDF do comprovante."
          );
          return;
        }

      } else {
        await client.sendMessage(
          numero,
          "📎 Por favor, envie o comprovante em imagem ou PDF."
        );
        return;
      }
    }

    // =====================================
    // MENU - ESCOLHA DE OPÇÕES
    // =====================================

    if (usuarios[numero].etapa === "menu") {

      switch (texto) {

        case "1":
          await typing();
          await client.sendMessage(
            numero,
            `🛠 *ASSISTÊNCIA TÉCNICA*\n\n` +
            `🔹 Descreva seu problema detalhadamente.\n` +
            `🔹 Envie foto ou vídeo se necessário.\n\n` +
            `_Nossa equipe analisará e retornará o mais breve possível._\n`+
            `Digite menu para voltar.`
          );
          usuarios[numero].etapa = "assistencia";
          break;

        case "2":
          await typing();
          await client.sendMessage(
            numero,
          `🌟 *QUALIDADE GARANTIDA* 🌟
💰 *OFERTAS INCRÍVEIS* 💰
‼️ *APROVEITE AGORA* ‼️

____________________

📺 *CANAIS DISPONÍVEIS:*

🟢 FOX SPORTS
🔴 PREMIERE
🟠 ESPN
🟢 SPORTV
🔴 NBA
🟠 NFL
🟢 UFC
🔴 HBO
🟠 TELECINE
🔴 INFANTIS
🟠 FILMES E SÉRIES
🟢 ESPORTES
🔴 NOTÍCIAS
🟠 CINE SKY
🟢 DOCUMENTÁRIOS
🔴 RELIGIOSOS
🟠 NOVELAS
🔴 ADULTOS +18

____________________

🌟 *STREAMINGS INCLUSOS:*
▶️ STAR+
▶️ NETFLIX
▶️ AMAZON
▶️ MAX
▶️ APPLE TV
▶️ GLOBOPLAY
▶️ PARAMOUNT+

____________________

📲 *FUNCIONA EM:*

📺 Smart TV
📺 Roku
📱 Android / iPhone
📺 TV Box
🔥 Fire Stick
💻 PC / Notebook

____________________

Digite *3* para ver os planos
ou *menu* para voltar.`
    );
    break;

        case "3":
          await typing();
          await client.sendMessage(
            numero,
            `💰 *PLANOS DISPONÍVEIS*\n\n` +
            `📌 Plano Mensal: R$ 29,90\n` +
            `📌 Plano Trimestral: R$ 79,90 10% OFF\n` +
            `📌 Plano Anual: R$ 249,90 30% OFF\n\n` +
            `Digite o plano que deseja contratar.\n`+
            `Digite menu para voltar.`
          );
          usuarios[numero].etapa = "planos";
          break;

        case "4":
          await typing();
          await client.sendMessage(
            numero,
            `💳 *CHAVE PIX*\n\n` +
            `🔑 Chave PIX: 163.215.626.10\n` +
            `👤 Nome: RAFAEL ALEX MENDES DE SENA\n\n` +
            `Após pagamento, envie o comprovante aqui.\n`+
            `Digite menu para voltar.`
          );
          usuarios[numero].etapa = "pix";
          break;

        case "5":
          await typing();
          await client.sendMessage(
            numero,
            `👨‍💼 *ATENDENTE HUMANO*\n\n` +
            `Você será direcionado para um atendente.\n` +
            `Aguarde, por favor.\n`+
            `Digite menu para voltar.`
          );

          await client.sendMessage(
            ADMIN,
            `🔔 NOVO PEDIDO DE ATENDIMENTO\n\nNúmero: ${numero}`
          );

          usuarios[numero].etapa = "atendente";
          break;
          return;
      }
    }


    // =====================================
    // EXEMPLOS (MANTIDOS COMENTADOS)
    // =====================================
    /*
    // ÁUDIO
    const audio = MessageMedia.fromFilePath('./audio1.ogg');
    await chat.sendStateRecording();
    await delay(3000);
    await client.sendMessage(msg.from, audio, { sendAudioAsVoice: true });

    // VÍDEO
    const video = MessageMedia.fromFilePath('./video1.mp4');
    await client.sendMessage(msg.from, video);

    // PDF
    const pdf = MessageMedia.fromFilePath('./Pdf.pdf');
    await client.sendMessage(msg.from, pdf);

    // IMAGEM
    const imagem = MessageMedia.fromFilePath('./imagem1.png');
    await client.sendMessage(msg.from, imagem);
    */

  } catch (error) {
    console.error("❌ Erro no processamento da mensagem:", error);
  }
});
