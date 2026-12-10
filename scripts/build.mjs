import { mkdir, readFile, readdir, writeFile, copyFile, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import {execFileSync} from "node:child_process";
execFileSync(process.execPath,["scripts/generate-checklist.mjs"],{stdio:"inherit"});
const out = "dist";
await rm(out,{recursive:true,force:true});
await mkdir(out+"/assets/img",{recursive:true});
for (const name of ["styles.css","app.js","theme.js","config.js","analytics.js","_headers"]) await copyFile(name,out+"/"+name);
let html=await readFile("index.html","utf8");
let total=0;
const report=[];
for (const name of (await readdir("assets/img")).sort()) {
  if (!name.endsWith(".jpg")) continue;
  const path="assets/img/"+name;
  const input=await readFile(path);
  const meta=await sharp(input).metadata();
  if (!meta.width || !meta.height) throw new Error("Missing image dimensions: "+name);
  const webp=await sharp(input).webp({quality:name.startsWith("demo-")?92:86, effort:6}).toBuffer();
  const useWebp=webp.length<input.length;
  const data=useWebp?webp:input;
  const hash=createHash("sha256").update(data).digest("hex").slice(0,12);
  const target="assets/img/"+name.replace(/\.jpg$/,"")+"."+hash+(useWebp?".webp":".jpg");
  await writeFile(out+"/"+target,data);
  html=html.replaceAll(path,target);
  html=html.replace(/<img\b[^>]*>/g,tag=>tag.includes('src="'+target+'"')?tag.replace(/>$/, ' width="'+meta.width+'" height="'+meta.height+'">'):tag);
  total+=data.length;
  report.push({name,sourceBytes:input.length,outputBytes:data.length,width:meta.width,height:meta.height});
}
await writeFile(out+"/index.html",html);
console.log(JSON.stringify({totalImageBytes:total,images:report},null,2));
if(total>700000) console.warn("Cel 700 kB nieosiągnięty; nie obniżono automatycznie jakości podglądów.");

// Publikujemy wyłącznie zatwierdzone materiały bezpłatne i poradniki.
const preview = ["deploy-preview","branch-deploy"].includes(process.env.CONTEXT);
for (const name of ["assets/downloads/checklista-ats.pdf","robots.txt","sitemap.xml","poradnik/cv-przyjazne-ats/index.html","poradnik/dopasowanie-cv/index.html"]) {
  const target=out+"/"+name;
  if(name.includes("/")) await mkdir(target.slice(0,target.lastIndexOf("/")),{recursive:true});
  if(name.endsWith(".html") && preview) {
    const source=await readFile(name,"utf8");
    await writeFile(target,source.replace("</head>",'<meta name="robots" content="noindex, nofollow"></head>'));
  } else if(name==="robots.txt" && preview) {
    await writeFile(target,"User-agent: *\nDisallow: /\n");
  } else await copyFile(name,target);
}
if(preview){const path=out+"/index.html";const source=await readFile(path,"utf8");await writeFile(path,source.replace("</head>",'<meta name="robots" content="noindex, nofollow"></head>'));}
