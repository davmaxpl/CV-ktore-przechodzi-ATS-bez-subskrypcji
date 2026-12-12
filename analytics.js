/* v1.3.3: basic consent, analytics only; docked root scroll fix. */
(function(){
"use strict";
const production=location.protocol==="https:"&&location.hostname==="skutecznecv.davmax.pl";
const local=location.hostname==="127.0.0.1"||location.hostname==="localhost";
const id=production?window.EBOOK_CONFIG?.analyticsMeasurementId:(local?"G-TEST000000":null);
const panel=document.querySelector("#analyticsConsent"),settings=document.querySelector("[data-analytics-settings]"),status=document.querySelector("#analyticsStatus");
const content=document.querySelector("#siteContent");
const preview=/^deploy-preview-\d+--skutecznecv\.netlify\.app$/.test(location.hostname);
if(!panel||!settings||!status||!content)return;
let returnFocus=null;
function setPanel(open){
 const docked=document.body.classList.contains("consent-docked");
 const y=docked?content.scrollTop:window.scrollY;
 if(open&&!docked){window.scrollTo({top:0,left:0,behavior:"instant"});}
 panel.hidden=!open;
 document.documentElement.classList.toggle("consent-docked",open);
 document.body.classList.toggle("consent-docked",open);
 if(open&&!docked){window.scrollTo({top:0,left:0,behavior:"instant"});content.scrollTop=y;}
 if(!open&&docked){window.scrollTo({top:y,left:0,behavior:"instant"});}
 if(!open){panel.querySelector("details").open=false;panel.scrollTop=0;}
}
function dismiss(){
 const focused=panel.contains(document.activeElement);
 setPanel(false);status.hidden=true;
 // Safari nie zawsze ustawia fokus na klikniętym przycisku w panelu.
 if(returnFocus||focused)(returnFocus||content).focus({preventScroll:true});
 returnFocus=null;
}
const key="skutecznecv.analytics.v1",ttl=180*86400000;
let active=false,loaded=false,scrolled=false;
const valid=/^G-[A-Z0-9]+$/.test(id||"");
if(valid)window["ga-disable-"+id]=true;
function read(){try{const x=JSON.parse(localStorage.getItem(key)||"null");return x&&["allow","deny"].includes(x.choice)&&x.expires>Date.now()?x.choice:null;}catch{return null;}}
function save(choice){try{localStorage.setItem(key,JSON.stringify({choice,expires:Date.now()+ttl}));return read()===choice;}catch{return false;}}
function clearCookies(){for(const item of document.cookie.split(";")){const name=item.trim().split("=")[0];if(/^_?scv_ga(?:_|$)/.test(name))document.cookie=name+"=; Max-Age=0; Path=/; SameSite=Lax"+(production?"; Secure":"");}}
function tag(){window.dataLayer.push(arguments);}
function pageLocation(){
 const url=new URL(location.href),clean=new URL(url.origin+url.pathname);
 const allowed={utm_source:/^(facebook|linkedin|instagram|youtube|tiktok|newsletter|google)$/,utm_medium:/^(organic_social|organic|email|referral)$/,utm_campaign:/^(checklista_ats|ebook_cv|poradnik_cv|skuteczne_cv)$/,utm_content:/^(post_[0-9]{1,3}|short_[0-9]{1,3}|karuzela_[0-9]{1,3})$/};
 for(const [name,pattern] of Object.entries(allowed)){const value=url.searchParams.get(name);if(value&&pattern.test(value))clean.searchParams.set(name,value);}
 return clean.href;
}
function referrer(){try{return new URL(document.referrer).origin+"/";}catch{return "";}}
function emit(name,params={}){if(active&&read()==="allow")tag("event",name,{...params,send_to:id,page_location:pageLocation(),page_referrer:referrer()});}
function start(){
 if(!valid||loaded||read()!=="allow")return;
 loaded=true;active=true;window["ga-disable-"+id]=false;
 window.dataLayer=window.dataLayer||[];window.gtag=tag;
 tag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 tag("set","ads_data_redaction",true);
 tag("js",new Date());
 tag("config",id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:"none",cookie_prefix:"scv",cookie_expires:15552000,cookie_update:false,page_location:pageLocation(),page_referrer:referrer()});
 const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(id);script.referrerPolicy="no-referrer";script.id="scv-google-tag";document.head.append(script);
 emit("page_view");if(location.pathname.startsWith("/poradnik/"))emit("article_view",{article_path:location.pathname});
}
function disable(){active=false;if(valid)window["ga-disable-"+id]=true;clearCookies();}
function show(){returnFocus=settings;setPanel(true);status.hidden=false;status.textContent=!valid?"Podgląd: pomiar jest wyłączony.":read()==="allow"?"Aktualnie: analityka dozwolona.":read()==="deny"?"Aktualnie: analityka odrzucona.":"Nie zapisano wyboru.";panel.querySelector("button").focus({preventScroll:true});}
function choose(choice){
 if(!valid){dismiss();return;}
 if(choice==="deny"){
   disable();
   if(!save("deny")){try{localStorage.removeItem(key);}catch{}status.hidden=false;status.textContent="Pomiar wyłączono w tej karcie. Nie udało się zapisać ustawienia; sprawdź ustawienia przeglądarki.";return;}
   if(loaded){location.reload();return;}
 }else{
   if(!save("allow")){disable();status.hidden=false;status.textContent="Nie można zapisać zgody. Pomiar pozostaje wyłączony.";return;}
   start();
 }
 dismiss();
}
settings.hidden=false;settings.addEventListener("click",show);
panel.querySelectorAll("[data-analytics-choice]").forEach(b=>b.addEventListener("click",()=>choose(b.dataset.analyticsChoice)));
function resetDockedRoot(){
 if(!document.body.classList.contains("consent-docked"))return;
 // Chromium may scroll the fixed body itself during native fragment navigation.
 // Only siteContent is intended to be a scroll container.
 for(const el of [document.documentElement,document.body]){if(el.scrollTop||el.scrollLeft)el.scrollTo({top:0,left:0,behavior:"instant"});}
 if(window.scrollY||window.scrollX)window.scrollTo({top:0,left:0,behavior:"instant"});
}
function dockAnchor(hash){
 if(!document.body.classList.contains("consent-docked")||!hash)return;
 let target;try{target=document.getElementById(decodeURIComponent(hash.slice(1)));}catch{return;}
 if(!target||!content.contains(target))return;
 const header=document.querySelector("#siteHeader");
 const offset=(header?.getBoundingClientRect().height||0)+12;
 resetDockedRoot();
 content.scrollTo({top:content.scrollTop+target.getBoundingClientRect().top-content.getBoundingClientRect().top-offset,behavior:"instant"});
 resetDockedRoot();
}
document.addEventListener("click",event=>{
 if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!document.body.classList.contains("consent-docked"))return;
 const link=event.target.closest?.('a[href^="#"]');
 if(!link||!link.hash)return;
 let target;try{target=document.getElementById(decodeURIComponent(link.hash.slice(1)));}catch{return;}
 if(!target||!content.contains(target))return;
 event.preventDefault();
 if(location.hash!==link.hash)history.pushState(null,"",link.hash);
 dockAnchor(link.hash);
});
function alignFragment(){
 if(!document.body.classList.contains("consent-docked"))return;
 resetDockedRoot();
 dockAnchor(location.hash);
 requestAnimationFrame(()=>{resetDockedRoot();dockAnchor(location.hash);});
}
window.addEventListener("scroll",resetDockedRoot,{passive:true});
document.body.addEventListener("scroll",resetDockedRoot,{passive:true});
window.addEventListener("hashchange",alignFragment);
window.addEventListener("pageshow",alignFragment);
if(!valid){
 if(preview){document.querySelector("#analyticsMessage").textContent="Cookies analityczne Google Analytics do pomiaru ruchu. Podgląd bez pomiaru.";setPanel(true);alignFragment();}
 return;
}
const initial=read();if(initial==="allow")start();else{clearCookies();setPanel(initial!=="deny");}
if(!panel.hidden&&location.hash)alignFragment();
window.addEventListener("storage",e=>{if(e.key===key||e.key===null){if(loaded&&read()!=="allow"){disable();location.reload();}else if(read()==="allow"){dismiss();start();}else setPanel(read()!=="deny");}});
document.addEventListener("visibilitychange",()=>{if(loaded&&read()!=="allow"){disable();location.reload();}});
document.addEventListener("click",e=>{const a=e.target.closest?.("a");if(!a)return;if(a.hasAttribute("data-checklist-download"))emit("checklist_download",{file_name:"checklista-ats.pdf"});if(a.matches("[data-buy-btn],[data-quick-buy]"))emit("buy_click",{payment_provider:"naffy"});},{capture:true});
function scrollProgress(){const docked=document.body.classList.contains("consent-docked");const h=docked?content.scrollHeight:document.documentElement.scrollHeight;const height=docked?content.clientHeight:innerHeight;const y=docked?content.scrollTop:scrollY;if(active&&!scrolled&&read()==="allow"&&h>height&&(y+height)/h>=.9){scrolled=true;emit("scroll_90");}}
window.addEventListener("scroll",scrollProgress,{passive:true});
content.addEventListener("scroll",scrollProgress,{passive:true});
})();
