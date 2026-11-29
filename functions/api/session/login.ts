interface Env { SPIDY_GATE_PASSWORD: string; SPIDY_SESSION_SECRET: string }
const enc=new TextEncoder();
function b64url(bytes:Uint8Array){let s="";for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
async function hmac(value:string,secret:string){const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(value))))}
function constantTimeEqual(a:string,b:string){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
export const onRequestPost:PagesFunction<Env>=async({request,env})=>{
 if(!env.SPIDY_GATE_PASSWORD||!env.SPIDY_SESSION_SECRET)return Response.json({error:"GATE_NOT_CONFIGURED"}, {status:503});
 let body:{password?:string};try{body=await request.json()}catch{return Response.json({error:"INVALID_REQUEST"},{status:400})}
 if(typeof body.password!=="string"||!constantTimeEqual(body.password,env.SPIDY_GATE_PASSWORD))return Response.json({error:"INVALID_PASSWORD"},{status:401});
 const payload=b64url(enc.encode(JSON.stringify({v:1,exp:Date.now()+12*60*60*1000})));
 const token=payload+"."+await hmac(payload,env.SPIDY_SESSION_SECRET);
 return new Response(JSON.stringify({ok:true}),{status:200,headers:{"content-type":"application/json","set-cookie":`spidy_gate_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=43200`,"cache-control":"no-store"}});
};
