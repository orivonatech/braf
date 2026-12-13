import {afterEach,describe,it,expect} from 'vitest';
import {cleanup,render,fireEvent,screen} from '@testing-library/react';
import {virtualLabs,findLab,gateOutput,gates,circuitValues,motionValues,robotStops,sortFrames} from '@/lib/virtualLabs';
import VirtualExperiment from '@/components/learning/VirtualExperiments';
afterEach(cleanup);
describe('virtual laboratories',()=>{
 it('has nine distinct experiments and complete assessment questions',()=>{expect(virtualLabs).toHaveLength(9);expect(findLab('bcd-decoder')?.questions).toHaveLength(3);expect(new Set(virtualLabs.map(l=>l.slug)).size).toBe(9);for(const lab of virtualLabs){expect(lab.questions).toHaveLength(3);for(const [,options,answer,explanation] of lab.questions){expect(options[answer]).toBeTruthy();expect(explanation).toBeTruthy();}}});
 it('matches all gate truth tables',()=>{const expected=['0001','0111','0110','1110','1000','1100'];gates.forEach((g,i)=>expect([[false,false],[false,true],[true,false],[true,true]].map(([a,b])=>+gateOutput(g,a,b)).join('')).toBe(expected[i]));});
 it('calculates DC and parallel circuit values',()=>{expect(circuitValues(6,300).current).toBeCloseTo(.02);expect(circuitValues(6,300,300).resistance).toBe(600);const p=circuitValues(6,300,300,true);expect(p.resistance).toBe(150);expect(p.current).toBeCloseTo(p.i1+p.i2);expect(p.v1).toBe(6);expect(circuitValues(0,300).power).toBe(0);});
 it('calculates ideal motion and threshold boundaries',()=>{expect(motionValues(6,2,2)).toEqual({a:3,v:6,s:6,k:36});expect(robotStops(30,30)).toBe(true);expect(robotStops(31,30)).toBe(false);});
 it('sorts without mutating source data',()=>{const input=[5,2,4,1,3];const frames=sortFrames(input);expect(frames[frames.length-1].values).toEqual([1,2,3,4,5]);expect(input).toEqual([5,2,4,1,3]);});
 it.each(virtualLabs.map(l=>l.slug))('renders experiment %s',slug=>{const {unmount}=render(<VirtualExperiment slug={slug}/>);expect(screen.getByRole('img')).toBeInTheDocument();unmount();});
 it('changes gate output',()=>{render(<VirtualExperiment slug="logic-gates"/>);fireEvent.click(screen.getByRole('button',{name:'A = 0'}));fireEvent.click(screen.getByRole('button',{name:'B = 0'}));expect(screen.getByRole('status')).toHaveTextContent('1 HIGH');fireEvent.click(screen.getByRole('button',{name:'XOR',exact:true}));expect(screen.getByRole('status')).toHaveTextContent('0 LOW');});
 it('recovers a dropped packet',()=>{render(<VirtualExperiment slug="networking"/>);fireEvent.click(screen.getByRole('button',{name:'Send packets'}));expect(screen.getByRole('status')).toHaveTextContent('Packet 2 missing');fireEvent.click(screen.getByRole('button',{name:'Retransmit packet 2'}));expect(screen.getByRole('status')).toHaveTextContent('Message reassembled');});
 it('distinguishes volatile edits from saved data',()=>{render(<VirtualExperiment slug="computer-architecture"/>);fireEvent.click(screen.getByRole('button',{name:'Open file'}));fireEvent.click(screen.getByRole('button',{name:'Edit +1'}));fireEvent.click(screen.getByRole('button',{name:'Power loss'}));expect(screen.getByRole('img')).toHaveAccessibleName('Power loss clears RAM; saved data survives.');});
});
