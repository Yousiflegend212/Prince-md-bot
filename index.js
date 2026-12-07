const {
  default: makeWASocket, useMultiFileAuthState, DisconnectReason,
  fetchLatestBaileysVersion
} = require("@whiskeysockets/baileys");
const P = require("pino");
const qrcode = require("qrcode-terminal");
const config = require("./config");
const commands = require("./commands/core");

const normalize = s => (s || "").replace(/[^0-9]/g, "");
const owners = config.ownerNumbers.map(normalize);

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState(config.sessionFolder);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version, auth: state, logger: P({ level: "silent" }),
    printQRInTerminal: false, browser: ["Prince Mini Bot", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
    if (qr) qrcode.generate(qr, { small: true });
    if (connection === "open") console.log("PRINCE MINI BOT connected!");
    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) startBot();
      else console.log("Logged out. Delete session folder and scan QR again.");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;
    for (const msg of messages) {
      try {
        if (!msg.message || msg.key.fromMe) continue;
        const jid = msg.key.remoteJid;
        if (!jid || jid === "status@broadcast") continue;

        const text = msg.message.conversation ||
          msg.message.extendedTextMessage?.text ||
          msg.message.imageMessage?.caption ||
          msg.message.videoMessage?.caption || "";
        if (!text.startsWith(config.prefix)) continue;

        const input = text.slice(config.prefix.length).trim();
        if (!input) continue;
        const [rawName, ...args] = input.split(/\s+/);
        const name = rawName.toLowerCase();
        const senderJid = msg.key.participant || jid;
        const senderNumber = normalize(senderJid.split("@")[0]);
        const isOwner = owners.includes(senderNumber);
        const isGroup = jid.endsWith("@g.us");

        let isAdmin = false;
        if (isGroup) {
          const metadata = await sock.groupMetadata(jid);
          const member = metadata.participants.find(p => p.id === senderJid);
          isAdmin = !!member && (member.admin === "admin" || member.admin === "superadmin");
        }

        const ctx = {
          sock, msg, jid, senderJid, senderNumber, args, text,
          isOwner, isAdmin, isGroup,
          reply: (message) => sock.sendMessage(jid, { text: String(message) }, { quoted: msg })
        };

        const command = commands[name];
        if (!command) continue;
        if (command.owner && !isOwner) return ctx.reply("⛔ Owner only command.");
        if (command.admin && !(isAdmin || isOwner)) return ctx.reply("⛔ Group admin only command.");
        await command.run(ctx);
      } catch (err) {
        console.error("Command error:", err);
        try { await sock.sendMessage(msg.key.remoteJid, { text: "❌ Command error. Check bot console." }, { quoted: msg }); } catch {}
      }
    }
  });
}

startBot().catch(console.error);