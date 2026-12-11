import { describe, it, expect } from 'vitest';
import { calculateTIS, getTier } from '@/lib/tis';

describe('BRAF server-compatible scoring', () => {
  it.each([[0,0,0,0,0],[100,100,100,100,100],[100,0,0,0,25],[0,100,0,0,30],[0,0,100,0,20],[0,0,0,100,25],[100,80,40,20,62],[1,1,1,1,1]])('calculates %i/%i/%i/%i', (p,s,c,m,expected) => {
    expect(calculateTIS(p,s,c,m)).toBe(expected);
  });
  it.each([[0,'Undiscovered'],[39.99,'Undiscovered'],[40,'Raw Talent'],[59.99,'Raw Talent'],[60,'Emerging Talent'],[79.99,'Emerging Talent'],[80,'High Talent'],[100,'High Talent']] as const)('classifies %s', (score,expected) => {
    expect(getTier(score).label).toBe(expected);
  });
});
