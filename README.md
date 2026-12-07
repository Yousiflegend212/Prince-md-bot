# PRINCE MINI BOT

WhatsApp Multi-Device starter using Baileys and JavaScript.

## Install
1. Install Node.js 18 or newer.
2. Extract this folder.
3. Run `npm install`.
4. Open `config.js` and replace `ownerNumbers` with your WhatsApp number (country code, digits only).
5. Run `npm start` and scan the QR code from WhatsApp > Linked devices.

## Prefix
The configured prefix is `..` (two dots). Example: `..menu`.

## Included working examples
- `..menu`, `..help`, `..ping`, `..alive`, `..joke`
- `..block <number>` and `..unblock <number>` (owner only)
- `..kick @user`, `..promote @user`, `..demote @user`, `..tagall`, `..groupinfo` (admins)

## About the 1,000+ catalogue
The project includes 1,000 reserved `..cmd0001`–`..cmd1000` slots plus named feature ideas. These are placeholders, not 1,000 completed features. Add real handlers and required APIs/modules before using them.

## Integrations still required
Downloaders, AI, image background removal, audio stickers, and advanced media conversion need provider APIs or additional packages. Do not paste private API keys into public repositories.

## Privacy and safety
The `..vv` / `..viewonce` commands deliberately do not bypass another person's view-once privacy. Only use media you have permission to download or process. Follow WhatsApp terms and local law.

## Troubleshooting
- If QR does not appear, stop and rerun `npm start`.
- If logged out, remove the local `session` folder and link the device again.
- Keep the session folder private; it grants access to your WhatsApp account.
- Baileys is an unofficial library and can break when WhatsApp changes.
