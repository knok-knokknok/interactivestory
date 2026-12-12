import {story} from './story.js?v=20261212-panels-v16';
import {isValid} from './state.js?v=20261212-panels-v16';
export const SAVE_KEY='maria-life-v1';
export function load(key=SAVE_KEY){try{const text=localStorage.getItem(key);if(!text)return {state:null,error:null};const data=JSON.parse(text);if(data?.version===1){data.version=2;data.readPage=0;for(const r of Object.values(data.resolved||{}))if(typeof r?.text==='string')r.text=r.text.replaceAll('공책','기록');}if(!isValid(data))throw Error('invalid');for(const sc of story){const r=data.resolved[sc.id],choice=Number.isInteger(r?.choice)?sc.choices?.[r.choice]:null;if(choice&&r.text!==choice.response){r.text=choice.response;if(story[data.scene].id===sc.id)data.readPage=0;}}return {state:data,error:null};}catch(e){return {state:null,error:'저장 내용을 읽지 못했습니다. 새 게임으로 시작할 수 있습니다. 기존 내용을 덮어쓸 때 확인합니다.'};}}
export function save(state,key=SAVE_KEY){try{const copy={...state,savedAt:new Date().toISOString()};localStorage.setItem(key,JSON.stringify(copy));state.savedAt=copy.savedAt;return true;}catch{return false;}}
export function clear(key=SAVE_KEY){try{localStorage.removeItem(key);return true;}catch{return false;}}
