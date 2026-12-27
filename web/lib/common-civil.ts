import {createHash} from "node:crypto";
import {getAllExamTypes,getSubjectById} from "./exam-types";
import {archiveStem} from "./pool-stem";
import {poolFor} from "./pool-notes";
import {commonLanguageId,commonLanguageSources,commonLanguageStem,type CommonLanguage} from "./common-language";

export type CommonCivilSource={stem:string;label:string;base:string};
export type CommonCivilSubject={id:string;stem:string;title:string;sources:CommonCivilSource[];national?:{slug:string;note:string}};

// The registry uses separate IDs for historical fire-service subjects and
// certain exam-specific labels. Normalize those labels while preserving
// subjects that have genuinely different scopes (e.g. 형법총론 and 형법).
function sharedTitle(label:string){
  const title=label.replace(/^\((?:공개·경력|공개,경력|공개|경력|순경)\)\s*/,"")
    .replace(/\s*\((?:구버전|유공자|8급|지적)\)\s*$/g,"").replace(/\s+/g,"");
  return ({"지역사회간호":"지역사회간호학","생활영어":"영어"} as Record<string,string>)[title]??title;
}
function sourceLabel(examSlug:string,shortLabel:string,subjectLabel:string){
  if(examSlug.startsWith("9급-지방직-서울시"))return "서울시";
  if(examSlug.startsWith("9급-국가직"))return "국가직";
  if(examSlug.startsWith("9급-지방직"))return "지방직";
  if(examSlug==="경찰공무원")return "경찰";
  if(examSlug==="소방공무원"){
    const kind=subjectLabel.match(/^\(([^)]+)\)/)?.[1];
    return `소방${kind?" "+kind:""}${subjectLabel.includes("구버전")?" (구기출)":""}`;
  }
  return shortLabel;
}

let cached:CommonCivilSubject[]|undefined;
export function commonCivilSubjects():CommonCivilSubject[]{
  if(cached)return cached;
  const groups=new Map<string,CommonCivilSource[]>();
  const registered=new Set<string>();
  for(const exam of getAllExamTypes()){
    if(exam.category!=="civil")continue;
    for(const ref of [...exam.subjects.required,...exam.subjects.selectable??[]]){
      const subject=getSubjectById(ref.subjectId);
      const stem=archiveStem(exam.slug,ref.subjectId,ref.stem??subject?.questionPool?.stem);
      if(!subject||!stem||registered.has(stem)||!poolFor(stem))continue;
      registered.add(stem);
      const title=sharedTitle(subject.label);
      const sources=groups.get(title)??[];
      const label=sourceLabel(exam.slug,exam.shortLabel,subject.label);
      sources.push({stem,label,base:exam.routes.main+"/"+subject.slug});
      groups.set(title,sources);
    }
  }
  const result:CommonCivilSubject[]=[];
  for(const language of ["korean","english"] as CommonLanguage[]){
    const title=language==="korean"?"국어":"영어";
    const sources:CommonCivilSource[]=commonLanguageSources[language].map(source=>({...source}));
    for(const source of groups.get(title)??[])if(!sources.some(existing=>existing.stem===source.stem))sources.push(source);
    result.push({id:commonLanguageId(language),stem:commonLanguageStem(language),title,
      sources,national:{slug:title,note:language}});
    groups.delete(title);
  }
  for(const [title,sources] of groups){
    if(sources.length<2)continue;
    // Disambiguate multiple variants from the same examination body.
    const labelCounts=new Map<string,number>();
    for(const source of sources)labelCounts.set(source.label,(labelCounts.get(source.label)??0)+1);
    for(const source of sources){
      if((labelCounts.get(source.label)??0)>1){
        const suffix=source.stem.split("-").at(-1)!;
        source.label+=` · ${suffix}`;
      }
    }
    const national=title==="행정법총론"?{slug:"행정법",note:"admin-law"}:title==="행정학개론"?{slug:"행정학",note:"admin-pa"}:undefined;
    const id="civil-common-"+createHash("sha256").update(title).digest("hex").slice(0,16);
    result.push({id,title,stem:title+"-공통",sources,national});
  }
  return cached=result;
}

export function commonCivilFor(stem?:string){
  return stem?commonCivilSubjects().find(group=>group.sources.some(source=>source.stem===stem)):undefined;
}
