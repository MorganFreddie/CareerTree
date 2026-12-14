'use strict'
const paths=[
 {
  stage:'还没方向', question:'“专业能做什么，我还说不清。”',
  focus:'暂时放下岗位名称，从一件你愿意动手做的事开始。',
  task:'图书馆总是没座位，你想怎么帮忙？',time:15,role:'信息设计 · 运营分析 · 用户研究',
  brief:'期末周，自习室常有人找不到空座。选一项你愿意尝试的工作。',
  tasks:[
   ['画一块指示牌','信息设计','一楼已满，二楼剩 12 个安静座位，三楼剩 6 个讨论座位。用三行文字设计入口指示牌。','快速看五秒，读者能否找到合适的楼层？','请人看指示牌后复述。'],
   ['找出空座规律','运营分析','模拟记录中，周一至周三的午间空座分别为 5、8、6 个，晚间为 23、18、20 个。写一句建议和一条局限。','区分这三天的现象和长期规律。还缺哪些时段的数据？','再记录一个时段的公开空座数，看看原来的建议是否成立。'],
   ['了解同学的困扰','用户研究','有人说“图书馆太难用了”。写两个中立问题，了解上一次找座位的具体经历。','能否听到当时的动作和细节，同时避免暗示对方该怎么回答？','经对方同意后做一次五分钟访谈，只整理匿名观察。']
  ]
 },
 {
  stage:'在选实习',question:'“没做过这份工作，该投哪个岗位？”',
  focus:'用同一场社团活动试两种工作，比较你更愿意重复哪一部分。',
  task:'改进社团活动的报名体验',time:20,role:'产品经理 · 数据分析 · 内容运营',
  brief:'一场新手摄影活动有 100 人访问报名页，40 人开始填写，15 人成功报名。你想先做什么？',
  tasks:[
   ['精简报名步骤','产品经理','原表单要求填写昵称、联系方式、设备型号、摄影经验和个人简介。设计一个三步报名流程，说明删改理由。','组织者能否通知参加者？每个保留字段都有必要吗？','拿着草图请同学模拟一次报名，记录他迟疑的步骤。'],
   ['分析报名流失','数据分析','比较两步流失率。','两个比例应为 40% 和 37.5%。比例本身不能说明流失的原因。','用表格模拟两个不同来源的访问者，比较各自的转化率。'],
   ['写一段活动介绍','内容运营','摄影活动周六下午举行，手机即可参加，现场练习构图。用一个标题和两句话邀请新手报名。','读者能看出活动时间、参与门槛和收获吗？','准备两个标题，请同学说出更想点开哪一个以及原因。']
  ]
 },
 {
  stage:'面临去向选择',question:'“就业、读研，还是换个方向？”',
  focus:'写出最想确认的条件，先用一个低成本行动减少不确定性。',
  task:'给一个未来选择做小实验',time:25,role:'就业准备 · 继续深造 · 跨专业探索',
  brief:'假设这周只能拿出两小时。你会把时间花在哪件事上？',
  tasks:[
   ['核对岗位要求','直接就业','找一份感兴趣的实习说明，摘出两项日常工作。写出一条已有的能力证据和一个需要验证的缺口。','是否把“想学的技能”和“能用作品证明的技能”分开了？','找第二份同方向的岗位说明，比较哪些要求重复出现。'],
   ['读一小段研究摘要','继续深造','找一篇目标方向的公开论文，阅读摘要，用自己的话写下研究问题、所用方法和一个想追问的问题。','你想弄明白哪个具体问题？下一步可以去哪里找答案？','花半小时读方法部分，记下你愿意继续研究的一个问题。'],
   ['试着做一次讲解','跨专业探索','选一门陌生方向的公开入门课，试做第一道练习。记下一个卡点和一项可以迁移的旧技能。','哪些困难来自工具陌生，哪些工作内容本身让你不感兴趣？','用半小时再做一道同类练习，比较两次体验。']
  ]
 }
]
const $=s=>document.querySelector(s)
const dialog=$('dialog'), key='careertree.college.v2'
let stage=0,choice=0,records=[],draft='',reflection='',customAction='',preference=1,job=null
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(data))records=data
}catch{}
function card(d){
 return `<article class="sample"><div><small>${d.stage}　/　探索起点</small><h3>${d.question}</h3><p>${d.focus}</p></div><div><small>快速体验　·　约 2 分钟</small><h3>${d.task}</h3><p>${d.role}</p></div><button class="green try">选一道题 <span>↗</span></button></article>`
}
function showStage(i){
 stage=i
 document.querySelectorAll('[data-stage]').forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
 $('#example').innerHTML=card(paths[i])
 $('.try').onclick=()=>{job=null;choose();dialog.showModal()}
}
document.querySelectorAll('[data-stage]').forEach((btn,i)=>btn.onclick=()=>showStage(i))
showStage(0)
const demo=$('#demo')
function choose(){
 const d=paths[stage]
 demo.innerHTML='<small>01　/　选择任务</small><h3>'+d.task+'</h3><p>'+d.brief+'</p>'+d.tasks.map(([name,role],i)=>'<button class="answer" data-pick="'+i+'">'+name+'<small>'+role+' ↗</small></button>').join('')
}
function taskInfo(){
 return job?[job.title,job.company,job.task,job.check,job.next]:paths[stage].tasks[choice]
}
const opinions=['想继续','还不确定','想换方向']
const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const isSign=r=>!r.source&&r.role==='信息设计'&&r.task==='画一块指示牌'
let selectedAnswer=-1
function begin(){
 selectedAnswer=-1;draft='';reflection='';customAction='';preference=-1
 work()
}
function meter(i,label){
 return '<small>第 '+i+' 步 / 共 2 步　·　'+label+'</small><div class="meter"><div style="width:'+i*50+'%"></div></div>'
}
function work(){
 const [name,role,instruction,check]=taskInfo()
 const q=job?null:questions[stage][choice]
 const question=job?name:q[0]
 const hint=job?instruction:q[1]
 const sign=!job&&stage===0&&choice===0
 const options=q?q[2]:[]
 demo.innerHTML=meter(1,role)+'<h3>'+question+'</h3><p>'+hint+'</p>'+
 '<form id="write">'+options.map(([label],index)=>'<button type="button" class="answer option" data-option="'+index+'"><span>'+String.fromCharCode(65+index)+'</span>'+label+'</button>').join('')+
 '<div id="explain" class="insight" hidden></div>'+
 (job?'<details class="reason"><summary>这道题从哪里来？</summary><p>'+original(job)+'　'+job.company+'。从岗位要求“'+job.skills+'”出发设计的模拟练习。'+caveat+'</p></details><details class="reason"><summary>不知道怎么开始？</summary><p>'+check+'</p><p>可以只写一个观察或一个疑问。比如“我想先确认哪些信息是不是真的有用”。</p></details>':rationale(q[3]))+
 '<label>'+(job?'写下你的尝试或疑问':sign?'指示牌预览 · 可直接改字':'选一项自动填入，也可以自己写')+
 '<textarea name="work" required maxlength="1500" placeholder="'+(job?'我的第一步是……我还不确定……':'点选上方答案，或在这里写你的想法')+'"></textarea></label>'+
 '<div class="row"><button type="button" id="switch">换个任务</button><button class="green">说说感受 →</button></div></form>'
 const field=$('#write textarea')
 field.value=draft
 const buttons=Array.from(demo.querySelectorAll('[data-option]'))
 const update=()=>{
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===selectedAnswer))
  $('#explain').hidden=selectedAnswer<0
  $('#explain').textContent=options[selectedAnswer]?.[2]||''
 }
 update()
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(field.value.trim()&&field.value!==options[selectedAnswer]?.[1]&&!confirm('要用这个示例替换自己写的内容吗？'))return
  selectedAnswer=i;field.value=options[i][1];update()
  $('#explain').scrollIntoView({block:'nearest'})
 })
 $('#switch').onclick=job?()=>{dialog.close();location.hash='jobs'}:choose
 $('#write').onsubmit=e=>{
  e.preventDefault()
  draft=field.value.trim()
  if(!draft){field.value='';field.reportValidity();return}
  reflect()
 }
 dialog.scrollTop=0
}
function reflect(){
 const other=paths[stage].tasks[(choice+1)%3]
 const sign=!job&&stage===0&&choice===0
 const suggestions=[sign?signPlan:taskInfo()[4],sign?'自己把指示牌放远一点，试着在 5 秒内找到安静区，记下最难看清的一行。':'再花 10 分钟重做最难的那一步，记下哪一处变容易了。',job?'换一份岗位样本，比较两次体验里更想重复的环节。':'试做“'+other[0]+'”，比较两次体验里更愿意重复的环节。']
 demo.innerHTML=meter(2,'我的选择')+`<h3>还愿意再做一次吗？</h3>
 <p>只说这一次的感受就好。选完可以改下一步。</p>
 <form id="reflection"><div class="answers">${opinions.map((s,i)=>'<button type="button" class="answer" data-feel="'+i+'">'+s+'</button>').join('')}</div>
 <div id="idea" hidden><div class="insight" id="whyThis"></div>
 <label>哪里让你有这种感觉？（可选）<textarea name="why" maxlength="400" placeholder="比如，我挺喜欢把复杂的事讲清楚。"></textarea></label>
 <label>接下来试一件事（可修改）<textarea name="action" maxlength="400" required></textarea></label>
 <p class="fine">保存后，${prettyDate(today()+7)} 回来看看。可提前复盘，也可下载日历提醒。</p></div>
 ${rationale(['reflection'],true)}
 <div class="row"><button type="button" id="back">上一步</button><button class="green" disabled>保存到我的行动</button></div></form>`
 const form=$('#reflection'),why=form.elements.why,action=form.elements.action
 why.value=reflection
 const options=Array.from(form.querySelectorAll('[data-feel]'))
 const select=i=>{
  if(!action.value||action.value===suggestions[preference])action.value=suggestions[i]
  preference=i
  options.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  $('#idea').hidden=false;form.querySelector('.green').disabled=false
  $('#whyThis').textContent=['你想继续，可以换个场景验证一下。','还拿不准，先试一个更小的步骤。','换个任务，看看哪种过程更吸引你。'][i]
 }
 options.forEach((b,i)=>b.onclick=()=>select(i))
 if(preference>=0)select(preference)
 if(customAction)action.value=customAction
 $('#back').onclick=()=>{reflection=why.value;customAction=action.value;work()}
 form.onsubmit=e=>{
  e.preventDefault()
  if(preference<0)return
  if(!action.value.trim()){action.value='';action.reportValidity();return}
  const [task,role]=taskInfo()
  const q=job?null:questions[stage][choice]
  records.unshift({task,role,source:job?.id,refs:q?.[3],draft,opinion:opinions[preference],why:why.value.trim(),action:action.value.trim(),...newWeek()})
  dialog.close();save();location.hash='log'
 }
 dialog.scrollTop=0
}
demo.addEventListener('click',e=>{
 const b=e.target.closest('[data-pick]')
 if(!b)return
 choice=+b.dataset.pick;begin()
})
$('#close').onclick=()=>dialog.close()
