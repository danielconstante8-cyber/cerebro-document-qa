(function(global){
"use strict";
const MAX=500000,PAGES=200;
function split(text,source=false){
 if(typeof text!=='string'||text.length>MAX)throw Error('size');
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 const marker=/^\s*<!--\s*page\s*:\s*(\d{1,5})\s*-->[ \t]*$/gim, matches=[...text.matchAll(marker)];
 if(matches.length){
  if(matches.length>PAGES)throw Error('pages');
  if(text.slice(0,matches[0].index).trim())throw Error('preamble');
  const pages=new Map();
  matches.forEach((m,i)=>{const n=Number(m[1]);if(n<1||n>10000||pages.has(n))throw Error('markers');pages.set(n,text.slice(m.index+m[0].length,matches[i+1]?.index??text.length).trim())});
  return{mode:'marked',pages}
 }
 if(source&&text.includes('\f')){const chunks=text.split('\f');if(chunks.at(-1)==='')chunks.pop();if(chunks.length>PAGES)throw Error('pages');return{mode:'formfeed',pages:new Map(chunks.map((v,i)=>[i+1,v.trim()]))}}
 return{mode:'unmarked',pages:new Map([[1,text.trim()]])}
}
function visible(s){
 return s.replace(/!\[([^\]]*)\]\([^\n)]*\)/g,'$1').replace(/\[([^\]]+)\]\([^\n)]*\)/g,'$1').replace(/<!--[^]*?-->/g,' ').replace(/<[^>\n]*>/g,' ').replace(/^\s*\|?(?:\s*:?-{3,}:?\s*\|){1,}\s*:?-{3,}:?\s*\|?\s*$/gm,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ');
}
function words(s){return (s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])}
function norm(s){return words(s).join(' ')}
function numbers(s){return s.match(/[+−-]?\d+(?:[.,:/]\d+)*/gu)||[]}
function symbols(s){return Array.from(s.normalize('NFC')).filter(ch=>/[\p{S}µ°±×÷≤≥≠§¶‰%]/u.test(ch)).filter(ch=>!['|','~','`','*','^'].includes(ch))}
function counts(list){const map=new Map();for(const x of list)map.set(x,(map.get(x)||0)+1);return map}
function deficit(a,b){const have=counts(b);return [...counts(a)].map(([value,n])=>({value,count:n-(have.get(value)||0)})).filter(x=>x.count>0)}
function rows(s){return s.split('\n').map((line,i)=>({line:i+1,text:line.trim()})).filter(x=>x.text.includes('|')&&!/^\s*\|?[\s:|-]+\|?\s*$/.test(x.text)).map(x=>({...x,cells:x.text.replace(/^\||\|$/g,'').split('|').map(v=>v.trim()).filter(Boolean)})).filter(x=>x.cells.length>=2)}
function compare(source,markdown){
 if(!source.trim())throw Error('emptySource');
 const a=split(source,true),b=split(markdown),globalMatch=b.mode==='unmarked'&&a.mode!=='unmarked',
 outputAll=visible([...b.pages.values()].join('\n')),missingSourceLabels=[],extraOutputLabels=[];
 if(a.mode!=='unmarked'&&b.mode==='marked'){for(const n of b.pages.keys())if(!a.pages.has(n))extraOutputLabels.push(n);for(const n of a.pages.keys())if(!b.pages.has(n))missingSourceLabels.push(n)}
 const results=[];
 for(const [page,text] of a.pages){
  const scoped=globalMatch||a.mode==='unmarked'&&b.mode==='marked'?'global':'page',
   target=scoped==='global'?outputAll:visible(b.pages.get(page)||''),
   targetWords=words(target),targetNorm=' '+targetWords.join(' ')+' ',srcWords=words(text),
   absentWords=deficit(srcWords,targetWords),absentCount=absentWords.reduce((n,x)=>n+x.count,0),absentFragments=[];let checked=0;
  // Match 5-word, nonoverlapping fragments within each source line. Preserve line location and raw text.
  text.split('\n').forEach((line,i)=>{const ws=words(line);if(ws.length<3)return;for(let j=0;j<ws.length;j+=5){const part=ws.slice(j,j+5);if(part.length<3||checked>=500)continue;checked++;if(!targetNorm.includes(' '+part.join(' ')+' ')&&absentFragments.length<80)absentFragments.push({line:i+1,fragment:part.join(' '),sourceLine:line.slice(0,300)})}});
  const srcRows=rows(text),tgtRows=rows(scoped==='global'?markdown:(b.pages.get(page)||''));
  const rowCandidates=srcRows.filter(r=>!tgtRows.some(t=>r.cells.length===t.cells.length&&r.cells.every((c,i)=>norm(c)===norm(t.cells[i])))).slice(0,80);
  results.push({page,scope:scoped,emptySource:!text.trim(),missingMarker:missingSourceLabels.includes(page),wordCount:srcWords.length,missingWordCount:absentCount,wordRecall:srcWords.length?Math.round((1-absentCount/srcWords.length)*1000)/10:null,missingWords:absentWords.slice(0,80),missingFragments:absentFragments,fragmentChecks:checked,missingNumbers:deficit(numbers(text),numbers(target)).slice(0,80),extraNumbers:scoped==='global'?[]:deficit(numbers(target),numbers(text)).slice(0,80),missingSymbols:deficit(symbols(text),symbols(target)).slice(0,80),tableRows:srcRows.length,missingTableRows:rowCandidates});
 }
 return {version:'0.1.0',sourceMode:a.mode,outputMode:b.mode,missingSourceLabels,extraOutputLabels,globalMatch,results,limitations:['Text comparison only; no PDF extraction, OCR, visual/layout or semantic validation.','Exact numbers and symbol counts are page-scoped only when markers align.','Unmarked converted text is compared globally; cannot confirm page coverage or order.','Table candidates require pipe-delimited source rows and compare exact normalized cells; not proof of layout.','Text excerpts in report may include sensitive content. Results truncated to 80 examples per category/page; first 500 eligible fragments checked per page.']}
}
const api={split,compare,visible,words,numbers,symbols,rows};if(typeof module==='object')module.exports=api;else global.DocumentQA=api;
})(globalThis);
