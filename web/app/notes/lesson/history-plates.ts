import source from "@/lib/history-plates.json";

const groups:Record<string,number[]> = source.notes;
const assets:Record<string,string[]> = source.photos;
const aliases:Record<string,number>={
  주먹도끼:160,널무덤:9,독무덤유물:10,칠지도:164,철제갑옷:26,
  고령지산동고분군:25,가야연맹지도:24,익산미륵사지석탑:43,화순쌍봉사철감선사승탑:51,
  평창월정사8각9층석탑:52,경천사지10층석탑:53,금동연가7년명여래입상:56,부석사소조아미타여래좌상:61,
  석조미륵보살입상:58,독무덤:10,청자향로:77
};
const clean=(name:string)=>name.replace(/\s/g,"");
export function platesFor(id:string){
  return (groups[id]??[]).map(index=>{
    const [name,text,author,license,url,terms,exam]=assets[index];
    return {index,name,text,author,license,url,terms,exam,src:"/history-plates/"+index+".webp"};
  });
}
export function plateFor(id:string,title:string) {
  const name=clean(title);
  return platesFor(id).find(p=>p.index===aliases[name]||clean(p.name)===name);
}
