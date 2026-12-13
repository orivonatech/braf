import {afterEach,describe,it,expect,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen} from '@testing-library/react';
import {decodeBcd,binaryCode} from '@/lib/bcdDecoder';
import BcdDecoderLab from '@/components/learning/BcdDecoderLab';
import BcdVideoDemonstration from '@/components/learning/BcdVideoDemonstration';
afterEach(()=>{cleanup();vi.useRealTimers();});
describe('CD4511B virtual laboratory',()=>{
 it('matches all 16 input codes in the manufacturer truth table',()=>{
  const expected=['1111110','0110000','1101101','1111001','0110011','1011011','0011111','1110000','1111111','1110011',...Array(6).fill('0000000')];
  for(let n=0;n<16;n++)expect('abcdefg'.split('').map(s=>decodeBcd(n).includes(s)?'1':'0').join('')).toBe(expected[n]);
  expect(binaryCode(4)).toBe('0100');
  expect(decodeBcd(-1)).toBe('');expect(decodeBcd(16)).toBe('');expect(decodeBcd(1.5)).toBe('');
 });
 it('updates inputs, display segments, and invalid codes',()=>{
  const {container}=render(<BcdDecoderLab/>);
  fireEvent.click(screen.getByRole('button',{name:'Toggle input C'}));
  expect(screen.getByTestId('bcd-result')).toHaveTextContent('0100 = 4');
  expect(container.querySelector('[data-segment="g"]')).toHaveAttribute('data-active','true');
  expect(container.querySelector('[data-segment="a"]')).toHaveAttribute('data-active','false');
  fireEvent.click(screen.getByRole('button',{name:'Try binary 1010'}));
  expect(screen.getByTestId('bcd-result')).toHaveTextContent('1010 = blank');
  expect(container.querySelectorAll('[data-active="true"]')).toHaveLength(0);
  fireEvent.click(screen.getByRole('button',{name:'Reset'}));
  expect(screen.getByTestId('bcd-result')).toHaveTextContent('0000 = 0');
 });
 it('includes the original portrait video without autoplay and preserves the circuit',()=>{
  const {container}=render(<BcdDecoderLab demonstration={<BcdVideoDemonstration/>}/>);
  const video=screen.getByTestId('bcd-demonstration-video');
  expect(video).toHaveAttribute('controls');expect(video).toHaveAttribute('playsinline');expect(video).not.toHaveAttribute('autoplay');
  expect(video).toHaveAttribute('width','720');expect(video).toHaveAttribute('height','1280');
  expect(container.querySelector('video source')).toHaveAttribute('src','/images/Bibary.mp4');
  fireEvent.click(screen.getByRole('button',{name:'Display digit 5'}));
  expect(screen.getByTestId('bcd-result')).toHaveTextContent('0101 = 5');
  fireEvent.error(video);
  expect(screen.getByRole('link',{name:'Open original MP4'})).toHaveAttribute('href','/images/Bibary.mp4');
  expect(screen.getByTestId('bcd-result')).toHaveTextContent('0101 = 5');
 });
 it('keeps the worked examples synchronized with the compact circuit',()=>{
  render(<BcdDecoderLab/>);
  fireEvent.click(screen.getByRole('group',{name:'Try the worked examples'}).querySelectorAll('button')[1]);
  expect(screen.getByTestId('bcd-result')).toHaveTextContent('0110 = 6');
  expect(screen.getByTestId('bcd-explanation-result')).toHaveTextContent('0110 = 6');
  fireEvent.click(screen.getByRole('button',{name:'Try binary 1010'}));
  expect(screen.getByTestId('bcd-explanation-result')).toHaveTextContent('1010 = blank');
 });
 it('plays, pauses and loops within valid decimal codes',()=>{
  vi.useFakeTimers();render(<BcdDecoderLab/>);
  fireEvent.click(screen.getByRole('button',{name:'Display digit 9'}));
  fireEvent.click(screen.getByRole('button',{name:'Play 0–9'}));
  act(()=>vi.advanceTimersByTime(1200));
  expect(screen.getByTestId('bcd-result')).toHaveTextContent('0000 = 0');
  fireEvent.click(screen.getByRole('button',{name:'Pause'}));
  act(()=>vi.advanceTimersByTime(2400));
  expect(screen.getByTestId('bcd-result')).toHaveTextContent('0000 = 0');
 });
});
