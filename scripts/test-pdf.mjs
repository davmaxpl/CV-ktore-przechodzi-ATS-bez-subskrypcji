import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {PDFDocument} from "pdf-lib";
import sharp from "sharp";
import {embedFonts} from "./generate-checklist.mjs";
const dir="pdf-report",path="assets/downloads/checklista-ats.pdf";
await mkdir(dir,{recursive:true});
const fonts=execFileSync("pdffonts",[path],{encoding:"utf8"});
console.log(fonts);
const rows=fonts.trim().split("\n").slice(2);
assert.equal(rows.length,2,"Dwa osadzone fonty");
for(const row of rows)assert.match(row,/yes\s+no\s+yes\s+\d+\s+\d+\s*$/,"Pełny font musi być osadzony i mieć mapę Unicode");
const text=execFileSync("pdftotext",["-layout",path,"-"],{encoding:"utf8"});
await writeFile(dir+"/checklista-tekst.txt",text);
for(const expected of ["Sprawdź przed aplikacją","TREŚĆ I WIARYGODNOŚĆ","Sprawdź instrukcję pracodawcy","Uprość układ","Źródła: eRecruiter i Pracuj.pl."])assert.ok(text.includes(expected),expected);
execFileSync("pdftoppm",["-png","-r","144",path,dir+"/checklista"]);
for(const n of [1,2]){
 const meta=await sharp(dir+"/checklista-"+n+".png").metadata();
 assert.ok(meta.width>=1189&&meta.height>=1683);
 const data=await sharp(dir+"/checklista-"+n+".png").removeAlpha().greyscale().raw().toBuffer();
 assert.ok(data.filter(x=>x<100).length>10000,"Strona nie jest pusta");
}
const accented="ąćęłńóśźżĄĆĘŁŃÓŚŹŻ",basic="acelnoszzACELNOSZZ";
const pdf=await PDFDocument.create(),[regular,bold]=await embedFonts(pdf),page=pdf.addPage([720,160]);
for(const [row,font] of [regular,bold].entries()){
 for(let i=0;i<accented.length;i++){
  const x=i*40+5;
  page.drawText(accented[i],{x,y:130-row*80,size:22,font});
  page.drawText(basic[i],{x,y:90-row*80,size:22,font});
 }
}
await writeFile(dir+"/glify.pdf",await pdf.save());
execFileSync("pdftoppm",["-png","-r","144","-singlefile",dir+"/glify.pdf",dir+"/glify"]);
const pixels=async(left,top)=>sharp(dir+"/glify.png").extract({left,top,width:80,height:80}).removeAlpha().greyscale().raw().toBuffer();
for(let row=0;row<2;row++)for(let i=0;i<accented.length;i++){
 const a=await pixels(i*80,row*160),b=await pixels(i*80,row*160+80);
 const ink=a.filter(x=>x<128).length,baseInk=b.filter(x=>x<128).length,diff=a.filter((x,j)=>Math.abs(x-b[j])>80).length;
 console.log(`${row===0?"regular":"bold"} ${accented[i]}: ink=${ink} base=${baseInk} diff=${diff}`);
 assert.ok(ink>20&&baseInk>20,"Pusty glif lub litera bazowa: "+accented[i]);
 assert.ok(diff>=5,"Brak różnicy z literą bazową: "+accented[i]);
}
await writeFile(dir+"/checklista-ats.pdf",await readFile(path));
console.log("PDF: osadzenie fontów, tekst, render dwóch stron oraz 36 glifów OK.");
