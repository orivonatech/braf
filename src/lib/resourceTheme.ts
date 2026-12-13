import type {ResourceSlug} from '@/lib/resourcePractice';

export const resourceTheme={
 'excel-budget':{
  label:'Microsoft Excel',solid:'bg-emerald-700 text-white',soft:'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',border:'border-emerald-200 dark:border-emerald-800',accent:'text-emerald-700 dark:text-emerald-300',gradient:'from-emerald-50 via-white to-teal-50 dark:from-emerald-950 dark:via-card dark:to-teal-950',button:'bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:ring-emerald-600',ring:'focus-visible:ring-emerald-600',
 },
 'word-professional-letter':{
  label:'Microsoft Word',solid:'bg-blue-700 text-white',soft:'bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-100',border:'border-blue-200 dark:border-blue-800',accent:'text-blue-700 dark:text-blue-300',gradient:'from-blue-50 via-white to-sky-50 dark:from-blue-950 dark:via-card dark:to-sky-950',button:'bg-blue-700 text-white hover:bg-blue-800 focus-visible:ring-blue-600',ring:'focus-visible:ring-blue-600',
 },
 'safe-internet-research':{
  label:'Digital literacy',solid:'bg-violet-700 text-white',soft:'bg-violet-50 text-violet-900 dark:bg-violet-950 dark:text-violet-100',border:'border-violet-200 dark:border-violet-800',accent:'text-violet-700 dark:text-violet-300',gradient:'from-violet-50 via-white to-indigo-50 dark:from-violet-950 dark:via-card dark:to-indigo-950',button:'bg-violet-700 text-white hover:bg-violet-800 focus-visible:ring-violet-600',ring:'focus-visible:ring-violet-600',
 },
} satisfies Record<ResourceSlug,Record<string,string>>;
