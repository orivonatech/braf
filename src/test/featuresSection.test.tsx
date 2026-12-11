import {render,screen,within,cleanup} from '@testing-library/react';
import {describe,it,expect,afterEach} from 'vitest';
import FeaturesSection from '@/components/landing/FeaturesSection';
afterEach(cleanup);
describe('BRAF mission and vision',()=>{
 it('renders the accessible About section with distinct mission and vision panels',()=>{
  render(<FeaturesSection/>);
  const section=screen.getByRole('region',{name:'About BRAF Ltd'});
  expect(section).toHaveAttribute('id','features');
  expect(section.querySelectorAll('.public-prose')).toHaveLength(5);
  expect(within(section).getByRole('heading',{name:'About BRAF Ltd'})).not.toHaveClass('public-prose');
  expect(within(section).getByRole('region',{name:'Our Mission'})).toHaveTextContent('discover, develop and apply their talents');
  expect(within(section).getByRole('region',{name:'Our Vision'})).toHaveTextContent("Rwanda's social and economic development");
 });
 it('displays all four proposed core values',()=>{
  render(<FeaturesSection/>);
  expect(screen.getByRole('heading',{name:'Our Core Values'})).toBeInTheDocument();
  expect(within(screen.getByRole('list')).getAllByRole('listitem').map(item=>item.textContent)).toEqual(['Innovation','Integrity','Excellence','Inclusion']);
 });
});
