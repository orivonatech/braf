import {describe,it,expect} from 'vitest';
import {enrollmentFeeLabel,validEnrollmentFee} from '@/lib/enrollmentPricing';
describe('enrollment pricing',()=>{
 it('distinguishes free from unavailable',()=>{expect(enrollmentFeeLabel(0)).toBe('Free');expect(enrollmentFeeLabel(undefined)).toBe('Fee unavailable');});
 it('displays paid fees in RWF',()=>expect(enrollmentFeeLabel(15000)).toContain('RWF'));
 it('accepts only bounded whole-RWF fees',()=>{expect(validEnrollmentFee(0)).toBe(true);expect(validEnrollmentFee(15000)).toBe(true);for(const amount of [-1,1.2,NaN,Infinity,100000001])expect(validEnrollmentFee(amount)).toBe(false);});
});
