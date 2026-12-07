const express = require('express');
const cors = require('cors');
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
let sock;
async function startPair(phone) {
  const { state, saveCreds } = await useMultiFileAuthState('./auth-' + phone);
  sock = makeWASocket({ logger: pino({level:'silent'}), auth: state, printInTerminal: false, browser: ["Mr Ismail Bot", "Chrome", "1.0"] });
  sock.ev.on('creds.update', saveCreds);
  const code = await sock.requestPairingCode(phone);
  return code;
}
app.post('/pair', async (req,res)=>{
  try {
    const { phone } = req.body;
    const code = await startPair(phone);
    res.json({ success: true, code });
  } catch(e){ res.json({ success: false, error: e.message }) }
});
app.listen(process.env.PORT || 3000, ()=> console.log("Server Online ✅"));
