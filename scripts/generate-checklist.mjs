import {writeFile,mkdir,readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {PDFDocument,PDFString,rgb} from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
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

const polish="ąćęłńóśźżĄĆĘŁŃÓŚŹŻ";
export async function embedFonts(pdf){
 pdf.registerFontkit(fontkit);
 const load=async(stem,folder)=>{
  const root=new URL("../node_modules/@expo-google-fonts/noto-sans/",import.meta.url);
  for(const name of [folder+"/"+stem+".ttf",stem+".ttf"]){
   try{return await readFile(new URL(name,root));}catch(e){if(e.code!=="ENOENT")throw e;}
  }
  throw Error("Nie znaleziono fontu "+stem);
 };
 const fonts=[await pdf.embedFont(await load("NotoSans_400Regular","400Regular"),{subset:false}),await pdf.embedFont(await load("NotoSans_700Bold","700Bold"),{subset:false})];
 for(const font of fonts){const supported=new Set(font.getCharacterSet());for(const c of polish){if(!supported.has(c.codePointAt(0)))throw Error("Brak glifu "+c);}}
 return fonts;
}
const rgbOf=s=>rgb(...s.split(" ").map(Number));
export async function makePdf(){
 const pdf=await PDFDocument.create({updateMetadata:false});
 pdf.setTitle("Skuteczne CV: Checklista ATS");pdf.setAuthor("DAVMAX Design");
 pdf.setCreationDate(new Date("2026-12-10T00:00:00Z"));pdf.setModificationDate(new Date("2026-12-10T00:00:00Z"));
 const [regular,boldFont]=await embedFonts(pdf);
 const wrap=(s)=>{let lines=[],line="";for(const word of s.split(" ")){const next=line?line+" "+word:word;if(line&&regular.widthOfTextAtSize(next,10)>477){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);return lines;};
 for(let page=0;page<2;page++){
  const p=pdf.addPage([595,842]);
  const rect=(x,y,w,h,col)=>p.drawRectangle({x,y,width:w,height:h,color:rgbOf(col)});
  const stroke=(x,y,w,h)=>p.drawRectangle({x,y,width:w,height:h,borderColor:rgbOf("0.04 0.33 0.41"),borderWidth:.8});
  const text=(x,y,s,size=11,bold=false,col="0.09 0.15 0.19")=>{
   const font=bold?boldFont:regular;
   if(x+font.widthOfTextAtSize(s,size)>555.5)throw Error("Tekst przekracza margines: "+s);
   p.drawText(s,{x,y,size,font,color:rgbOf(col)});
  };
  const line=(x,y,x2,y2)=>p.drawLine({start:{x,y},end:{x:x2,y:y2},thickness:.6,color:rgbOf("0.72 0.79 0.83")});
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

  if(page===1){
   const ref=pdf.context.register(pdf.context.obj({Type:"Annot",Subtype:"Link",Rect:[52,81,532,107],Border:[0,0,0],A:{S:"URI",URI:PDFString.of("https://skutecznecv.davmax.pl/")}}));
   p.node.addAnnot(ref);
  }
 }
 return Buffer.from(await pdf.save({useObjectStreams:false,addDefaultPage:false,updateFieldAppearances:false}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const generated=await makePdf(),path="assets/downloads/checklista-ats.pdf";
 if(process.argv.includes("--check")){if(!(await readFile(path)).equals(generated))throw Error("PDF nie odpowiada generatorowi");}
 else{await mkdir("assets/downloads",{recursive:true});await writeFile(path,generated);}
}
