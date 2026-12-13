// CD4511B truth table: TI SCHS072B, p. 4. The 6 and 9 glyphs are open.
export const segmentNames = ['a','b','c','d','e','f','g'] as const;
export const bcdPatterns = ['abcdef','bc','abdeg','abcdg','bcfg','acdfg','cdefg','abc','abcdefg','abcfg'] as const;
export function decodeBcd(value:number):string {
  return Number.isInteger(value)&&value>=0&&value<10 ? bcdPatterns[value] : '';
}
export function binaryCode(value:number):string {return value.toString(2).padStart(4,'0');}
