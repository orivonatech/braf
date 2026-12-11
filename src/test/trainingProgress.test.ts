import {describe,it,expect} from 'vitest';
import {trainingProgress,latestSubmissions,statusLabel} from '@/lib/trainingProgress';
describe('training progress',()=>{
 it('counts only distinct approved published modules',()=>expect(trainingProgress([{id:'a'},{id:'b'},{id:'c'}],[{module_id:'a',status:'approved'},{module_id:'a',status:'approved'},{module_id:'b',status:'submitted'},{module_id:'archived',status:'approved'}])).toEqual({total:3,completed:1,percent:33}));
 it('does not mark pending assignments complete',()=>expect(trainingProgress([{id:'a'}],[{module_id:'a',status:'revision_requested'}]).percent).toBe(0));
 it('uses current active attempt over prior revisions',()=>expect(latestSubmissions([{id:'a',module_id:'m',submitted_at:'2026-01-01',status:'revision_requested'},{id:'b',module_id:'m',submitted_at:'2026-01-02',status:'submitted'}]).get('m')?.id).toBe('b'));
 it('describes submission status',()=>expect(statusLabel('submitted')).toBe('Awaiting review'));
});
