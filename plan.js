const paths=[
 {age:'初中生',question:'“我好像什么都喜欢，怎么选？”',focus:'从熟悉的校园生活出发，找到愿意再试一次的动作。',task:'为新同学设计一张校园指南',time:10,role:'信息设计 · 校园服务',brief:'想象一位新同学刚到校，他找不到图书馆。你最愿意用什么方式帮他？',options:[
 ['画一张路线图','画出校门、转弯处和图书馆。每个位置只放一个标记。','试试信息设计','请同学按图复述路线，记下他停顿的地方。'],
 ['写三句指路提示','每句话只描述一个动作，加入一个容易看见的地标。','试试文字表达','读给同学听，看看哪句话可以更清楚。'],
 ['模拟一次带路','一人扮演新同学，一人带路。先问对方最担心走错哪一段。','试试沟通与服务','换一次角色，记下让你感到安心的提示。']]},
 {age:'高中生',question:'“喜欢一门课，适合学什么专业？”',focus:'用同一个问题比较不同学科的做事方法，保留两个值得深入了解的方向。',task:'研究食堂午间排队问题',time:20,role:'统计学 · 社会学 · 工业设计',brief:'模拟数据中，三个窗口分别有 8、12、20 人等候。你最想从哪里开始？',options:[
 ['分析数字','画出三个窗口的人数条形图，写下一个还需要收集的数据。','了解统计学','假设第三个窗口服务速度更快，原来的判断是否改变？'],
 ['了解同学的选择','设计两个不暗示答案的访谈问题，了解大家为什么选择某个窗口。','了解社会学','用虚构角色模拟访谈，记录哪个问题产生了新线索。'],
 ['重新安排动线','在纸上画一个分流指示牌，标出三个窗口和等候区域。','了解工业设计','让同学看五秒，再请他指出应该在哪里排队。']]},
 {age:'大学生',question:'“还没实习，怎么知道岗位适不适合？”',focus:'先体验工作中的一件小事，留下一个作品，再判断要不要继续投入。',task:'改进一次社团活动报名',time:30,role:'产品经理 · 数据分析 · 内容运营',brief:'模拟活动页有 100 次访问，40 人开始填写，15 人成功报名。你想先做哪一项工作？',options:[
 ['重画报名流程','画出精简后的三步流程，标记可以删去的字段及原因。','体验产品经理','邀请一位同学试走流程，记录卡住的步骤。'],
 ['找到流失环节','计算两个环节的转化率，写下一个需要进一步验证的原因。','体验数据分析','比较访问来源，说明还缺什么信息才能作判断。'],
 ['改写活动文案','写一个标题和两句话，让读者知道参加活动能做什么、如何报名。','体验内容运营','请一位同学复述活动亮点，再修改一处表达。']]}
]
const $=s=>document.querySelector(s)
const dialog=$('dialog')
let stage=0,choice=0
function card(d){
 return `<article class="sample"><div><small>${d.age}　/　探索起点</small><h3>${d.question}</h3><p>${d.focus}</p></div><div><small>体验任务　·　约 ${d.time} 分钟</small><h3>${d.task}</h3><p>${d.role}</p></div><button class="green try">试一试 <span>↗</span></button></article>`
}
function showStage(i){
 stage=i
 document.querySelectorAll('[data-stage]').forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
 $('#example').innerHTML=card(paths[i])
 $('.try').onclick=()=>{showStep(0);dialog.showModal()}
}
document.querySelectorAll('[data-stage]').forEach((btn,i)=>btn.onclick=()=>showStage(i))
showStage(0)
function showStep(step){
 const d=paths[stage],option=d.options[choice]
 const content=[
 '<h3>'+d.task+'</h3><p>'+d.brief+'</p>'+d.options.map(([name],i)=>'<button class="answer" data-pick="'+i+'">'+name+' <span>→</span></button>').join(''),
 '<h3>'+option[0]+'</h3><p>'+option[1]+'</p><label>在纸上完成后，写下一点发现（可选）<textarea maxlength="240" placeholder="刚才最有意思或最费劲的地方是……"></textarea></label><p>你愿意再做一次吗？</p><div class="answers">'+['愿意','还不确定','想换方向'].map((s,i)=>'<button class="answer" data-reflect="'+i+'">'+s+'</button>').join('')+'</div>'
 ]
 $('#demo').innerHTML='<small>'+d.age+'　/　'+['选择任务','动手体验','我的下一步'][step]+'</small>'+content[step]
}
$('#demo').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const {pick,reflect}=btn.dataset
 if(pick!=null){choice=+pick;showStep(1);return}
 if(reflect!=null){
 const d=paths[stage],item=d.options[choice],other=d.options[(choice+1)%3],note=$('textarea').value.trim()
 const next=[[item[2],item[3]],['换个角度，再比较一次','下次可以尝试“'+other[0]+'”，对比一下，哪个过程更吸引你？'],['排除一个方向也是收获','试试“'+other[0]+'”。'+other[1]]][+reflect]
 $('#demo').innerHTML='<small>我的下一步　/　'+btn.textContent+'</small><h3>'+next[0]+'</h3><p id="note"></p><p>'+next[1]+'</p><p class="note">这只是一条探索建议，随时可以改变主意。</p><button class="green">换个任务 ↺</button>'
 $('#note').textContent=note?'我的发现　'+note:''
 return
 }
 showStep(0)
}
$('#close').onclick=()=>dialog.close()
window.addEventListener('beforeprint',()=>{$('#example').innerHTML=paths.map(card).join('')})
window.addEventListener('afterprint',()=>showStage(stage))
