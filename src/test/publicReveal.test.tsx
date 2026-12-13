// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {render,screen,cleanup} from '@testing-library/react';
import PublicReveal from '@/components/landing/PublicReveal';
describe('public content first paint',()=>{it('renders public sections immediately without an entrance animation or visibility observer',()=>{const view=render(<PublicReveal><p>Public information</p></PublicReveal>);try{expect(screen.getByText('Public information')).toBeTruthy();expect(view.container.querySelector('.public-section-reveal')).toBeNull();}finally{cleanup();}});});
