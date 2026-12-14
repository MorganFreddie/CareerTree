'use strict'
const all=s=>[...document.querySelectorAll(s)]
const sourceURL=id=>'https://www.ncss.cn/student/jobs/'+id+'/detail.html'
const filterGroups=[
 ['owner','企业性质',['央企体系','地方国企','民企','外企','性质待核']],
 ['sector','所属行业',['互联网','非互联网']],
 ['size','企业规模',['大厂','中厂','小厂']],
 ['type','机会类型',['实习','校招','全职']]
]
const labels={大厂:'大厂 · 1000 人及以上',中厂:'中厂 · 100–999 人',小厂:'小厂 · 1–99 人'}
const selected=[],criteria={}
const comparisonKey='careerTree-pilot-compare'
try{
 const ids=JSON.parse(localStorage.getItem(comparisonKey))
 if(Array.isArray(ids))selected.push(...[...new Set(ids)].map(id=>listings.find(j=>j.id===id)).filter(Boolean).slice(0,3))
}catch{}
function route(){
 const hash=location.hash.slice(1)
 const target=['paths','stats','log'].includes(hash)?hash:'home'
 for(const el of all('main>section'))el.hidden=el.id!==target
 for(const a of all('nav a'))a.classList.toggle('active',a.hash==='#'+target)
 if(dialog.open)dialog.close()
 if(hash==='jobs')$('#jobs').scrollIntoView({behavior:'instant'})
 else window.scrollTo({top:0,behavior:'instant'})
}
window.addEventListener('hashchange',route)
$('#filters').innerHTML=filterGroups.map(([key,name,opts])=>'<div role="group" aria-label="'+name+'"><b>'+name+'</b>'+['',...opts].map(o=>'<button data-filter="'+key+'" value="'+o+'">'+(labels[o]||o||'不限')+'</button>').join('')+'</div>').join('')
$('#filters').onclick=e=>{
 const b=e.target.closest('[data-filter]')
 if(!b)return
 criteria[b.dataset.filter]=b.value
 filterJobs()
}
$('#query').oninput=filterJobs
$('#reset').onclick=()=>{
 for(const [key] of filterGroups)delete criteria[key]
 $('#query').value=''
 filterJobs()
}
function filterJobs(){
 for(const b of all('[data-filter]'))b.setAttribute('aria-pressed',String(b.value===(criteria[b.dataset.filter]||'')))
 const terms=$('#query').value.trim().toLowerCase().split(/\s+/)
 const result=listings.filter(j=>filterGroups.every(([k])=>!criteria[k]||j[k]===criteria[k])&&terms.every(t=>[j.title,j.company,j.city,j.degree,j.industry,j.skills,j.summary].join(' ').toLowerCase().includes(t)))
 $('#count').textContent='找到 '+result.length+' / '+listings.length+' 份样本'
 $('#results').innerHTML=result.map(j=>`<article class="job">
 <div class="row"><small>${j.owner}　·　${j.industry}</small><span class="tag">${j.type}</span></div>
 <h3>${j.title}</h3><p>${j.company}</p>
 <p class="meta">${j.city}　·　${j.degree}　·　${j.people} 人</p>
 <div class="skills">${j.skills.split(' / ').map(s=>'<span>'+s+'</span>').join('')}</div>
 <div class="row bottom"><button data-id="${j.id}" class="read">查看与试做 ↗</button><button data-pair="${j.id}"></button></div>
 </article>`).join('')||'<div class="empty">这批样本暂未覆盖该组合。请尝试放宽条件，或去 <a target="_blank" rel="noopener" href="https://www.ncss.cn/">国家大学生就业服务平台 ↗</a> 扩大搜索。</div>'
 for(const article of all('.job'))article.onclick=e=>{
  const b=e.target.closest('[data-pair]')
  const j=listings.find(j=>j.id===article.querySelector('[data-id]').dataset.id)
  if(b)toggleJob(j)
  else details(j)
 }
 $('#summary').innerHTML='<b>当前条件共 '+result.length+' 份样本</b>'+filterGroups.map(([key,label,opts])=>'<p>'+label+'　'+opts.map(opt=>opt+' '+result.filter(j=>j[key]===opt).length).join('　')+'</p>').join('')
 renderSelection()
}
function toggleJob(j){
 const i=selected.indexOf(j)
 if(i>=0)selected.splice(i,1)
 else if(selected.length<3)selected.push(j)
 try{localStorage.setItem(comparisonKey,JSON.stringify(selected.map(x=>x.id)))}catch{}
 renderSelection()
}
function renderSelection(){
 $('#compare').disabled=selected.length<2
 $('#compare').textContent='对比 '+selected.length+' / 3'
 $('#selected').innerHTML=selected.length?selected.map(j=>'<button data-remove="'+j.id+'">'+j.title+'　×</button>').join('')+'<small>'+(selected.length===1?'再选一份即可对比':'最多选三份')+'</small>':''
 for(const b of all('[data-remove]'))b.onclick=()=>toggleJob(selected.find(j=>j.id===b.dataset.remove))
 for(const b of all('[data-pair]')){
  const included=selected.some(j=>j.id===b.dataset.pair)
  b.textContent=included?'✓ 已加入':'+ 加入对比'
  b.setAttribute('aria-pressed',String(included))
  b.disabled=!included&&selected.length>=3
 }
}
function show(content,wide=false){
 dialog.classList.toggle('wide',wide)
 demo.innerHTML=content
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.addEventListener('close',()=>dialog.classList.remove('wide'))
const original=j=>'<a target="_blank" rel="noopener" href="'+sourceURL(j.id)+'">招聘原文 ↗</a>'
function details(j){
 show(`<small>历史样本　·　${j.type}　/　${j.owner}</small>
 <h3>${j.title}</h3><p>${j.company}<br>${j.industry}　·　${j.people} 人　·　${j.city}</p>
 <b>公告要点</b><p>${j.degree}　·　${j.skills}<br>${j.summary}</p>
 <p class="fine">${original(j)}　国家大学生就业服务平台<br>2026.12.14 整理，可能已下线。投递前请另查当期公告。</p>
 <div class="practice"><b>原创练习　·　约 15 分钟</b><p>${j.task}</p></div>
 <button id="practice" class="green">开始试做 →</button>`)
 $('#practice').onclick=()=>{job=j;draft='';reflection='';customAction='';preference=1;work();dialog.scrollTop=0}
}
$('#compare').onclick=()=>{
 const rows=[['title','岗位'],['company','招聘主体'],['owner','企业性质'],['industry','行业'],['people','平台人数'],['type','类型'],['city','地点'],['degree','学历'],['skills','技能线索'],['summary','核实要点'],['task','试做内容']]
 const shared=selected[0].skills.split(' / ').filter(s=>selected.every(j=>j.skills.split(' / ').includes(s)))
 show('<small>同屏比较　/　历史招聘样本</small><h3>先看看工作的差别</h3><p>共同技能标签　'+(shared.join('、')||'样本未标注相同技能，建议逐项读职责。')+'</p><div class="tableWrap"><table>'+rows.map(([key,label])=>'<tr><th scope="row">'+label+'</th>'+selected.map(j=>'<td>'+j[key]+'</td>').join('')+'</tr>').join('')+'<tr><th>来源</th>'+selected.map((j,i)=>'<td>'+original(j)+'<br><button class="read" data-detail="'+i+'">查看练习 →</button></td>').join('')+'</tr></table></div><p class="fine">不同城市、届次和单位条件可能不同。横向对比用于生成问题，无法据此推断企业规模与招聘要求的因果关系。</p>',true)
 for(const b of all('[data-detail]'))b.onclick=()=>details(selected[+b.dataset.detail])
}
$('#industry').innerHTML=wages.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')
$('#industry').value='8'
function plot(){
 const row=wages[+$('#industry').value],start=$('#year').value==='2025'?1:3
 const values=row.slice(start,start+2)
 $('#chart').innerHTML=values.map((v,i)=>'<div><div class="row"><span>城镇'+(i?'私营':'非私营')+'单位</span><b>'+v.toLocaleString('zh-CN')+' 元</b></div><div class="track"><div style="width:'+v/2600+'%"></div></div></div>').join('')
}
$('#industry').onchange=plot
$('#year').onchange=plot
const fbKey='careerTree-pilot-v1'
$('#feedback').onclick=()=>{
 show(`<small>V1.0　/　试用反馈</small><h3>什么地方让你停住了？</h3>
 <p>试试搜索“前端”，对比两份样本，核对招聘原文，再试做一题。请记录最难做决定的那一步。</p>
 <label>完成情况<select id="progress"><option>尚未开始</option><option>完成筛选</option><option>完成对比</option><option>查看原文</option><option>已保存一次行动</option><option>一周后已尝试</option></select></label>
 <label>发现与建议<textarea id="comments" maxlength="3000" placeholder="哪条信息有帮助？还缺什么依据？"></textarea></label>
 <p id="fbStatus" class="fine">自动保存在本机，不会上传。导出后可自行决定是否分享。</p>
 <div class="row"><button id="discard">清除反馈</button><button id="exportFb" class="green">导出反馈 ↓</button></div>`)
 const progress=$('#progress'),comments=$('#comments')
 try{
  const prior=JSON.parse(localStorage.getItem(fbKey))
  if(prior){progress.value=prior.progress;comments.value=prior.text}
 }catch{}
 function persist(){
  try{localStorage.setItem(fbKey,JSON.stringify({progress:progress.value,text:comments.value}))}
  catch{$('#fbStatus').textContent='本机无法保存，请导出反馈。'}
 }
 progress.onchange=persist;comments.oninput=persist
 $('#discard').onclick=()=>{
  if(!confirm('清除本机反馈？'))return
  progress.selectedIndex=0;comments.value='';persist()
 }
 $('#exportFb').onclick=()=>{
  const a=document.createElement('a')
  a.download='生涯树-试用反馈.txt'
  a.href=URL.createObjectURL(new Blob(['\ufeff生涯树 V1.0\n',progress.value,'\n',comments.value],{type:'text/plain;charset=utf-8'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
}
filterJobs()
plot()
route()
