export const diagramKeys=['computer-flow','keyboard','folder-tree','troubleshoot','computer-generations','memory-hierarchy'] as const;
type LessonPart={kind:'text';text:string}|{kind:'diagram';key:string};
export function lessonParts(text:string):LessonPart[]{
 return text.split(/(\[diagram:(?:computer-flow|keyboard|folder-tree|troubleshoot|computer-generations|memory-hierarchy)\])/g).flatMap((part):LessonPart[]=>{
  if(!part.trim())return [];
  const marker=/^\[diagram:([a-z-]+)\]$/.exec(part);
  return marker&&diagramKeys.some(key=>key===marker[1])?[{kind:'diagram',key:marker[1]}]:[{kind:'text',text:part.trim()}];
 });
}
export function worksheetText(lesson:{title:string;objective:string;practice:string;check_question:string},category='Digital Skills'){
 return ['BRAF Ltd — '+category,'PRACTICE WORKSHEET',lesson.title,'','Participant: __________________','Date: __________________','','LEARNING OBJECTIVE',lesson.objective,'','PRACTICAL EXERCISES',lesson.practice.replace(/^#{1,6}\s+/gm,''),'','SELF-CHECK QUESTIONS',lesson.check_question,'','MY ANSWERS AND PRACTICE EVIDENCE','________________________________________________','________________________________________________','________________________________________________','','REFLECTION','What did I learn? What do I still need to practice?','________________________________________________','________________________________________________','','Submit your module assignment through My learning. Do not include passwords, private personal data or confidential records.'].join('\n');
}
