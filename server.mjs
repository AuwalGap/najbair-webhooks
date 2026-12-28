import http from 'node:http';
import crypto from 'node:crypto';
const secret = process.env.ALKISWAH_WEBHOOK_SECRET || '';
const seen = new Set();
function valid(raw, header) {
  if (!secret || !header) return !secret; // test mode before secret issued
  const p = Object.fromEntries(header.split(',').map(x => x.split('=')));
  if (Math.abs(Date.now()/1000 - Number(p.t)) > 300) return false;
  const exp = crypto.createHmac('sha256', secret).update(p.t + '.' + raw).digest('hex');
  return p.v1?.length === exp.length && crypto.timingSafeEqual(Buffer.from(p.v1,'hex'), Buffer.from(exp,'hex'));
}
http.createServer((req,res)=>{
  if (req.url === '/') { res.writeHead(200,{'Content-Type':'text/plain'}); return res.end('Najbair webhook server is live. Webhook: POST /webhooks/alkiswah'); }
  if (req.url === '/health') { res.writeHead(200,{'Content-Type':'application/json'}); return res.end('{"ok":true,"service":"najbair-webhooks"}'); }
  if (req.method !== 'POST' || req.url !== '/webhooks/alkiswah') { res.writeHead(404); return res.end('not found'); }
  let raw=''; req.on('data',c=>raw+=c); req.on('end',()=>{
    if (!valid(raw, req.headers['x-alkiswah-signature'])) { res.writeHead(401); return res.end('bad signature'); }
    const id = req.headers['x-alkiswah-delivery'];
    if (id && seen.has(id)) { res.writeHead(200); return res.end('duplicate ignored'); }
    if (id) seen.add(id);
    let event={}; try{event=JSON.parse(raw)}catch{}
    console.log(JSON.stringify({receivedAt:new Date().toISOString(),eventType:event.eventType,bookingRef:event.data?.bookingRef,status:event.data?.status,environment:event.data?.environment}));
    res.writeHead(200,{'Content-Type':'application/json'}); res.end('{"received":true}');
  });
}).listen(process.env.PORT||3000,()=>console.log('Najbair webhook server listening'));

// Keep Render free service awake: touch own health page every 5 minutes.
const selfUrl = process.env.RENDER_EXTERNAL_URL || 'https://najbair-webhooks.onrender.com';
setInterval(() => { fetch(selfUrl + '/health').catch(() => {}); }, 5 * 60 * 1000);
