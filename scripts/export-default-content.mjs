import fs from "node:fs/promises";
import path from "node:path";
const root=process.cwd();
async function collection(dir){try{const names=(await fs.readdir(dir)).filter(x=>x.endsWith(".json")).sort();return await Promise.all(names.map(async n=>JSON.parse(await fs.readFile(path.join(dir,n),"utf8"))))}catch{return []}}
async function read(file,fallback={}){try{return JSON.parse(await fs.readFile(file,"utf8"))}catch{return fallback}}
const settings=await read(path.join(root,"content/settings.json"),{});
const legacyPages=await collection(path.join(root,"content/pages"));
const products=await collection(path.join(root,"content/products"));
const posts=await collection(path.join(root,"content/blog"));
const pageMap=new Map(legacyPages.map(p=>[p.slug,p]));
let blockId=0;
const make=(type,props)=>({type,props:{id:`${type.toLowerCase()}-${++blockId}`,...props}});
const hero=(heading,body,eyebrow="Gifts with a personal touch",buttonLabel="Explore gift ideas",buttonUrl="/shop/")=>make("Hero",{eyebrow,heading,body,buttonLabel,buttonUrl,alignment:"left",tone:"lavender",imageUrl:""});
const text=(heading,body,eyebrow="")=>make("TextSection",{eyebrow,heading,body,alignment:"left"});
const grid=(heading,category="All")=>make("ProductGrid",{heading,category,limit:9});
const categoryCards=make("CategoryCards",{heading:"Gifts for life's lovely moments",intro:"Find something meaningful for every celebration."});
const page=(slug,title,blocks,legacy={})=>({title:legacy.title||title,seoTitle:legacy.seo_title||"",seoDescription:legacy.seo_description||legacy.description||"",data:{root:{props:{pageTitle:legacy.heading||title,seoDescription:legacy.seo_description||legacy.description||""}},content:blocks}});
const homeLegacy={...(pageMap.get("home")||{}),heading:settings.home_heading||"Make every gift feel uniquely theirs.",seo_title:settings.home_seo_title||"Personalized Gifts | UniqueGiftNest",seo_description:settings.home_seo_description||"Discover thoughtful personalized gifts for weddings, birthdays and new babies."};
const content={
 version:1,
 settings:{brand:settings.brand||"UniqueGiftNest",tagline:settings.tagline||"Personalized gifts made meaningful.",site_url:settings.site_url||"",contact_email:settings.contact_email||"",whatsapp_number:settings.whatsapp_number||"",google_site_verification:settings.google_site_verification||""},
 pages:{
  home:page("home","Make every gift feel uniquely theirs.",[
   hero(settings.home_heading||"Make every gift feel uniquely theirs.",settings.home_intro||"Thoughtful personalized gifts for the moments that matter — chosen to make someone feel truly special.",settings.home_eyebrow||"Gifts with a personal touch","Explore gift ideas","/shop/"),
   categoryCards,
   grid("Featured personalized gifts","Featured"),
   text(settings.home_about_heading||"Thoughtful finds. Personal memories.",settings.home_about_text||"UniqueGiftNest helps you discover personalized gifts for the people and milestones you treasure.")
  ],homeLegacy),
  wedding:page("wedding","Wedding Gifts",[hero((pageMap.get("wedding")||{}).heading||"Personalized Wedding Gifts",(pageMap.get("wedding")||{}).intro||"Celebrate their story with a personal touch.","For the happy couple"),text("Thoughtful wedding gifts",(pageMap.get("wedding")||{}).body||"Discover meaningful gifts for weddings and anniversaries."),grid("Wedding gift ideas","Wedding")],pageMap.get("wedding")||{}),
  birthday:page("birthday","Birthday Gifts",[hero((pageMap.get("birthday")||{}).heading||"Personalized Birthday Gifts",(pageMap.get("birthday")||{}).intro||"Make their day feel one of a kind.","Make a wish"),text("A birthday made personal",(pageMap.get("birthday")||{}).body||"Find a thoughtful gift for someone special."),grid("Birthday gift ideas","Birthday")],pageMap.get("birthday")||{}),
  "new-baby":page("new-baby","New Baby Gifts",[hero((pageMap.get("new-baby")||{}).heading||"Personalized New Baby Gifts",(pageMap.get("new-baby")||{}).intro||"Welcome a little one with something special.","A little bundle of joy"),text("Welcome the newest arrival",(pageMap.get("new-baby")||{}).body||"Celebrate a new arrival with a personal keepsake."),grid("New baby gift ideas","New Baby")],pageMap.get("new-baby")||{}),
  shop:page("shop","Shop Personalized Gifts",[hero((pageMap.get("shop")||{}).heading||"Shop Personalized Gifts",(pageMap.get("shop")||{}).intro||"Explore meaningful gifts for every occasion.","Find their perfect gift"),grid("All personalized gifts","All")],pageMap.get("shop")||{}),
  about:page("about","About UniqueGiftNest",[hero((pageMap.get("about")||{}).heading||"A little more meaningful",(pageMap.get("about")||{}).intro||"Thoughtful finds for life's lovely moments.","Our story","Learn more","/shop/"),text("Our story",(pageMap.get("about")||{}).body||"UniqueGiftNest helps you discover personalized gifts for the people you treasure.")],pageMap.get("about")||{}),
  contact:page("contact","Contact",[hero((pageMap.get("contact")||{}).heading||"We'd love to hear from you",(pageMap.get("contact")||{}).intro||"Have a question or suggestion? Get in touch.","Say hello"),text("Contact UniqueGiftNest",(pageMap.get("contact")||{}).body||"Send us a message at the email address listed below."),make("ContactInfo",{heading:"Get in touch",intro:"Have a question or suggestion? Send us a message."})],pageMap.get("contact")||{})
 },
 products:products.map((p,i)=>({...p,id:p.id||p.slug||`product-${i+1}`})),
 posts:posts.map((p,i)=>({...p,id:p.id||p.slug||`post-${i+1}`}))
};
const target=path.join(root,"content/site-default.json");
await fs.writeFile(target,JSON.stringify(content,null,2)+"\n");
console.log(`Prepared visual CMS defaults: ${Object.keys(content.pages).length} pages, ${content.products.length} products, ${content.posts.length} articles.`);
