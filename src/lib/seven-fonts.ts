export const fontStyles = [
 {value:'clean',label:'Clean Sans',description:'Modern & effortless'},
 {value:'serif',label:'Poetic Serif',description:'Romantic & editorial'},
 {value:'script',label:'Soul Script',description:'A little handwritten'},
 {value:'mono',label:'Digital Mono',description:'Minimal & precise'},
] as const;
export type FontStyle = typeof fontStyles[number]['value'];
export function isFontStyle(value:string):value is FontStyle{return fontStyles.some(style=>style.value===value)}
