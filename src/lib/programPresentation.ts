export const categoryDescriptions: Record<string, { headline: string; body: string }> = {
  'Website Development': {
    headline: 'Build Modern, Responsive Websites',
    body: 'Explore website design and development through HTML, CSS, JavaScript, responsive layouts, accessibility, Git version control, hosting and deployment. Build practical portfolio projects and develop skills for freelance work and digital careers.',
  },
  'Digital Skills': {
    headline: 'Master the Tools of Tomorrow',
    body: 'Learn essential computer, office, internet and digital business skills through practical training.',
  },
  'Arts': {
    headline: 'Unleash Your Creative Voice',
    body: 'Explore painting, drawing, sculpture, and mixed media while building a portfolio that opens doors to creative careers. Our Arts program nurtures self-expression, visual storytelling, and cultural appreciation in every participant.',
  },
  'Languages': {
    headline: 'Speak the World',
    body: 'Strengthen your communication through English, French, Kinyarwanda, and public speaking training. Language fluency and confident expression unlock educational opportunities, employability, and global collaboration.',
  },
  'Photography': {
    headline: 'Frame the Moment',
    body: 'Learn camera techniques, composition, lighting, and photo editing. From portraits to documentary work, develop the artistic eye and technical mastery to capture compelling images and build a professional photography practice.',
  },
  'Videography': {
    headline: 'Tell Stories That Move',
    body: 'Dive into filmmaking, video editing, and content creation. Master scripting, shooting, and post-production to produce powerful stories for documentaries, social media, and professional productions.',
  },
  'Sports (Volleyball & Basketball)': {
    headline: 'Excel on the Court',
    body: 'Train in volleyball and basketball to develop athletic excellence, teamwork, and sportsmanship. Compete in structured leagues and tournaments while building discipline, resilience, and leadership that transcends the game.',
  },
  'Martial Arts (KungFu & Karate)': {
    headline: 'Strength Through Discipline',
    body: 'Cultivate self-defense skills, physical fitness, and mental focus through KungFu and Karate. Our martial arts programs build confidence, respect, and resilience — shaping disciplined young leaders on and off the mat.',
  },
  'Business / Financial Literacy': {
    headline: 'Build Your Future',
    body: 'Learn entrepreneurship, budgeting, business planning, and financial management. Gain practical skills to launch ventures, manage money wisely, and contribute to Rwanda\'s economic growth as a capable young entrepreneur.',
  },
  'Coaching & Refereeing': {
    headline: 'Lead the Next Generation',
    body: 'Develop leadership, officiating expertise, mentorship abilities, and sports management skills. Train to guide teams, manage fair competitions, and inspire the next wave of athletes in your community.',
  },
};

export const categoryTimelines: Record<string, { duration: string; frequency: string; totalSessions: string }> = {
  'Digital Skills': { duration: '12 Weeks', frequency: '3 sessions / week', totalSessions: '36 sessions' },
  'Arts': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
  'Languages': { duration: '8 Weeks', frequency: '2 sessions / week', totalSessions: '16 sessions' },
  'Photography': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
  'Videography': { duration: '12 Weeks', frequency: '2 sessions / week', totalSessions: '24 sessions' },
  'Sports (Volleyball & Basketball)': { duration: '16 Weeks', frequency: '3 sessions / week', totalSessions: '48 sessions' },
  'Martial Arts (KungFu & Karate)': { duration: '16 Weeks', frequency: '3 sessions / week', totalSessions: '48 sessions' },
  'Business / Financial Literacy': { duration: '8 Weeks', frequency: '2 sessions / week', totalSessions: '16 sessions' },
  'Coaching & Refereeing': { duration: '10 Weeks', frequency: '2 sessions / week', totalSessions: '20 sessions' },
};


export function showArticleSection(status:string,count:number,search:string){
 return status!=='success'||count>0||!!search.trim();
}

export const stemProjectOverview={
    headline: 'Science, Technology, Engineering and Mathematics',
    body: 'Explore practical science and technology projects, including artificial intelligence, Internet of Things, engineering, and problem-solving for real-world needs.',
  };
