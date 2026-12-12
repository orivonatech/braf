type AuthFailure={code?:string;message?:string;status?:number};
export function signInMessage(error:AuthFailure){
 const code=error.code??'',message=(error.message??'').toLowerCase();
 if(code==='email_not_confirmed'||message.includes('email not confirmed'))return 'Your email address is not confirmed. Check your inbox or spam folder, or resend the confirmation email below.';
 if(error.status===429||code.includes('rate_limit'))return 'Too many attempts. Please wait a few minutes and try again.';
 if(code==='invalid_credentials'||message.includes('invalid login credentials'))return 'Invalid email or password. Check your details or reset your password.';
 if(code==='user_banned')return 'Unable to sign in. Please contact BRAF for assistance.';
 return 'Unable to sign in right now. Please check your connection and try again.';
}
export function emailRequestMessage(error:AuthFailure){
 if(error.status===429||(error.code??'').includes('rate_limit'))return 'Too many email requests. Please wait a few minutes before trying again.';
 if(error.status===0||error.status>=500||error.code==='unexpected_failure')return 'Unable to request an email right now. Please try again later or contact BRAF.';
 return null;
}
