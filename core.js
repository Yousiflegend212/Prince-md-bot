const config = require("../config");

const commands = {};
const add = (names, meta) => names.split(" ").filter(Boolean).forEach(n => commands[n] = meta);

const menu = () => {
  const groups = {
    "GENERAL": ["menu", "help", "ping", "alive", "info", "owner", "runtime", "about"],
    "FUN & JOKES": ["funny", "joke", "meme", "roast", "quote", "shayari", "compliment", "truth", "dare"],
    "DOWNLOAD": ["video", "audio", "play", "song", "instagram", "facebook", "tiktok", "twitter"],
    "STICKERS & MEDIA": ["sticker", "toimg", "tosticker", "audiosticker", "background", "blur", "crop"],
    "WHATSAPP": ["vv", "viewonce", "block", "unblock", "profile", "jid", "wauser"],
    "GROUP ADMIN": ["kick", "add", "promote", "demote", "tagall", "hidetag", "mute", "unmute", "groupinfo"],
    "AI & TEXT": ["ai", "chatgpt", "translate", "summarize", "rewrite", "define", "spell"],
    "OWNER": ["restart", "shutdown", "broadcast", "setprefix", "eval"]
  };
  let out = `👑 ${config.botName} 👑\nPrefix: ${config.prefix}\n\n`;
  for (const [title, list] of Object.entries(groups)) {
    out += `━━ ${title} ━━\n${list.map(x => config.prefix + x).join("  ")}\n\n`;
  }
  out += "Note: some integrations need API keys or extra modules.";
  return out;
};

add("menu help", { run: async c => c.reply(menu()) });
add("ping", { run: async c => c.reply("🏓 Pong! PRINCE MINI BOT is online.") });
add("alive", { run: async c => c.reply(`✅ ${config.botName} is running.`) });
add("info about", { run: async c => c.reply(`${config.botName}\nWhatsApp MD starter\nPrefix: ${config.prefix}`) });
add("owner", { run: async c => c.reply("👑 Bot owner: configure ownerNumbers in config.js") });
add("joke funny", { run: async c => {
  const jokes = [
    "Teacher: Homework kahan hai? Student: Sir, Google Drive mein. 😂",
    "Wi-Fi aur meri life: dono ka signal kabhi bhi chala jata hai. 🤣",
    "Doctor: Aaram karo. Main: Wi-Fi password bhi de dein? 😭"
  ];
  c.reply(jokes[Math.floor(Math.random() * jokes.length)]);
}});
add("block unblock", { owner: true, run: async c => {
  const number = (c.args[0] || "").replace(/[^0-9]/g, "");
  if (!number) return c.reply(`Use: ${config.prefix}${c.text.includes("unblock") ? "unblock" : "block"} 923001234567`);
  const action = c.text.toLowerCase().includes("unblock") ? "unblock" : "block";
  await c.sock.updateBlockStatus(`${number}@s.whatsapp.net`, action);
  c.reply(`✅ ${number}: ${action}`);
}});
add("kick", { admin: true, run: async c => {
  if (!c.isGroup) return c.reply("Group only.");
  const target = c.msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
  if (!target) return c.reply("Mention a member. Example: ..kick @user");
  await c.sock.groupParticipantsUpdate(c.jid, [target], "remove");
  c.reply("✅ Member removed.");
}});
add("promote demote", { admin: true, run: async c => {
  if (!c.isGroup) return c.reply("Group only.");
  const target = c.msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
  if (!target) return c.reply("Mention a member.");
  const action = c.text.toLowerCase().includes("demote") ? "demote" : "promote";
  await c.sock.groupParticipantsUpdate(c.jid, [target], action);
  c.reply(`✅ ${action} complete.`);
}});
add("tagall", { admin: true, run: async c => {
  if (!c.isGroup) return c.reply("Group only.");
  const md = await c.sock.groupMetadata(c.jid);
  const mentions = md.participants.map(p => p.id);
  await c.sock.sendMessage(c.jid, { text: c.args.join(" ") || "📢 Attention everyone!", mentions }, { quoted: c.msg });
}});
add("groupinfo", { run: async c => {
  if (!c.isGroup) return c.reply("Group only.");
  const md = await c.sock.groupMetadata(c.jid);
  c.reply(`📌 ${md.subject}\nMembers: ${md.participants.length}\nID: ${md.id}`);
}});

// Honest integration placeholders: add a real provider/API before enabling these.
const integrations = {
  video: "Video downloader integration is not configured yet. Add a lawful media provider/API.",
  audio: "Audio downloader integration is not configured yet. Add a lawful media provider/API.",
  play: "Music search integration is not configured yet.",
  song: "Music search integration is not configured yet.",
  instagram: "Instagram downloader integration is not configured yet.",
  facebook: "Facebook downloader integration is not configured yet.",
  tiktok: "TikTok downloader integration is not configured yet.",
  ai: "AI integration is not configured yet. Add your AI provider API key.",
  chatgpt: "AI integration is not configured yet. Add your AI provider API key.",
  sticker: "Sticker conversion module is not configured yet.",
  audiosticker: "Audio sticker conversion module is not configured yet.",
  background: "Background editing needs an image-processing module/API.",
  vv: "For privacy, this bot will not bypass or retrieve someone else's view-once media.",
  viewonce: "For privacy, this bot will not bypass or retrieve someone else's view-once media."
};
for (const [name, message] of Object.entries(integrations)) {
  if (!commands[name]) add(name, { run: async c => c.reply("ℹ️ " + message) });
}

// Generate a searchable catalogue of 1,000+ planned command names.
// These are menu/catalogue entries, NOT falsely advertised as implemented features.
const planned = [
  "weather forecast currency time calculator convert reminder timer",
  "couple ship love slap hug kiss highfive pat cry laugh",
  "cat dog fox panda bird fact animalfact",
  "ascii reverse upper lower fancy text emoji emojimix",
  "qr readqr shortlink screenshot fetch url",
  "poll vote choose random dice coinflip rps trivia quiz",
  "profile setbio setname avatar groupdesc setsubject",
  "antilink welcome goodbye rules warn warnings resetwarn",
  "stickerpack take steal circle tovideo tomp3",
  "summarize explain grammar translate urdu english arabic",
  "lyrics wikipedia news search image",
  "backup settings stats report feedback"
].join(" ").split(/\s+/);

for (const base of planned) {
  if (!commands[base]) commands[base] = {
    run: async c => c.reply(`🧩 ..${base} is listed in the command catalogue but is not implemented yet.`)
  };
}

// Add 1,000 uniquely numbered catalogue slots for future custom modules.
// These are clearly marked as unimplemented until you add their handlers.
for (let i = 1; i <= 1000; i++) {
  const name = `cmd${String(i).padStart(4, "0")}`;
  commands[name] = {
    run: async c => c.reply(`🧩 ${name} is a reserved command slot. Add its feature in commands/core.js.`)
  };
}

module.exports = commands;