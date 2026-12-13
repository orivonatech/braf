import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {budgetTotals,initialBudget,parseAmount,resourceMeta} from '@/lib/resourcePractice';
import {guides} from '@/lib/freeResources';
import {BudgetPractice,WordPractice,ResearchPractice} from '@/components/learning/ResourcePractice';
afterEach(cleanup);
describe('free learning practice resources',()=>{
 it('preserves every guide and maps a practice file to each',()=>{expect(guides).toHaveLength(3);expect(guides.every(g=>g.sections.length===4&&resourceMeta[g.slug].file.startsWith('/practice/'))).toBe(true);});
 it('calculates and validates budget amounts',()=>{expect(budgetTotals(initialBudget)).toEqual({expenses:60000,remaining:20000});expect(budgetTotals({...initialBudget,transport:12000})).toEqual({expenses:62000,remaining:18000});expect(budgetTotals({...initialBudget,income:5000}).remaining).toBe(-55000);expect(parseAmount('-10')).toBe(0);expect(parseAmount('invalid')).toBe(0);expect(parseAmount('999999999')).toBe(100000000);});
 it('recalculates an editable worksheet and resets',()=>{render(<BudgetPractice/>);fireEvent.change(screen.getByLabelText('Transport amount (RWF)'),{target:{value:'12000'}});expect(screen.getByTestId('budget-total')).toHaveTextContent('62,000');expect(screen.getByTestId('budget-remaining')).toHaveTextContent('18,000');fireEvent.click(screen.getByRole('button',{name:'Reset exercise'}));expect(screen.getByTestId('budget-total')).toHaveTextContent('60,000');});
 it('updates the fictional letter and resets',()=>{render(<WordPractice/>);fireEvent.change(screen.getByLabelText('Letter subject'),{target:{value:'Training schedule'}});expect(screen.getByRole('article',{name:'Letter preview'})).toHaveTextContent('Subject: Training schedule');fireEvent.click(screen.getByRole('button',{name:'Reset exercise'}));expect(screen.getByRole('article',{name:'Letter preview'})).toHaveTextContent('Request for training information');});
 it('gives feedback on evaluating a fictional source',()=>{render(<ResearchPractice/>);fireEvent.click(screen.getByRole('radio',{name:/Source B/}));expect(screen.getByRole('status')).toHaveTextContent('warning signs');fireEvent.click(screen.getByRole('radio',{name:/Source A/}));expect(screen.getByRole('status')).toHaveTextContent('better supported');fireEvent.click(screen.getByRole('button',{name:'Reset exercise'}));expect(screen.queryByRole('status')).not.toBeInTheDocument();});
});
