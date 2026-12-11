import {render,screen,cleanup} from '@testing-library/react';
import {describe,it,expect,afterEach,vi} from 'vitest';
import WebsiteVisitCounter from '@/components/landing/WebsiteVisitCounter';
const state=vi.hoisted(()=>({data:{total:1234,today:42} as {total:number;today:number}|undefined,isSuccess:true,isError:false,isLoading:false}));
vi.mock('@/hooks/useWebsiteVisits',()=>({useWebsiteVisits:()=>state}));
afterEach(()=>{cleanup();state.data={total:1234,today:42};state.isSuccess=true;state.isError=false;state.isLoading=false;});
describe('public homepage visitor statistics',()=>{
 it('displays both recorded figures',()=>{render(<WebsiteVisitCounter homepage/>);expect(screen.getByText('Total website visits')).toBeInTheDocument();expect(screen.getByText('Visits today')).toBeInTheDocument();expect(screen.getByText((1234).toLocaleString('en-RW'))).toBeInTheDocument();expect(screen.getByText('42')).toBeInTheDocument();});
 it('displays a genuine zero',()=>{state.data={total:0,today:0};render(<WebsiteVisitCounter homepage/>);expect(screen.getAllByText('0')).toHaveLength(2);});
 it('does not invent a count if loading fails',()=>{state.data=undefined;state.isSuccess=false;state.isError=true;render(<WebsiteVisitCounter homepage/>);expect(screen.getAllByText('—')).toHaveLength(2);expect(screen.getByText('Visitor statistics temporarily unavailable.')).toBeInTheDocument();});
});
