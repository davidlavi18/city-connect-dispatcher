export const cats=['כבישים ומדרכות','אשפה ותברואה','תאורת רחוב','גינון ועצים','מים וביוב','בטיחות','בעלי חיים','אחר']
export const suggested=['אגף תשתיות','אגף תברואה','אגף תשתיות','אגף גינון','אגף מים וביוב','אגף בטיחות','השירות הווטרינרי','מוקד עירוני']
export const stages=['התקבל במוקד','בבדיקה במוקד','הועברה לגורם המטפל','המפגע בטיפול','הטיפול הסתיים']
export const repeated=['הפנייה נפתחה מחדש','בבדיקה חוזרת במוקד','העברה לגורם המטפל','טיפול חוזר במפגע','סיום הטיפול החוזר']
export const urgency=['רגילה','גבוהה','דחופה']
export type Entry={at:number,text:string,resident?:boolean}
export type Report={id:number,title:string,cat:number,address:string,description:string,name:string,stage:number,level:number,dept:string,created:number,updated:number,activity:number,history:Entry[],cycle:number,field:string,confirmed:boolean,follow:string,originalCat:number}
export type Notice={key:string,id:number,label:string,at:number,read:boolean}
export type State={reports:Report[],notices:Notice[],anchor:number}
export const base=new Date(2026,11,14,10,30).getTime(), hour=3600000
export const now=(s:State)=>base+Date.now()-s.anchor
export const status=(r:Report)=>(r.cycle?repeated:stages)[r.stage]
export const time=(t:number)=>new Date(t).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})
export const date=(t:number)=>new Date(t).toLocaleDateString('he-IL')
function automaticReview(at:number):Entry {
 return {at,text:'מעבר אוטומטי לבדיקה חוזרת במוקד',resident:true}
}
export function reopen(r:Report,at:number,description:string){
 r.cycle++
 r.stage=1
 r.dept=''
 r.activity=r.updated=at
 r.follow=description
 r.history.push({at,text:repeated[0]+' · '+description},automaticReview(at))
}
export function conditions(r:Report,t:number){
 if(r.stage===4)return []
 const result:string[]=[]
 if(r.level===2)result.push('פנייה דחופה')
 if(t-r.activity >= (r.level===2?4:24)*hour)result.push('פנייה שלא עודכנה')
 if(r.field)result.push(r.field)
 if(r.cycle && r.stage===1)result.push('פנייה נפתחה מחדש')
 if(!r.cycle && r.stage===0)result.push('התקבלה פנייה חדשה')
 return result
}
export function sync(s:State){
 const t=now(s)
 for(const r of s.reports)for(const label of conditions(r,t)){
 const epoch=label==='פנייה שלא עודכנה'?r.activity:r.cycle
 const key=[r.id,label,epoch].join('/')
 if(!s.notices.some(n=>n.key===key))s.notices.unshift({key,id:r.id,label,at:label==='פנייה שלא עודכנה'?r.activity+(r.level===2?4:24)*hour:r.updated,read:false})
 }return s
}
export function report(id:number,title:string,cat:number,address:string,description:string,stage:number,level:number,created:number,updated:number,name:string):Report{
 const dept=stage>=2?suggested[cat]:''
 const history=stages.slice(0,stage+1).map((text,i)=>({text:text+(i===2?' · '+dept:''),at:created+(updated-created)*i/Math.max(stage,1),resident:true}))
 return {id,title,cat,originalCat:cat,address:address+', גבעת שמואל',description,stage,level,created,updated,activity:updated,dept,history,name,cycle:0,field:'',follow:'',confirmed:false}
}
export function seed():State{
 const day=(d:number)=>new Date(2026,11,d,9).getTime()
 return sync({anchor:Date.now(),notices:[],reports:[
 report(10489,'הצטברות אשפה ליד הפחים',1,'הדקל 16','הפחים מלאים ושקיות אשפה הצטברו על המדרכה ליד הכניסה לבניין.',0,0,base-hour/12,base-hour/12,'נועה כהן'),
 report(10488,'מכסה ביוב פתוח במדרכה',1,'ביאליק 7','מכסה הביוב חסר ובור עמוק חשוף במדרכה מול שער בית הספר. ילדים עוברים לידו בדרך לכיתה.',2,2,base-9*hour,base-6*hour,'יובל לוי'),
 report(10487,'נזילת מים ברחוב',4,'ויצמן 32','מים זורמים מחיבור צינור ליד תחנת האוטובוס.',2,0,day(13),base-hour/2,'מאיה ברק'),
 report(10486,'ענפים חוסמים את השביל',3,'האלון 5','ענפי שיח בולטים אל שביל ההליכה בגינה.',2,0,day(12),base-26*hour,'אורי הדר'),
 report(10484,'פנס רחוב לא תקין',2,'העצמאות 24','פנס הרחוב אינו פועל בשעות הערב.',1,0,day(13),base-2*hour,'דנה גל'),
 report(10482,'מדרכה שבורה',0,'הרצל 12','המדרכה שבורה ומקשה על מעבר עם עגלת ילדים.',3,1,day(12),base-hour,'אמיר טל'),
 report(10476,'הצטברות אשפה',1,'הגפן 8','הצטברות פסולת ליד פחי הבניין.',4,0,day(9),day(11),'יעל גפן'),
 report(10462,'ענף עץ שבור',3,'הזית 4','ענף גדול חוסם את שביל ההליכה.',4,0,day(6),day(8),'רון שחר')
 ]})
}
export const storageKey='city-connect-dispatcher-v1'
export function load():State{try{const raw=localStorage.getItem(storageKey);if(raw){const s=JSON.parse(raw);if(Array.isArray(s.reports)&&Array.isArray(s.notices)&&Number.isFinite(s.anchor)){
 for(const r of s.reports as Report[]){
  if(r.cycle && r.stage===0){
   const index=r.history.map(e=>e.text.startsWith(repeated[0])).lastIndexOf(true)
   const at=r.history[index]?.at ?? r.activity
   r.history.splice(index+1,0,automaticReview(at))
   r.stage=1
  }
 }
 return sync(s)
}}}catch{}return seed()}
