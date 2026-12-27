import {examNotebook} from "./exam-notebook";
import {getCivilTopic,getNoteForSubjectLabel,getNoteTopicsIndex} from "./civil-notes";
import {groupPoolConcepts} from "./pool-units";
import type {CommonCivilSubject} from "./common-civil";
import type {PoolData} from "./pool-notes";

type TheoryPart={title:string;html:string;comparisonHtml:string};
const nationalUnits:Record<string,Record<string,string[]>>={
  korean:{u1:["reading-modern","logic"],u2:["vocabulary"],u3:["grammar"],u4:["spelling"],u5:["literature-modern","literature-classic","rhetoric"],u6:["discourse","history-language"]},
  english:{u1:["vocabulary","reinforce"],u2:["grammar"],u3:["reading-main","reading-tone"],u4:["reading-flow"],u5:["reading-detail","translation"],u6:["practical"]},
  "admin-law":{u1:["t12","t17","t18"],u2:["t1","t4","t10","t11","t19","t20"],u3:["t2","t5"],u4:["t6","t16","t23","t24","t25"],u5:["t9","t14","t15","t21","reinforce"],u6:["t8","t13","t22"],u7:["t3","t7","control"]},
  "admin-pa":{u1:["t6","t7","t8"],u2:["t1"],u3:["t4","t9"],u4:["t2"],u5:["t3","reinforce"],u6:["t5","t10","t11","t12"]},
};

export function commonCivilTheory(common:CommonCivilSubject){
  const theory:Record<string,TheoryPart[]>={};
  const legacyTopics:Record<string,string>={};
  if(common.national){
    const book=examNotebook(common.national.slug,common.national.note);
    for(const [unit,topics] of Object.entries(nationalUnits[common.national.note]??{})){
      theory[unit]=book?.units.filter(topic=>topics.includes(topic.topicId)).map(topic=>{
        legacyTopics[topic.topicId]=unit;
        return {title:topic.title,html:topic.textbook.html,comparisonHtml:topic.textbook.comparisonHtml};
      })??[];
    }
    return {theory,legacyTopics};
  }
  const note=getNoteForSubjectLabel(common.title);
  if(!note)return {};
  const topics=getNoteTopicsIndex(note.slug).flatMap(topic=>{
    const detail=getCivilTopic(note.slug,topic.topicId);
    return detail?[detail]:[];
  });
  // Classify existing reference chapters with the same curriculum as the
  // reviewed pool, so they remain available in the shared summary.
  const mock:Pick<PoolData,"stem"|"concepts">={stem:common.stem,concepts:topics.map(topic=>[topic.title,[[topic.keywords.join(" "),"","",-1,0,"","reference","summary"]],[]])};
  const assigned=new Map(groupPoolConcepts(mock).flatMap(unit=>unit.concepts.map(([name])=>[name,unit.id] as const)));
  for(const topic of topics){
    const unit=assigned.get(topic.title)??"other";
    legacyTopics[topic.topicId]=unit;
    (theory[unit]??=[]).push({title:topic.title,html:topic.html.replace(/<h2[^>]*>[\s\S]*?<\/h2>/g,"").replace(/<div class="topic-head">[\s\S]*?<\/div>\s*<\/div>/,""),comparisonHtml:""});
  }
  return {theory,legacyTopics};
}
