// VLESS-over-WebSocket exit node for Vercel Functions (WebSocket beta).
// Xray on your VPS connects here (outbound) and traffic leaves from the Vercel region.
const http=require('node:http'),net=require('node:net'),dns=require('node:dns');
const{WebSocketServer}=require('ws');
const UUID=String(process.env.UUID||'').toLowerCase().replace(/-/g,'');
if(UUID.length!==32)console.error('Set the UUID environment variable (a valid UUID)');

const priv=a=>/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1|f[cd]|fe80)/i.test(a);
const lookup=(h,o,cb)=>dns.lookup(h,o,(e,a,f)=>{const l=Array.isArray(a)?a.map(x=>x.address):[a];if(!e&&l.some(priv))return cb(new Error('blocked'));cb(e,a,f)});

function parse(b){ // VLESS request header
 if(b.length<24||b.subarray(1,17).toString('hex')!==UUID)return;
 let o=18+b[17];if(b[o++]!==1)return;                // only TCP (cmd 1); no UDP, no mux
 const port=b.readUInt16BE(o);o+=2;const t=b[o++];let host;
 if(t===1){host=[...b.subarray(o,o+4)].join('.');o+=4}
 else if(t===2){const l=b[o++];host=b.toString('utf8',o,o+l);o+=l}
 else if(t===3){const p=[];for(let i=0;i<8;i++)p.push(b.readUInt16BE(o+i*2).toString(16));host=p.join(':');o+=16}
 else return;
 if(!host||(net.isIP(host)&&priv(host))||/^localhost$/i.test(host))return;
 return{ver:b[0],port,host,rest:b.subarray(o)}}

const server=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/plain'});r.end('ok')});
const wss=new WebSocketServer({server});
wss.on('connection',ws=>{
 let rem=null,ready=false,started=false,buf=[],sent=false;
 const close=()=>{try{ws.close()}catch{}if(rem)rem.destroy()};
 ws.on('message',d=>{d=Buffer.from(d);
  if(started){ready?rem.write(d):buf.push(d);return}
  started=true;const h=parse(d);if(!h)return close();
  rem=net.connect({host:h.host,port:h.port,lookup,noDelay:true},()=>{ready=true;if(h.rest.length)rem.write(h.rest);buf.forEach(x=>rem.write(x));buf=[]});
  rem.on('data',c=>{if(ws.readyState!==1)return;ws.send(sent?c:Buffer.concat([Buffer.from([h.ver,0]),c]));sent=true});
  rem.on('error',close);rem.on('close',close)});
 ws.on('close',close);ws.on('error',close)});
module.exports=server;
