import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const dir=resolve(process.env.SITE_DIR || "dist");
const headerText=await readFile(resolve(dir,"_headers"),"utf8");
const headers=Object.fromEntries(headerText.split("\n").filter(line=>/^  [\w-]+:/.test(line)).map(line=>{const i=line.indexOf(":");return [line.slice(0,i).trim(),line.slice(i+1).trim()]}).filter(([name])=>name!=="Cache-Control"));
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".jpg":"image/jpeg",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/x-icon",".woff2":"font/woff2",".pdf":"application/pdf",".xml":"application/xml; charset=utf-8",".txt":"text/plain; charset=utf-8"};
createServer(async(req,res)=>{
  try {
    const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
    const file=resolve(dir,"."+ (pathname.endsWith("/")?pathname+"index.html":pathname));
    if(!file.startsWith(dir+sep)||!mime[extname(file)]) throw new Error("Not found");
    const data=await readFile(file);
    res.writeHead(200,{...headers,"Content-Type":mime[extname(file)]});
    res.end(data);
  } catch {res.writeHead(404);res.end("Not found");}
}).listen(Number(process.env.PORT||4173),"127.0.0.1");
