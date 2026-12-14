import {render,screen,cleanup} from '@testing-library/react';
import {describe,it,expect,vi,afterEach} from 'vitest';
import ImpactSection from '@/components/landing/ImpactSection';
vi.mock('framer-motion',()=>({useInView:()=>true,useReducedMotion:()=>true}));
vi.mock('@/hooks/useWebsiteVisits',()=>({useWebsiteVisits:()=>({data:{total:125,today:8},isError:false})}));
afterEach(cleanup);
describe('public impact section',()=>{
 it('separates targets from recorded visitor totals',()=>{
 render(<ImpactSection/>);
 expect(screen.getByText('Organizational impact')).toBeInTheDocument();
 expect(screen.queryByText('Lives impacted')).not.toBeInTheDocument();
 expect(screen.queryByText('Figure pending')).not.toBeInTheDocument();
 expect(screen.getByText('Youth assessed')).toBeInTheDocument();
 expect(screen.getByText('Talents deployed')).toBeInTheDocument();
 expect(screen.getByText('Learners certified')).toBeInTheDocument();
 expect(screen.getAllByText('57')).toHaveLength(2);
 expect(screen.getByText('Partner organizations')).toBeInTheDocument();
 expect(screen.getByText('Total website visits')).toBeInTheDocument();
 expect(screen.getByText('Visits today')).toBeInTheDocument();
 expect(screen.getAllByText('125')).toHaveLength(2);
 expect(screen.getAllByText('8')).toHaveLength(2);
 expect(screen.queryByText(/income generated/i)).not.toBeInTheDocument();
 });
});
