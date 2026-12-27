export const regions = ["Gobolka Banaadir","Galmudug","Puntland","Jubbaland","Hirshabelle","Koonfur Galbeed","Waqooyi Bari"];
// Leadership and candidate directories stay out of navigation, the sitemap and search
// until real records are published. Set to true once the pages have content.
export const directoryPublished = { leadership: false, candidates: false } as const;
/** Somali is the default; only /en is English. */
export const isEnglishPath = (pathname: string) => pathname === "/en" || pathname.startsWith("/en/");
export const contactEmails = {
  general: "info@xis.so",
  support: "support@xis.so",
} as const;
export const stats = [{value:"15+",label:"Da'da xubinnimada"},{value:"7",label:"Maamul Goboleed"},{value:"2",label:"Luqadood"},{value:"1",label:"Xubin, hal cod"}];
export const pillars = [
  {icon:"01",title:"Awood-siinta Dhalinyarada",body:"Dhalinyarada laga bilaabo 15 sano waxay qayb ka noqonayaan go'aan-qaadashada iyo hoggaanka."},
  {icon:"02",title:"Dib-u-habaynta Dhaqaalaha",body:"Shaqo-abuur, hal-abuur teknoolaji, ganacsiyo yaryar iyo maalgashi Soomaaliyeed."},
  {icon:"03",title:"Aqoonta & Teknoolajiyada",body:"Waxbarasho la jaanqaadaysa suuqa shaqada, coding, AI iyo cilmiyada mustaqbalka."},
  {icon:"04",title:"Qurba-joogta",body:"Ka-qaybgal siyaasadeed oo ammaan ah, laba luqadoodna ku shaqeeya meel kasta oo dunida ah."}
];
export const pages: Record<string,{title:string;eyebrow:string;body:string}> = {
  about:{eyebrow:"Nagu saabsan",title:"Xisbiga Isbeddel-doonka Soomaaliyeed",body:"Macluumaadka guud ee XIS, magacyada website-ka lagu isticmaalo iyo meelaha laga helo barnaamijka, dastuurka, dukumentiyada, gobollada iyo hoggaanka la daabacay."},
  manifesto:{eyebrow:"Aragtida & Himilada",title:"Soomaaliya ka madax-bannaan eex, qabyaalad iyo dib-u-dhac",body:"Waxaan dhisaynaa qaran dhalinyaradu horseed u yihiin, muwaadin kastana xuquuqdiisa ka helo meel kasta oo uu joogo. Barnaamijkeennu wuxuu mudnaan siinayaa shaqo-abuurka, garsoorka madax-bannaan, waxbarashada, teknoolajiyada iyo ka-qaybgalka qurba-joogta."},
  constitution:{eyebrow:"Dastuurka",title:"Xeerar cad, xubinimo furan iyo dimuqraadiyad toos ah",body:"Dastuurka XIS wuxuu qeexayaa magaca, astaanta, xubinnimada laga bilaabo 15 sano, xuquuqda iyo waajibaadka xubnaha, iyo habka doorashooyinka gudaha ee lagu xaqiijinayo OTP."},
  candidates:{eyebrow:"Doorashooyinka",title:"Musharrixiin ay xubnuhu si toos ah u doortaan",body:"Marka diiwaangelinta musharrixiintu furanto, boggan waxaa ka muuqan doona sawirka, taariikh nololeedka, jagada, gobolka, barnaamijka iyo muuqaalka olole ee musharrax kasta."},
  leadership:{eyebrow:"Hoggaanka",title:"Hoggaan lagu doorto codka xubnaha",body:"Hoggaanka xisbiga wali lama dooran. Natiijada doorashada kadib, maamulka wuxuu halkan ku dari karaa hoggaamiyeyaasha, sawirradooda, xilalkooda iyo taariikh nololeedkooda."},
  news:{eyebrow:"Wararka",title:"Wararka iyo war-saxaafadeedyada XIS",body:"Maamulka ayaa boggan ka daabici kara warar, khudbado, bayaanno, dhacdooyin, muuqaallo iyo sawirro iyadoo aan code wax laga beddelin."},
  contact:{eyebrow:"Nala soo xiriir",title:"Codkaaga iyo fikraddaadu waa muhiim",body:"Xafiiska dhexe: Muqdisho, Soomaaliya. Xiriirka guud: info@xis.so. Taageerada website-ka iyo app-ka: support@xis.so."}
};
