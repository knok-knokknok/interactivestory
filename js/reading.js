/** Split at measured text height. The fit callback uses the real browser font and width. */
export function paginateParagraphs(paragraphs,fits){
 const pages=[];let page=[];
 for(const paragraph of paragraphs){let rest=String(paragraph).trim();while(rest){if(fits([...page,rest])){page.push(rest);rest='';continue;}
  const chars=Array.from(rest);let lo=0,hi=chars.length;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(fits([...page,chars.slice(0,mid).join('')]))lo=mid;else hi=mid-1;}
  if(lo===0&&page.length){pages.push(page);page=[];continue;}
  let cut=Math.max(1,lo);const prefix=chars.slice(0,cut).join('');const candidates=[...prefix.matchAll(/[.!?。！？…]\s+|\s+/g)];const boundary=candidates.at(-1);if(boundary&&boundary.index>prefix.length*.65)cut=Array.from(prefix.slice(0,boundary.index+boundary[0].length)).length;
  page.push(chars.slice(0,cut).join('').trimEnd());rest=chars.slice(cut).join('').trimStart();pages.push(page);page=[];
 }}if(page.length)pages.push(page);return pages.length?pages:[['']];
}
export function readingContent(scene,state,paragraphs){return state.resolved[scene.id]?[...state.resolved[scene.id].text.split(/\n\s*\n/),...(scene.afterMini||[])]:paragraphs(scene,state);}
