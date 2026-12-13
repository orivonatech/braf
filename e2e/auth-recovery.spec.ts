import {test,expect} from '@playwright/test';
import {mockLearningBackend} from './fixtures/learningBackend';
test('registration and login do not request confirmation emails',async({page})=>{
 const state=await mockLearningBackend(page,{authError:'email_not_confirmed'});
 await page.goto('/login?registered=1');
 await expect(page.getByText('Account created! Sign in with your email and password.')).toBeVisible();
 await expect(page.getByRole('button',{name:'Resend confirmation email'})).toHaveCount(0);
 await page.getByLabel('Email',{exact:true}).fill('learner@example.invalid');
 await page.getByLabel('Password',{exact:true}).fill('fixture-only-password');
 await page.getByRole('button',{name:'Sign In',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Your account is not ready for sign-in');
 expect(state.emailRequests).toEqual([]);
});
test('forgot password requests recovery without revealing account existence',async({page})=>{
 const state=await mockLearningBackend(page);
 await page.goto('/login');
 await page.getByLabel('Email',{exact:true}).fill('learner@example.invalid');
 await page.getByRole('button',{name:'Forgot password?'}).click();
 await expect(page.getByRole('status')).toContainText('If this email is registered');
 expect(state.emailRequests).toEqual(['/auth/v1/recover']);
 await page.goto('/reset-password');
 await expect(page.getByRole('alert')).toContainText('missing, expired or has already been used');
 await expect(page.getByRole('button',{name:'Change password'})).toHaveCount(0);
});
