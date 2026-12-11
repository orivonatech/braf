export const wordModuleId='6ec5e15b-8344-47bb-815c-7a74d08a0c68';
export type WordTemplate={name:string;filename:string;mime:string;content:string};
const rtf=(body:string)=>'{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\paperw11907\\paperh16840\\margl1440\\margr1440\\margt1440\\margb1440\\f0\\fs22 '+body+'}';
const title=(s:string)=>'\\pard\\sa180\\b\\fs32 '+s+'\\b0\\fs22\\par ';
const heading=(s:string)=>'\\pard\\sb160\\sa80\\b\\fs26 '+s+'\\b0\\fs22\\par ';
const para=(s:string)=>'\\pard\\sa120 '+s+'\\par ';
const table=(rows:string[][])=>rows.map((row,i)=>'\\trowd\\trgaph108\\cellx2800\\cellx5600\\cellx8500 '+row.map(cell=>'\\pard\\intbl '+(i===0?'\\b ':'')+cell+(i===0?'\\b0 ':'')+'\\cell ').join('')+'\\row ').join('');
const document=(name:string,filename:string,body:string):WordTemplate=>({name,filename:filename+'.rtf',mime:'application/rtf',content:rtf(title('BRAF Digital Skills | Practice sample')+body)});
export const wordTemplates:WordTemplate[]=[
 document('Activity report','BRAF-Activity-Report',title('Monthly Activity Report')+para('Fictional organization: [Name]')+para('Reporting period: [Month and year]')+heading('Introduction')+para('[Describe the purpose and activities.]')+heading('Findings')+para('[Summarize fictional results and observations.]')+heading('Recommendations')+para('[List three next steps.]')+heading('Conclusion')+para('[Summarize the main message.]')+para('Practice: Apply Heading 1 styles, insert page numbers and add an automatic table of contents in Word.')),
 document('Attendance record','BRAF-Attendance-Record',title('Training Attendance Record')+para('Date: [Date] | Activity: [Activity]')+table([['Participant','Date','Status'],['Learner A','[Date]','Present'],['Learner B','[Date]','Absent'],['Learner C','[Date]','Present']])+para('Practice: Add two fictional entries, adjust columns and repeat the heading row if the table spans pages.')),
 document('Professional CV','BRAF-Practice-CV',title('[Fictional applicant name]')+para('[Practice email or contact placeholder]')+heading('Profile')+para('[Two sentences about interests and abilities.]')+heading('Education')+para('[Fictional institution and qualification.]')+heading('Skills')+para('[Relevant demonstrated skills.]')+heading('Projects and experience')+para('[Describe fictional practice work accurately.]')+para('Practice: Apply consistent styles, verify readability and export to PDF.')),
 document('Formal business letter','BRAF-Business-Letter',para('[Fictional sender]')+para('[Date]')+para('Training Coordinator\\line Example Learning Centre')+heading('Subject: Request for training information')+para('Dear Training Coordinator,')+para('[Explain the purpose of writing.]')+para('[Provide relevant information and a specific request.]')+para('Thank you for your time.')+para('Yours faithfully,\\line [Fictional applicant]')),
 document('Procurement notice','BRAF-Procurement-Notice',title('Fictional Procurement Notice')+para('Practice only - not a real invitation to tender.')+para('[Describe the fictional procurement requirement.]')+table([['Item','Submission deadline','Opening date'],['Stationery','[Date and time]','[Date and time]'],['Training supplies','[Date and time]','[Date and time]']])+para('[Add submission instructions and a fictional reference.]')),
 document('Mail merge main letter','BRAF-Mail-Merge-Letter',title('Training invitation')+para('Dear [FirstName],')+para('You are invited to a fictional training session in [Location] on [SessionDate].')+para('Please contact the fictional coordinator for details.')+para('Practice: Connect the recipient CSV through Mailings, replace bracketed placeholders with actual Insert Merge Field controls, preview three records and finish the merge into individual documents.')),
 {name:'Mail merge recipient list',filename:'BRAF-Mail-Merge-Recipients.csv',mime:'text/csv;charset=utf-8',content:'FirstName,Location,SessionDate\r\nLearner A,Kigali,2027-01-20\r\nLearner B,Huye,2027-01-21\r\nLearner C,Musanze,2027-01-22\r\n'}
];
export function templateUrl(template:WordTemplate){return 'data:'+template.mime+','+encodeURIComponent(template.content);}
export function wordDiagramFor(title:string){
 const heading=title.replace(/^\d+\.\s*/,'').trim();
 const map:Record<string,string>={
 'Understand the workspace':'word-ribbon',
 'Paragraph formatting':'word-alignment',
 'Styles and reusable formatting':'word-heading-tree',
 'Tables organize related data':'word-table',
 'Headers and footers':'word-page',
 'Position, Wrap Text and arranging objects':'word-wrap',
 'Create personalized letters':'word-mail-merge',
 'Export and verify a PDF':'word-export'
 };
 return map[heading]??null;
}
