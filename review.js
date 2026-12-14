'use strict'
// Store local calendar dates as day numbers. A DST change cannot move a check-in by a day.
const DAY=86400000
function today(){
 const d=new Date()
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY
}
const isoDay=n=>new Date(n*DAY).toISOString().slice(0,10)
const prettyDate=n=>isoDay(n).replace(/-/g,'/')
function startDay(r){
 if(Number.isInteger(r.started))return r.started
 const parts=String(r.date).match(/^(\d{4})\D+(\d{1,2})\D+(\d{1,2})/)
 return parts?Date.UTC(+parts[1],+parts[2]-1,+parts[3])/DAY:null
}
function newWeek(){
 const started=today()
 return {started,date:prettyDate(started),id:Date.now().toString(36),done:false}
}
function remaining(r){
 const n=startDay(r)
 return n===null?0:n+7-today()
}
const needsReview=r=>!r.review&&remaining(r)<=0
function save(){
 try{localStorage.setItem(key,JSON.stringify(records))}
 catch{$('#privacy').textContent='本机无法保存，请先导出记录。'}
 renderLog()
}
function file(text,name,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function calendar(r){
 const day=startDay(r)+7
 const date=n=>isoDay(n).replaceAll('-','')
 const uid=r.id||Array.from(new TextEncoder().encode(r.task+r.action)).reduce((h,b)=>(h*31+b)>>>0,0)
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CareerTree//Weekly review//ZH','BEGIN:VEVENT',
 'UID:'+uid+'-'+day+'@careertree.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',
 'DTSTART;VALUE=DATE:'+date(day),'DTEND;VALUE=DATE:'+date(day+1),'SUMMARY:生涯树 · 回看本周的尝试',
 'URL:https://morganfreddie.github.io/CareerTree/#log','BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY',
 'DESCRIPTION:今天可以复盘了','END:VALARM','END:VEVENT','END:VCALENDAR','']
 file(lines.join('\r\n'),'生涯树-'+date(day)+'.ics','text/calendar;charset=utf-8')
}
function renderLog(){
 const due=records.filter(needsReview).length
 const reminder=$('#reminder')
 reminder.hidden=!due
 reminder.innerHTML=due?'<b>有 '+due+' 条行动到复盘日了</b><a href="#log">看看这一周 →</a>':''
 $('nav a[href="#log"]').textContent='我的行动'+(due?' ('+due+')':'')
 $('#download').disabled=!records.length
 const log=$('#records')
 log.replaceChildren()
 if(!records.length)log.innerHTML='<p class="empty">先选一道两分钟的情境题。保存后，你能在这里回看自己的选择。<a href="#paths">去选任务 ↗</a></p>'
 const sorted=[...records].sort((a,b)=>Number(!!a.review)-Number(!!b.review)||Number(needsReview(b))-Number(needsReview(a)))
 for(const r of sorted){
  const entry=document.createElement('article'),review=r.review,n=remaining(r)
  const dueLabel=startDay(r)===null?'可随时复盘':prettyDate(startDay(r)+7)+' 复盘'
  const badge=review?'已复盘':r.done?'已完成 · 待复盘':n<0?'可以复盘了':n===0?'今天复盘':'还有 '+n+' 天'
  const ref=listings.find(j=>j.id===r.source)
  const sign=isSign(r)
  const legacySign=sign&&r.action==='请一位同学看五秒，记下他会去哪层和原因。'
  const refKeys=r.refs||questions.flat().find((q,index)=>paths[Math.floor(index/3)].tasks[index%3][1]===r.role)?.[3]
  entry.classList.toggle('due',needsReview(r))
  entry.innerHTML=`<div class="dateRow"><small></small><strong>${badge}</strong></div>
   <h3></h3><div class="dueDate">${review?'复盘于 '+escapeText(review.date):dueLabel}</div>
   ${!review?'<div class="week" aria-hidden="true">'+Array.from({length:7},(_,k)=>'<i class="'+(k<7-n?'passed':'')+'"></i>').join('')+'</div>':''}
   ${sign&&!review?'<div class="signTip">想知道同学能否一眼找到安静区？把屏幕交给他，只展示指示牌。<button class="outline five">开始 5 秒体验 →</button></div>':''}
   ${review?'<div class="recap"></div>':''}
   <details class="history"><summary>回看作品和感受</summary><p></p></details>
   ${ref?'<button class="read jobBack">回看岗位和招聘依据 ↗</button>':rationale(refKeys||['careers'])}
   <div class="row controls">
    ${!review?'<button class="green review">'+(needsReview(r)?'开始复盘 →':'现在复盘')+'</button><button class="outline done">'+(r.done?'撤回完成':'标记已完成')+'</button>'+(n>0?'<button class="outline cal">下载日历提醒</button>':''):'<a class="outline" href="#paths">再试一道题 →</a>'}
    <button class="delete">删除记录</button>
   </div>`
  const get=s=>entry.querySelector(s)
  get('small').textContent=[r.date,r.role,r.opinion].join('　·　')
  get('h3').textContent=legacySign?signPlan:r.action
  get('.history p').textContent=[r.task,r.draft,r.why,legacySign?'原计划　'+r.action:''].filter(Boolean).join('\n')
  if(review)get('.recap').textContent=reviewText(review)
  if(ref)get('.jobBack').onclick=()=>details(ref)
  if(get('.five'))get('.five').onclick=()=>fiveSeconds(r)
  if(get('.cal'))get('.cal').onclick=()=>calendar(r)
  if(!review){
   get('.review').onclick=()=>checkIn(r)
   get('.done').onclick=()=>{r.done=!r.done;save()}
  }
  get('.delete').onclick=()=>{if(confirm('删除这条行动和对应复盘？其他行动会保留。')){records.splice(records.indexOf(r),1);save()}}
  log.append(entry)
 }
}
const reviewText=v=>[v.date+'　'+v.result+' · '+v.reason,v.note,'接下来　'+v.decision,v.next].filter(Boolean).join('\n')
let clockId
dialog.addEventListener('close',()=>{
 clearInterval(clockId)
 dialog.classList.remove('private-test')
})
function fiveSeconds(r){
 dialog.classList.add('private-test')
 show('<small>把屏幕交给同学</small><h3>想找个安静的座位看书？</h3><p>准备好后点开始。你有 5 秒看指示牌，之后说说你会去哪一层。</p><button class="green" id="startFive">开始看指示牌</button>')
 $('#startFive').onclick=()=>{
  demo.innerHTML='<div id="signBoard"></div><div id="seconds">5</div>'
  $('#signBoard').textContent=r.draft
  const end=Date.now()+5000
  clockId=setInterval(()=>{
   const left=Math.ceil((end-Date.now())/1000)
   if(!$('#seconds')||!dialog.open){clearInterval(clockId);return}
   $('#seconds').textContent=left
   if(left>0)return
   clearInterval(clockId)
   show('<small>先说答案，再把屏幕交回去</small><h3>你会去哪层？为什么？</h3><p>说说你记住了哪些字。忘了也没关系。</p><div class="row"><button class="outline" id="repeat">再看一次</button><button class="green" id="recordNow">记下结果 →</button></div>')
   $('#repeat').onclick=()=>fiveSeconds(r)
   $('#recordNow').onclick=()=>{dialog.classList.remove('private-test');checkIn(r,true)}
  },100)
 }
}
function checkIn(r,fromSign=false){
 const states=['做完了','只试了一部分','还没开始']
 const reasons=[
  ['想再做一次','跟想象的不一样','不想重复这个过程'],
  ['步骤太多','缺人帮忙','只对其中一部分感兴趣'],
  ['时间不够','不知道怎么开始','兴趣变了']
 ]
 const decisions=['再试一周','换个方向','先停在这里']
 let outcome=fromSign||r.done?0:-1,reason=-1,decision=-1
 show(`<small>行动复盘　·　约 1 分钟</small><h3>这次试得怎么样？</h3>
 <div class="insight">${escapeText(r.action)}</div>
 <form id="checkIn">
 <b>1　你做了多少？</b><div class="answers" id="outcomes"></div>
 <div id="experience" hidden><b id="reasonLabel"></b><div class="answers" id="reasons"></div>
 <label>${isSign(r)?'同学去了哪层，或者你遇到了什么困难？':'有没有一个想记下的细节？'}（可选）<textarea name="note" maxlength="600" placeholder="${isSign(r)?'例如，对方只记住了 12 个座位，没注意到楼层。':'例如，第一次做表格花了半小时，第二次只用了十分钟。'}"></textarea></label>
 <b>3　接下来你想怎么做？</b><div class="answers" id="decisions"></div></div>
 <div id="planNext" hidden><label>新的七天行动（可修改）<textarea maxlength="400" name="next"></textarea></label></div>
 <p id="afterReview" class="fine"></p>
 ${rationale(['reflection'],true)}
 <button type="submit" class="green" disabled>保存复盘</button></form>`)
 const form=$('#checkIn'),next=form.elements.next
 function buttons(target,items,current,fn){
  const area=$(target)
  area.innerHTML=items.map((s,i)=>'<button type="button" class="answer" aria-pressed="'+(current===i)+'">'+s+'</button>').join('')
  Array.from(area.children).forEach((b,i)=>b.onclick=()=>{
   Array.from(area.children).forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
   fn(i)
  })
 }
 function ready(){
  form.querySelector('[type=submit]').disabled=decision<0||outcome<0
  $('#afterReview').textContent=decision<0?'':[
   '将保留本次复盘，并新建一条行动，'+prettyDate(today()+7)+' 再回来看。',
   '保存后进入方向体验，挑一个不同的任务。','保存后这条行动就结束了，不会继续提醒。'
  ][decision]
 }
 function suggest(){
  if(decision!==0)return
  const suggested=outcome===0?(isSign(r)?'调整楼层和用途的顺序，换一位同学试试。':'选一个相近任务，比较哪一步更容易。'):
   (reason===1&&outcome===1?'先独自演练一次，记下还需要别人帮忙的地方。':'只花 5 分钟完成第一小步，写下最卡的地方。')
  if(!next.value||next.dataset.last===next.value)next.value=suggested
  next.dataset.last=suggested
 }
 function setOutcome(i){
  outcome=i;reason=-1
  $('#experience').hidden=false
  $('#reasonLabel').textContent=i===0?'2　做完有什么发现？（可选）':'2　是什么影响了你？（可选）'
  buttons('#reasons',reasons[i],reason,j=>{reason=j;suggest()})
  suggest();ready()
 }
 buttons('#outcomes',states,outcome,setOutcome)
 buttons('#decisions',decisions,decision,i=>{
  decision=i;$('#planNext').hidden=i!==0;next.required=i===0;suggest();ready()
 })
 if(outcome>=0)setOutcome(outcome)
 form.onsubmit=e=>{
  e.preventDefault()
  if(outcome<0||decision<0)return
  if(decision===0&&!next.value.trim()){next.value='';next.reportValidity();return}
  r.done=outcome===0
  r.review={date:prettyDate(today()),result:states[outcome],reason:reasons[outcome][reason]||'未选感受',note:form.elements.note.value.trim(),decision:decisions[decision],next:decision===0?next.value.trim():''}
  if(decision===0){
   const {review,...original}=r
   records.unshift({...original,...newWeek(),action:r.review.next})
  }
  save();dialog.close()
  if(decision===1)location.hash='paths'
  else $('#log').scrollIntoView()
 }
}
$('#download').onclick=()=>{
 const data=records.map(r=>[r.date,r.role,r.task,r.source?sourceURL(r.source):'',r.draft,r.opinion,r.why,(r.done?'已完成　':'原行动　')+r.action,r.review?reviewText(r.review):startDay(r)!=null?'复盘日　'+prettyDate(startDay(r)+7):''].filter(Boolean).join('\n')).join('\n\n')
 file('\ufeff'+data,'生涯树-大学探索记录.txt','text/plain;charset=utf-8')
}
$('#methods').innerHTML='<h3>这些题目能告诉我什么？</h3><p>你可以观察自己更喜欢哪类工作，下一步想验证什么。'+caveat+'</p><p>O*NET 描述美国职业的工作内容，仅用于设计情境。国内岗位练习在题目旁另列招聘公告。以下资料没有提供本网站的题库，也没有为本网站背书。</p><details><summary>逐项查看参考资料与用途</summary>'+Object.keys(references).map(referenceHTML).join('')+'</details>'
let lastDay=today()
function refreshDay(){
 if(today()!==lastDay){lastDay=today();renderLog()}
}
document.addEventListener('visibilitychange',refreshDay)
setInterval(refreshDay,30000)
renderLog()
