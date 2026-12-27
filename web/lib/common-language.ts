export type CommonLanguage = "korean" | "english";

export const commonLanguageSources = {
  korean: [
    {stem:"9급-국가직-공무원-국어",label:"국가직",base:"/9급-국가직/국어"},
    {stem:"9급-지방직-공무원-국어",label:"지방직",base:"/9급-지방직/국어"},
    {stem:"9급-지방직-공무원-서울시-국어",label:"서울시",base:"/9급-지방직-서울시/국어"},
    {stem:"경찰공무원순경-국어",label:"경찰",base:"/경찰공무원/국어"},
    {stem:"소방공무원공개경력-국어구",label:"소방",base:"/소방공무원/공개-경력-국어구"},
  ],
  english: [
    {stem:"9급-국가직-공무원-영어",label:"국가직",base:"/9급-국가직/영어"},
    {stem:"9급-지방직-공무원-영어",label:"지방직",base:"/9급-지방직/영어"},
    {stem:"9급-지방직-공무원-서울시-영어",label:"서울시",base:"/9급-지방직-서울시/영어"},
    {stem:"경찰공무원순경-영어",label:"경찰",base:"/경찰공무원/영어"},
    {stem:"소방공무원공개경력-영어구",label:"소방",base:"/소방공무원/공개-경력-영어구"},
    {stem:"소방공무원경력-생활영어구",label:"소방 생활영어",base:"/소방공무원/경력-생활영어구"},
  ],
} as const;

export function commonLanguageFor(stem?:string):CommonLanguage|undefined {
  return (Object.keys(commonLanguageSources) as CommonLanguage[]).find(language=>commonLanguageSources[language].some(source=>source.stem===stem));
}
export const commonLanguageStem=(language:CommonLanguage)=>`${language==="korean"?"국어":"영어"}-공통`;
export const commonLanguageId=(language:CommonLanguage)=>`civil-common-${language}`;
export function commonLanguageCardKey(name:string,note:import("./pool-notes").PoolNote){
  const normalize=(value:string)=>value.normalize("NFC").trim().replace(/\s+/g," ");
  return JSON.stringify([normalize(name).toLowerCase(),normalize(note[0]),normalize(note[1]),note[5],note[6]??null,note[7]??null]);
}
