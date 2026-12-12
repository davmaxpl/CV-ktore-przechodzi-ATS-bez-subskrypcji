import { mkdir, readFile, readdir, writeFile, copyFile, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import {execFileSync} from "node:child_process";
execFileSync(process.execPath,["scripts/generate-checklist.mjs"],{stdio:"inherit"});
const withPortrait = process.argv.includes("--portrait");
if (withPortrait && process.env.CI) throw new Error("Zdjęcie jest przeznaczone tylko do lokalnej paczki.");
const out = "dist";
await rm(out,{recursive:true,force:true});
await mkdir(out+"/assets/img",{recursive:true});
const fonts = "node_modules/@fontsource-variable/plus-jakarta-sans";
await mkdir(out+"/assets/fonts",{recursive:true});
for (const subset of ["latin","latin-ext"]) {
  await copyFile(fonts+"/files/plus-jakarta-sans-"+subset+"-wght-normal.woff2",out+"/assets/fonts/"+subset+".woff2");
}
await copyFile(fonts+"/LICENSE",out+"/assets/fonts/OFL.txt");
for (const name of ["styles.css","app.js","theme.js","config.js","analytics.js","_headers"]) await copyFile(name,out+"/"+name);
await copyFile("favicon.svg",out+"/favicon.svg");
const png=await sharp("favicon.svg").resize(64,64).png().toBuffer();
const ico=Buffer.alloc(22);ico.writeUInt16LE(1,2);ico.writeUInt16LE(1,4);ico[6]=64;ico[7]=64;ico.writeUInt16LE(1,10);ico.writeUInt16LE(32,12);ico.writeUInt32LE(png.length,14);ico.writeUInt32LE(22,18);
await writeFile(out+"/favicon.ico",Buffer.concat([ico,png]));
await sharp("assets/img/cover-real.jpg").resize(1200,630,{fit:"contain",background:"#f5f7f8"}).jpeg({quality:90}).toFile(out+"/assets/social-preview.jpg");
let html=await readFile("index.html","utf8");
let total=0;
const report=[];
// Tylko jawnie wybrany wariant lokalny odczytuje portret spoza repozytorium.
const images = (await readdir("assets/img")).filter(name => !name.startsWith("autor."));
if (withPortrait) {
  const initials = '<span class="portrait initials" aria-hidden="true">DŚ</span>';
  if (!html.includes(initials)) throw new Error("Nie znaleziono miejsca na zdjęcie autora.");
  html = html.replace(initials, '<img class="portrait" src="assets/img/autor.jpg" alt="Dawid Ślusarczyk" loading="lazy" decoding="async">');
  images.push("autor.jpg");
}
for (const name of images.sort()) {
  if (!name.endsWith(".jpg") || !html.includes("assets/img/"+name)) continue;
  const path="assets/img/"+name;
  const portrait = name === "autor.jpg";
  const input=await readFile(portrait ? "../Materialy-lokalne/autor.jpg" : path);
  const meta=await sharp(input).metadata();
  if (!meta.width || !meta.height) throw new Error("Missing image dimensions: "+name);
  const webp=await sharp(input).webp({quality:name.startsWith("demo-")?92:86, effort:6}).toBuffer();
  const useWebp=portrait || webp.length<input.length;
  const data=useWebp?webp:input;
  const hash=createHash("sha256").update(data).digest("hex").slice(0,12);
  const target="assets/img/"+name.replace(/\.jpg$/,"")+"."+hash+(useWebp?".webp":".jpg");
  await writeFile(out+"/"+target,data);
  html=html.replaceAll(path,target);
  html=html.replace(/<img\b[^>]*>/g,tag=>tag.includes('src="'+target+'"')?tag.replace(/>$/, ' width="'+meta.width+'" height="'+meta.height+'">'):tag);
  total+=data.length;
  report.push({name,sourceBytes:input.length,outputBytes:data.length,width:meta.width,height:meta.height});
}
if (!withPortrait && (html.includes("assets/img/autor.") || (await readdir(out+"/assets/img")).some(name=>name.startsWith("autor.")))) {
  throw new Error("Wariant publiczny nie może zawierać zdjęcia autora.");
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
