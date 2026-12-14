'use strict'
const paths=[
 {
  stage:'还没方向', question:'“专业能做什么，我还说不清。”',
  focus:'暂时放下岗位名称，从一件你愿意动手做的事开始。',
  task:'给校园图书馆做一次改进',time:15,role:'信息设计 · 运营分析 · 用户研究',
  brief:'期末周，自习室常有人找不到空座。选一项你愿意尝试的工作。',
  tasks:[
   ['画一块指示牌','信息设计','一楼已满，二楼剩 12 个安静座位，三楼剩 6 个讨论座位。用三行文字设计入口指示牌。','快速看五秒，读者能否找到合适的楼层？','请一位同学看五秒，记下他会去哪层和原因。'],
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
   ['分析报名流失','数据分析','分别计算从访问到填写、从填写到报名成功的转化率。写下一个假设，以及验证它所需要的数据。','两个比例应为 40% 和 37.5%。比例本身不能说明流失的原因。','用表格模拟两个不同来源的访问者，比较各自的转化率。'],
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
   ['试读一篇论文','继续深造','找一篇目标方向的公开论文，阅读摘要，用自己的话写下研究问题、所用方法和一个想追问的问题。','你想弄明白哪个具体问题？下一步可以去哪里找答案？','花半小时读方法部分，记下你愿意继续研究的一个问题。'],
   ['跨专业试做','跨专业探索','选一门陌生方向的公开入门课，试做第一道练习。记下一个卡点和一项可以迁移的旧技能。','哪些困难来自工具陌生，哪些工作内容本身让你不感兴趣？','用半小时再做一道同类练习，比较两次体验。']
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
 return `<article class="sample"><div><small>${d.stage}　/　探索起点</small><h3>${d.question}</h3><p>${d.focus}</p></div><div><small>体验任务　·　约 ${d.time} 分钟</small><h3>${d.task}</h3><p>${d.role}</p></div><button class="green try">试一试 <span>↗</span></button></article>`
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
function work(){
 const [name,role,instruction,check]=taskInfo()
 demo.innerHTML=`<small>02　/　${role}</small><h3>${name}</h3><p>${instruction}</p>
 <form><label>我的作品或观察<textarea name="work" required maxlength="1500" placeholder="在这里完成练习，或写下线下尝试的记录。"></textarea></label>
 <details><summary>查看自检提示</summary><p>${check}</p></details>
 <div class="row"><button type="button" id="switch">换个任务</button><button class="green">下一步 →</button></div></form>`
 $('textarea').value=draft
 $('#switch').onclick=job?()=>{dialog.close();location.hash='jobs'}:choose
 $('#demo form').onsubmit=e=>{
  e.preventDefault()
  draft=$('textarea').value.trim()
  if(!draft){$('textarea').value=''; $('textarea').reportValidity();return}
  reflect()
 }
}
const opinions=['想继续','还不确定','想换方向']
function reflect(){
 const tasks=paths[stage].tasks,other=tasks[(choice+1)%tasks.length]
 const suggestions=[taskInfo()[4],'找一位了解这个方向的人，问问他最经常重复的任务是什么。',job?'在岗位库选另一份样本，比较两次体验里更想重复的环节。':'试做“'+other[0]+'”，比较两次体验中更愿意重复的部分。']
 demo.innerHTML=`<small>03　/　回顾与行动</small><h3>还想再做一次吗？</h3>
 <form><div class="answers">${opinions.map((s,i)=>'<button type="button" class="answer" data-feel="'+i+'">'+s+'</button>').join('')}</div>
 <label>哪个环节让你产生了这个想法？<textarea name="why" maxlength="400" placeholder="比如，我喜欢整理数据，但不太喜欢写分析报告。"></textarea></label>
 <label>接下来七天，我打算……<textarea name="action" maxlength="400" required></textarea></label>
 <div class="row"><button type="button" id="back">上一步</button><button class="green">保存到我的行动</button></div></form>`
 const form=$('#demo form'),why=form.elements.why,action=form.elements.action
 why.value=reflection
 const choices=[...demo.querySelectorAll('[data-feel]')]
 const select=i=>{
  if(!action.value||action.value===suggestions[preference])action.value=suggestions[i]
  preference=i
  choices.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 }
 choices.forEach((b,i)=>b.onclick=()=>select(i))
 select(preference)
 if(customAction)action.value=customAction
 $('#back').onclick=()=>{reflection=why.value;customAction=action.value;work()}
 form.onsubmit=e=>{
  e.preventDefault()
  if(!action.value.trim()){action.value='';action.reportValidity();return}
  const [task,role]=taskInfo()
  records.unshift({task,role,source:job?.id,draft,opinion:opinions[preference],why:why.value.trim(),action:action.value.trim(),date:new Date().toLocaleDateString('zh-CN'),done:false})
  dialog.close();save();location.hash='log'
 }
}
demo.addEventListener('click',e=>{
 const b=e.target.closest('[data-pick]')
 if(!b)return
 choice=+b.dataset.pick;draft='';reflection='';customAction='';preference=1;work()
})
$('#close').onclick=()=>dialog.close()
function save(){
 try{localStorage.setItem(key,JSON.stringify(records))}
 catch{$('#privacy').textContent='浏览器无法保存此次更改，请在离开前导出记录。'}
 renderLog()
}
function renderLog(){
 $('#download').disabled=!records.length
 const log=$('#records')
 log.replaceChildren()
 if(!records.length)log.innerHTML='<p class="empty">完成一次任务后，这里会留下你的作品、感受和下一步。<a href="#paths">去选任务 ↗</a></p>'
 records.forEach((r,i)=>{
  const entry=document.createElement('article')
  entry.innerHTML='<small></small><h3></h3><details><summary>回看作品和感受</summary><p></p></details><div class="row"><button class="outline"></button><button class="delete">删除记录</button></div>'
  entry.querySelector('small').textContent=[r.date,r.role,r.opinion].join('　·　')
  entry.querySelector('h3').textContent=(r.done?'已完成　':'待尝试　')+r.action
  entry.querySelector('p').textContent=[r.task,r.draft,r.why].filter(Boolean).join('\n')
  const ref=listings.find(j=>j.id===r.source)
  if(ref){
   const link=document.createElement('button')
   link.className='outline'
   link.textContent='回看岗位 ↗'
   link.onclick=()=>details(ref)
   entry.querySelector('.row').insertBefore(link,entry.querySelector('.delete'))
  }
  const done=entry.querySelector('.outline')
  done.textContent=r.done?'撤回完成':'标记已完成'
  done.onclick=()=>{r.done=!r.done;save()}
  entry.querySelector('.delete').onclick=()=>{if(confirm('删除这次探索的作品、感受和行动？')){records.splice(i,1);save()}}
  log.append(entry)
 })
}
renderLog()
$('#download').onclick=()=>{
 const data=records.map(r=>[r.date,r.role,r.task,r.source?sourceURL(r.source):'',r.draft,r.opinion,r.why,(r.done?'已完成　':'待尝试　')+r.action].filter(Boolean).join('\n')).join('\n\n')
 const a=document.createElement('a')
 a.download='生涯树-大学探索记录.txt'
 a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/plain;charset=utf-8'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
