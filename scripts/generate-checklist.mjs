import {writeFile,mkdir,readFile} from "node:fs/promises";
const entries=[
  [
    "Sprawdź instrukcję pracodawcy",
    "Wybierz format i rozmiar pliku zgodny z ogłoszeniem lub formularzem."
  ],
  [
    "Użyj dokumentu z tekstem",
    "PDF powinien pozwalać zaznaczyć i skopiować tekst; unikaj skanu bez warstwy tekstowej."
  ],
  [
    "Uprość układ",
    "Jeśli nie znasz wymagań systemu, wybierz prosty układ. Ogranicz złożone tabele i pola tekstowe."
  ],
  [
    "Nazwij sekcje jasno",
    "Użyj nazw takich jak Doświadczenie zawodowe, Umiejętności i Wykształcenie."
  ],
  [
    "Sprawdź dane kontaktowe",
    "Podaj aktualny email i telefon w łatwo widocznym miejscu, w zwykłym tekście."
  ],
  [
    "Wypisz najważniejsze wymagania",
    "Porównaj ogłoszenie z doświadczeniem i zaznacz prawdziwe dopasowania."
  ],
  [
    "Użyj właściwego słownictwa",
    "Nazwy narzędzi i kompetencji z oferty stosuj tylko wtedy, gdy rzeczywiście je znasz."
  ],
  [
    "Pokaż konkretne zadania",
    "Opisuj czynność, zakres i rezultat, jeśli go znasz. Nie wymyślaj liczb."
  ],
  [
    "Uporządkuj doświadczenie",
    "Zastosuj spójne daty, prawdziwe nazwy stanowisk i logiczną kolejność."
  ],
  [
    "Usuń zbędne informacje",
    "Zostaw fakty związane z ofertą. Nie dodawaj danych wrażliwych bez potrzeby."
  ],
  [
    "Zweryfikuj każdą sugestię AI",
    "Korzystaj ze zanonimizowanej treści. Sprawdź, czy AI nie dopisało kompetencji lub wyników."
  ],
  [
    "Przeczytaj gotowy plik",
    "Sprawdź polskie znaki, literówki, podział stron i przypadkowe pozostałości szablonu."
  ],
  [
    "Wykonaj test kopiowania",
    "Wklej tekst PDF do prostego edytora. Sprawdź kolejność i kompletność. To nie test konkretnego ATS."
  ],
  [
    "Sprawdź załącznik i formularz",
    "Wybierz właściwą wersję CV, nazwij plik czytelnie i uzupełnij wymagane pola."
  ],
  [
    "Zapisz wersję i datę aplikacji",
    "Zachowaj kopię wysłanego CV oraz informację, na które stanowisko aplikujesz."
  ]
];
function makePdf(entries){
 const pl="ąćęłńóśźżĄĆĘŁŃÓŚŹŻ",glyphs="aogonek cacute eogonek lslash nacute oacute sacute zacute zdotaccent Aogonek Cacute Eogonek Lslash Nacute Oacute Sacute Zacute Zdotaccent".split(" ");
 const hex=(n,l=2)=>n.toString(16).toUpperCase().padStart(l,"0");
 const encode=s=>Array.from(s,c=>{let i=pl.indexOf(c);if(i>=0)return hex(128+i);let n=c.charCodeAt(0);if(n<32||n>126)throw Error("Unsupported glyph "+c);return hex(n)}).join("");
 const wrap=(s,max=83)=>{let lines=[],line="";for(const word of s.split(" ")){if(line&&line.length+word.length+1>max){lines.push(line);line=word}else line+=(line?" ":"")+word}if(line)lines.push(line);return lines};
 const cmap="/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Polish def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n1 beginbfrange\n<20> <7E> <0020>\nendbfrange\n18 beginbfchar\n"+Array.from(pl,(c,i)=>`<${hex(128+i)}> <${hex(c.charCodeAt(0),4)}>`).join("\n")+"\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend end";
 const stream=s=>`<< /Length ${s.length} >>\nstream\n${s}\nendstream`;
 const font=face=>`<< /Type /Font /Subtype /Type1 /BaseFont /${face} /Encoding << /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [128 /${glyphs.join(" /")}] >> /ToUnicode 6 0 R >>`;
 const pages=[];
 for(let page=0;page<2;page++){
  const ops=[];const rect=(x,y,w,h,color)=>ops.push(`${color} rg ${x} ${y} ${w} ${h} re f`);const stroke=(x,y,w,h)=>ops.push(`0.04 0.33 0.41 RG 0.8 w ${x} ${y} ${w} ${h} re S`);const text=(x,y,s,size=11,bold=false,col="0.09 0.15 0.19")=>ops.push(`${col} rg BT /${bold?"F2":"F1"} ${size} Tf 1 0 0 1 ${x} ${y} Tm <${encode(s)}> Tj ET`);const line=(x,y,x2,y2)=>ops.push(`0.72 0.79 0.83 RG 0.6 w ${x} ${y} m ${x2} ${y2} l S`);
  rect(0,0,595,842,"0.97 0.98 0.98");rect(0,792,595,50,"0.04 0.33 0.41");
  text(40,812,"SKUTECZNE CV / DAVMAX DESIGN",12,true,"1 1 1");
  text(40,767,page===0?"01 / 02   PRZYGOTOWANIE DOKUMENTU":"02 / 02   OSTATNIA KONTROLA",10,true,"0.03 0.37 0.48");
  text(40,738,page===0?"Checklista ATS: 15 kontroli":"Sprawdź przed aplikacją",25,true);
  text(40,716,page===0?"Zaznacz każdy punkt dopiero po jego sprawdzeniu.":"Zapisz konkretne zadanie do poprawy i wyślij właściwą wersję CV.",11);
  let y=691;
  const start=page===0?0:8,end=page===0?8:15;
  for(let i=start;i<end;i++){
   const heading={0:"FORMAT I STRUKTURA",5:"DOPASOWANIE DO OFERTY",8:"TREŚĆ I WIARYGODNOŚĆ",11:"KONTROLA PRZED WYSŁANIEM"}[i];
   if(heading){rect(40,y-16,515,20,"0.86 0.90 0.92");text(49,y-9,heading,10,true);y-=29}
   rect(40,y-39,515,43,"1 1 1");stroke(49,y-14,11,11);text(68,y-11,`${String(i+1).padStart(2,"0")}  ${entries[i][0]}`,12,true);
   const lines=wrap(entries[i][1],83);lines.forEach((s,j)=>text(68,y-24-j*12,s,10));
   if(lines.length>2)throw Error("Too many lines");
   y-=49;
  }
  text(40,y-2,page===0?"Moje trzy najważniejsze poprawki":"Moje ostatnie zadanie przed wysłaniem",11,true);
  line(40,y-21,555,y-21);line(40,y-38,555,y-38);
  if(page===1){
   rect(40,70,515,100,"0.86 0.90 0.92");text(52,151,"Chcesz uporządkować cały proces?",13,true);
   text(52,134,"Skuteczne CV: poradnik, 5 szablonów DOCX i 30 przykładów przed i po.",10);
   text(52,119,"Sprawdź aktualną ofertę na stronie. Zakup jednorazowy, bez abonamentu.",10);
   rect(52,81,480,26,"0.04 0.33 0.41");text(63,90,"Zobacz poradnik: skutecznecv.davmax.pl",11,true,"1 1 1");
   text(40,54,"Źródła: eRecruiter i Pracuj.pl. Odnośniki w sekcji źródeł poradnika.",9);
  }
  text(40,38,"ATS wspiera rekrutację. Lista nie gwarantuje odczytu ani zaproszenia na rozmowę.",9);
  line(40,27,555,27);text(40,13,"DARMOWY MATERIAŁ / DO SAMODZIELNEJ PRACY",8,true);text(540,13,`${page+1}/2`,8,true);
  pages.push(ops.join("\n"));
 }
 const objs=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R 7 0 R] /Count 2 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 8 0 R >>",font("Helvetica"),font("Helvetica-Bold"),stream(cmap),"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 9 0 R /Annots [10 0 R] >>",stream(pages[0]),stream(pages[1]),"<< /Type /Annot /Subtype /Link /Rect [52 81 532 107] /Border [0 0 0] /A << /S /URI /URI (https://skutecznecv.davmax.pl/) >> >>"];
 let pdf="%PDF-1.4\n",offsets=[0];for(let i=0;i<objs.length;i++){offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${objs[i]}\nendobj\n`}
 const xref=pdf.length;pdf+=`xref\n0 ${offsets.length}\n0000000000 65535 f \n`+offsets.slice(1).map(o=>`${String(o).padStart(10,"0")} 00000 n \n`).join("")+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;return pdf;
}
const generated=makePdf(entries);
const path="assets/downloads/checklista-ats.pdf";
if(process.argv.includes("--check")){
  if(await readFile(path,"ascii")!==generated)throw new Error("PDF nie odpowiada generatorowi");
}else{
  await mkdir("assets/downloads",{recursive:true});
  await writeFile(path,generated,"ascii");
}
