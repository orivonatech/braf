import {render,screen,cleanup} from '@testing-library/react';
import {describe,it,expect,vi,afterEach} from 'vitest';
import ImpactSection from '@/components/landing/ImpactSection';
vi.mock('framer-motion',()=>({useInView:()=>true,useReducedMotion:()=>true}));
vi.mock('@/hooks/useWebsiteVisits',()=>({useWebsiteVisits:()=>({data:{total:125,today:8},isError:false})}));
afterEach(cleanup);
describe('public impact section',()=>{
 it('separates targets from recorded visitor totals',()=>{
 render(<ImpactSection/>);
 expect(screen.getByText('Organizational targets — not verified achievements.')).toBeInTheDocument();
 expect(screen.getAllByText('Target')).toHaveLength(3);
 expect(screen.getByText('Figure pending')).toBeInTheDocument();
 expect(screen.getByText('Total website visits')).toBeInTheDocument();
 expect(screen.getByText('Visits today')).toBeInTheDocument();
 expect(screen.getAllByText('125')).toHaveLength(2);
 expect(screen.getAllByText('8')).toHaveLength(2);
 expect(screen.queryByText(/income generated/i)).not.toBeInTheDocument();
 });
});
