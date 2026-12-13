export const initialBudget={transport:10000,food:30000,airtime:5000,savings:15000,income:80000};
export type Budget=typeof initialBudget;
export const budgetRows=[['transport','Transport'],['food','Food'],['airtime','Airtime'],['savings','Savings']] as const;
export function budgetTotals(b:Budget){
 const expenses=budgetRows.reduce((sum,[key])=>sum+b[key],0);
 return {expenses,remaining:b.income-expenses};
}
export function parseAmount(value:string){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(100000000,Math.round(n))):0;}
export const resourceMeta={
 'excel-budget':{tool:'Microsoft Excel',minutes:10,file:'/practice/braf-monthly-budget.csv',filename:'braf-monthly-budget.csv',fileType:'CSV',skills:['SUM formula','Cell references','Number formatting']},
 'word-professional-letter':{tool:'Microsoft Word',minutes:15,file:'/practice/braf-professional-letter.rtf',filename:'braf-professional-letter.rtf',fileType:'RTF',skills:['Document structure','Paragraph formatting','PDF export']},
 'safe-internet-research':{tool:'Digital literacy',minutes:10,file:'/practice/braf-source-comparison.csv',filename:'braf-source-comparison.csv',fileType:'CSV',skills:['Search keywords','Source evaluation','Safe browsing']}
} as const;
export type ResourceSlug=keyof typeof resourceMeta;
