import defaultContent from "../../../content/site-default.json";

const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
async function sign(secret,value){
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const bytes=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value));
 return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
}
async function authorized(request,secret){
 if(!secret)return false;
 const token=(request.headers.get("cookie")||"").split(";").map(v=>v.trim()).find(v=>v.startsWith("ug_admin="))?.slice(9);
 if(!token)return false;
 const [expires,signature,extra]=token.split(".");
 if(extra||!/^\d+$/.test(expires)||Number(expires)<Math.floor(Date.now()/1000))return false;
 return signature===await sign(secret,expires);
}
function validContent(value){
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 if(!value.pages||typeof value.pages!=="object"||!value.settings||typeof value.settings!=="object")return false;
 if(!Array.isArray(value.products)||!Array.isArray(value.posts))return false;
 if(Object.keys(value.pages).length>60||value.products.length>2000||value.posts.length>1000)return false;
 return true;
}
export async function onRequestGet({request,env}){
 if(request.headers.get("origin")&&request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Invalid request origin."},403);
 if(!(await authorized(request,env.ADMIN_PASSWORD)))return json({error:"Please sign in to manage your website."},401);
 if(!env.MEDIA_BUCKET)return json({error:"R2 binding MEDIA_BUCKET is not configured. Add the uniquegiftnest-media bucket binding and redeploy."},503);
 let object=await env.MEDIA_BUCKET.get("site/content.json");
 if(!object){await env.MEDIA_BUCKET.put("site/content.json",JSON.stringify(defaultContent),{httpMetadata:{contentType:"application/json; charset=utf-8"}});return json({content:defaultContent,source:"starter"});}
 try{return json({content:await object.json(),source:"r2"});}catch{return json({error:"Saved site content is invalid JSON. Restore from the last saved backup."},500);}
}
export async function onRequestPut({request,env}){
 if(request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Invalid request origin."},403);
 if(!(await authorized(request,env.ADMIN_PASSWORD)))return json({error:"Please sign in again."},401);
 if(!env.MEDIA_BUCKET)return json({error:"R2 binding MEDIA_BUCKET is not configured."},503);
 const length=Number(request.headers.get("content-length")||0);
 if(length>2*1024*1024)return json({error:"Content is too large. Maximum 2 MB."},413);
 let body;try{body=await request.json()}catch{return json({error:"Invalid JSON."},400);}
 if(!validContent(body.content))return json({error:"The content structure is incomplete or exceeds the allowed collection size."},400);
 const serialized=JSON.stringify(body.content);
 if(serialized.length>2*1024*1024)return json({error:"Content is too large. Maximum 2 MB."},413);
 await env.MEDIA_BUCKET.put("site/content.json",serialized,{httpMetadata:{contentType:"application/json; charset=utf-8",cacheControl:"no-store"}});
 return json({ok:true,savedAt:new Date().toISOString()});
}
