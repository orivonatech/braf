export function learningSubject(title:string){
 const name=title.toLowerCase();
 if(/computer/.test(name))return 'computer';
 if(/excel/.test(name))return 'excel';
 if(/power\s*point/.test(name))return 'powerpoint';
 if(/google|workspace/.test(name))return 'workspace';
 if(/internet/.test(name))return 'internet';
 if(/artificial intelligence/.test(name))return 'ai';
 if(/marketing/.test(name))return 'marketing';
 if(/cybersecurity/.test(name))return 'security';
 if(/freelanc/.test(name))return 'freelance';
 return 'word';
}
