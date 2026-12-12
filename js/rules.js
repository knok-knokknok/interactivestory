export const KEYS=['health','happiness','knowledge','funds','relations'];
export const LABELS=['건강','행복','지식','생활비','관계'];
export const INITIAL=[70,60,15,20,60];
export const DELTAS={
 a4:[2,3,5,0,3],b4:[-2,2,0,0,6],auto5:[0,-3,2,0,0],match:[0,5,6,0,2],auto7:[0,3,5,0,3],
 a8:[2,2,9,-2,0],b8:[-4,-3,0,7,-2],c8:[4,1,4,3,6],auto9:[0,0,0,-1,0],a9:[2,3,5,2,4],b9:[6,6,0,0,6],auto10:[-2,-4,0,0,0],
 fallWin:[-1,6,14,0,2],fallLose:[0,0,4,4,0],a11:[4,3,10,0,6],b11:[2,-2,5,1,-2],auto12:[0,2,0,-1,0],a12:[3,3,7,0,3],b12:[3,4,4,0,6],
 a13:[1,-2,1,-3,8],b13:[3,-2,9,-1,2],auto14:[0,-3,0,-1,0],a14:[5,-3,4,3,5],b14:[-6,-4,-4,9,-3],
 enroll:[0,12,0,14,4],notEnroll:[-2,-10,-2,6,-4],escapeWin:[-1,8,0,0,10],escapeLose:[-5,-12,-2,0,-4],
 school17:[0,3,3,-1,2],work17:[0,-3,2,4,-1]
};
export function applyDelta(stats,delta){return stats.map((v,i)=>Math.max(0,Math.min(100,v+delta[i])));}
export const qualifies=stats=>stats[2]>=85;
export const SURVIVAL=Object.freeze({health:80,funds:30,relations:50});
export const survives=stats=>stats[0]>=SURVIVAL.health&&stats[3]>=SURVIVAL.funds&&stats[4]>=SURVIVAL.relations;
// Equal deficits: health, then funds, then relations. No blame is assigned to a person.
export function crisisContext(stats){const d=[SURVIVAL.health-stats[0],SURVIVAL.funds-stats[3],SURVIVAL.relations-stats[4]];return ['누적된 건강 부담 속에서 상태가 빠르게 악화되었습니다.','이동과 치료에 필요한 비용을 제때 마련하기 어려웠습니다.','이송과 연락이 제때 연결되지 못했습니다.'][d.indexOf(Math.max(...d))];}
export const RECORDS={
 anatomy:{title:'간호사의 인체 그림 메모',age:4,person:'아미나',text:'작은 종이에 그려진 심장. 질문해도 된다는 첫 대답이었다.'},
 brother:{title:'동생과의 첫 밤',age:4,person:'동생',text:'열이 내리는 동안 작은 손을 놓지 않았다.'},
 teacher:{title:'교사 코로마의 연락처',age:8,person:'코로마',text:'혼자 정리하지 못한 말을 선생님 앞에서 꺼냈다.'},
 church:{title:'교회 아주머니',age:9,person:'교회 아주머니',text:'아이들에게 글자를 가르친 날, 아주머니가 점심을 챙겨 주었다.'},
 friend:{title:'친구가 빌려준 책',age:11,person:'친구 이사타',text:'모르는 문제에 표시를 하고 함께 책장을 넘겼다.'},
 path:{title:'학제와 진학 메모',age:12,person:'코로마',text:'초등 6년, 중학교 3년, 고등학교 3년. 그다음에는 대학.'},
 clinic:{title:'보건소 응급처치 메모',age:13,person:'아미나',text:'물을 데우고 기록을 정리했다. 간호사는 내 질문을 기억했다.'}
};
