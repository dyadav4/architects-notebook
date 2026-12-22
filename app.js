const $=s=>document.querySelector(s)
const main=$('main'),dialog=$('dialog')
const paths={
 ...basicsIcons,
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 layers:'M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17',
 cases:'M3 6H9L11 8H21V20H3Z M3 6V4H10L12 6H20V8',
 quiz:'M8 5H4V22H20V5H16 M8 3H16V7H8Z M8 14L11 17L16 11',
 chart:'M4 19V13M12 19V5M20 19V9',search:'M17 17L22 22M19 11a8 8 0 1 1-16 0a8 8 0 1 1 16 0',
 moon:'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z',sun:'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12',
 save:'M6 3H18V21L12 17L6 21Z',right:'M9 6L15 12L9 18',down:'M6 9L12 15L18 9',left:'M15 6L9 12L15 18',menu:'M3 6H21M3 12H21M3 18H21',close:'M6 6L18 18M6 18L18 6',check:'M4 13L9 18L20 6',bolt:'M14 2L4 14H11L10 22L20 9H13Z',reset:'M3 10A9 9 0 1 1 5 18M3 4V10H9',pause:'M8 5V19M16 5V19',play:'M6 4L20 12L6 20Z',arrow:'M3 12H21M14 5L21 12L14 19',external:'M12 5H5V19H19V12M12 12L21 3M14 3H21V10'}
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const pad=n=>String(n).padStart(2,'0')
const fmt=t=>t[0]+'.'+t[1]
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=l=>'<a class="linkrow" href="#lesson/'+l.id+'"><span class="mono">'+pad(l.c+1)+'.'+pad(l.n+1)+'</span>'+l.title+'<span class="push">'+icon('right')+'</span></a>'
const btn=(label,act,k='',cls='')=>'<button class="btn '+cls+'" data-act="'+act+'">'+(k?icon(k):'')+label+'</button>'
const sq=(label,act,k)=>'<button class="square" data-act="'+act+'" title="'+label+'" aria-label="'+label+'">'+icon(k)+'</button>'
const state={last:0,done:[],saved:[],results:{},history:[],notes:{},...JSON.parse(localStorage.getItem('aws-study-v1')||'{}')}
function save(){localStorage.setItem('aws-study-v1',JSON.stringify(state))}
// The optional textbook is served only by the local course launcher.
const localReader=['localhost','127.0.0.1'].includes(location.hostname)&&location.port==='8000'
let pages=0,openChapter=lessons[state.last].c,here,view,param,model=false
const guide='https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03'
function topbar(){
 document.documentElement.classList.toggle('dark',!!state.dark)
 $('header').innerHTML=sq('Course outline','menu','menu').replace('square','square mobile')+`<a href="#lesson/${state.last}" class="brand"><img src="mark.svg" alt="">Architect’s Notebook</a><nav>${[['lesson','Course','book'],['guide','Study guide','layers'],['cases','Case studies','cases'],['practice','Practice','quiz'],['progress','Progress','chart']].map(([k,t,i])=>`<a class="${(view===k||(['start','path','services'].includes(view)&&k==='lesson')||(view==='workshop'&&k==='cases'))?'current':''}" href="#${k}${k==='lesson'?'/'+state.last:''}">${icon(i)}${t}</a>`).join('')}</nav>
 <button class="push find" data-act="search" aria-label="Search lessons">${icon('search')}<span>Search lessons</span><kbd>⌘ K</kbd></button>${sq('Saved lessons','saved','save')}${sq('Toggle theme','theme',state.dark?'sun':'moon')}`
}
function side(reveal=false){
 const el=$('aside'),percent=Math.round(100*state.done.length/lessons.length)
 el.innerHTML=`<div class="summary"><div class="wide"><strong>Course progress</strong><b class="accent small">${percent}%</b></div><div class="bar"><i style="width:${percent}%"></i></div><div class="wide small"><span>${state.done.length} of ${lessons.length} lessons</span><span class="mono">SAA-C03</span></div></div>
 <a class="chapter row ${view==='start'?'open':''}" href="#start/0">${icon('book')} Start here · AWS basics</a>
 <a class="chapter row ${view==='path'?'open':''}" href="#path">${icon('layers')} Learning path</a>
 ${chapters.map((c,i)=>`<button data-act="chapter:${i}" class="chapter ${i===openChapter?'open':''}" aria-expanded="${i===openChapter}"><span class="mono">${pad(i+1)}</span>${c.title}<span class="push row">${icon(i===openChapter?'down':'right')}</span></button>${i===openChapter?c.items.map(l=>`<a class="sideitem ${view==='lesson'&&here===l?'active':''} ${state.done.includes(l.id)?'done':''}" href="#lesson/${l.id}">${l.title}</a>`).join(''):''}`).join('')}`
 if(reveal&&$('.active')){const a=$('.active');el.scrollTop=a.offsetTop-el.clientHeight+90;if(a.offsetTop<el.clientHeight-60)el.scrollTop=0}
}
const intros=[
 'See how AWS isolates infrastructure and keeps an application running when one location fails.',
 'An identity establishes who is calling. Policies determine which operations that caller can perform on which resources and under what conditions.',
 'Follow data through storage, transport and application access. Each boundary needs its own protection and evidence that the controls work.',
 'A VPC is your network in a Region. Start with the addresses, trace the request and reply through route tables, then check which rules permit the traffic.',
 'EC2 provides virtual servers. Build a repeatable machine, distribute copies across zones and adjust how many run as demand changes.',
 'Amazon Simple Storage Service stores objects under keys. Start with how applications read and write, then choose how long to retain data and how quickly to retrieve it.',
 'A block device looks like a disk. A file service manages directories for clients. Pick the interface the application already understands before comparing performance.',
 'Relational engines organize data into tables. Separate three decisions: how to keep writes correct, how to handle failures and how to scale reads.',
 'Start with the queries your application must answer. Design keys around those access patterns before estimating throughput or adding caches.',
 'DNS tells a client where to connect. An edge service can shorten the path. A load balancer selects a destination for each connection or request.',
 'Separate accepting work from completing it. Queues absorb bursts, events notify subscribers and a workflow remembers the state of a longer process.',
 'Trace data from ingestion to transformation and analysis. Ordering, replay, latency and volume determine where buffering and durable storage belong.',
 'Define the amount of time and data the business can afford to lose. Work backward to a recovery plan and the evidence needed to test it.',
 'Plan an address space, connectivity and DNS before moving data. Measure transfer speed and plan how to handle changes during the move.',
 'Break the bill into hours, requests, storage and movement. Compare designs that meet the same reliability, security and performance requirements.'
]
function lesson(l){
 const ch=chapters[l.c],marked=state.done.includes(l.id),saved=state.saved.includes(l.id)
 return `${reviewReturn()}<div class="row crumb"><a href="#progress" class="accent">SAA-C03</a>${icon('right')}<span>${ch.title}</span>${icon('right')}Lesson ${l.n+1} of 14 <span class="push ${saved?'sel':''}">${sq(saved?'Remove bookmark':'Save lesson','bookmark',saved?'check':'save')}</span></div>
 <h1>${l.title}</h1><p class="lead">${l.need}</p>
 ${l.id===0?'<a href="#start/0" class="textlink">New to AWS? Start with six short lessons →</a>':''}
 ${l.n===0?readinessCheck(l.c):''}
 ${campusExample(l)}
 ${conceptNote(l)}
 ${foundationNote(l)}
 <div class="explain">
 <div class="row"><span class="pill">Task ${fmt(l.task)}</span><small>${tasks[l.task]}</small></div>
 <h2>${l.choice}</h2><p>${l.reason}</p>
 ${decisionNote(l.id)}
 ${primer(l.c)}
 ${!l.n?`<section class="sim">${lab(l.c)}</section>`:''}
 ${serviceLink(l.c,l.id)}
 ${scenarioSection(l.id)}
 <div class="tip"><strong>Exam trap</strong><p>${l.trap}</p></div>
 ${selfTest(l)}
 ${lessonSource(l)}
 ${chapterReading(l.c)}
 ${workshopChapter(l.task)<l.c?`<details><summary>Review an earlier workshop</summary>${taskLink(l.task)}</details>`:''}
 ${relatedUpdate[l.id]!==undefined?updateBox(relatedUpdate[l.id]):''}
 <div class="row wraprow">${localReader?btn((backgroundPages.has(l.id)?'Background · PDF p. ':'Lesson reference · PDF p. ')+l.page,'read:'+l.page,'book'):'<a class="btn" href="#guide/sources">Sources and exam coverage</a>'}<a class="btn" rel="noreferrer" target="_blank" href="${guide}/solutions-architect-associate-03-domain${l.task[0]}.html">AWS objectives ${icon('external')}</a></div>
 ${localReader?`<p class="small">${backgroundPages.has(l.id)?'This topic extends beyond the selected reading. The page gives background on the wider subject.':'From your local fourth edition. Follow the <a class="textlink" href="#guide">guided reading plan</a> for full chapters.'}</p>`:''}
 ${l.n?`<details><summary>Chapter simulation · ${labData[l.c][0]}</summary><section class="sim">${lab(l.c)}</section></details>`:''}
 <details><summary>Compare chapter decisions</summary>${ch.items.filter(x=>x!==l).map(x=>`<p><a class="textlink" href="#lesson/${x.id}"><b>${x.title}</b></a><br>${x.need}<br><b>${x.choice}.</b></p>`).join('')}</details>
 <details><summary>My notes</summary><textarea id="notes" placeholder="Explain this decision in your own words…">${safe(state.notes[l.id]||'')}</textarea></details>
 <section class="section"><div class="cap">Lesson recall</div><div id="quick">${quick(l)}</div></section>
 <div id="lesson-nav">${lessonNavigation(l)}</div></div>`
}
function quick(l,retry=false){
 const q=bank[l.id*2+1],answered=!retry&&state.results[q.q]?.length?state.results[q.q]:null
 return `<h3>${q.prompt}</h3>${choices(q,answered||[],!!answered,'quick')}${answered?feedback(q,answered)+btn('Try again','retry','reset'):''}`
}
function showCases(){
 const selected=chapters[param]?.items?chapters[param]:null
 return `<div class="cap">${selected?'Chapter '+(+param+1)+' · '+selected.title:'Architecture practice'}</div><h1>Case studies</h1>
 <p class="lead">Choose a design before opening each walkthrough. Explain what could fail and how you would test it.</p>
 <select id="casefilter" aria-label="Filter cases"><option value="">All 30 cases</option>${chapters.map((ch,i)=>`<option value="/${i}" ${ch===selected?'selected':''}>${ch.title}</option>`).join('')}</select>
 ${cases.map((cs,i)=>selected&&cs.c!==+param?'':`<article class="panel section"><div class="cap">${pad(i+1)} / ${chapters[cs.c].title}</div><h2>${cs.title}</h2><p>${cs.brief}</p><details><summary>Show walkthrough</summary><p>${cs.answer}</p>${cs.related.map(link).join('')}</details></article>`).join('')}
 ${selected?chapterFinish(+param):'<a href="#workshop" class="btn section">Browse workshops after the cases →</a>'}`
}
function progress(){
 if(param==='revision')return revisionPage()
 const count=Object.keys(state.results).length,correct=bank.filter(q=>isCorrect(q,state.results[q.q])).length
 return `<div class="cap">Your study record</div><h1>Progress</h1><p class="lead">You’ve marked ${state.done.length} of 210 lessons complete. Across recall drills and the scenario assessment, your latest answers are correct on ${correct} of ${count} attempted questions.</p>
 <div class="row wraprow"><a class="btn primary" href="#path">Learning path</a>${btn('Saved lessons','saved','save')}${localReader?btn('Open study guide','read:'+(state.page||45),'book'):'<a class="btn" href="#guide">Study guide</a>'}<a class="btn" href="#practice">Practice</a></div>
 <p class="small">Progress, notes and results stay in this browser at this address. They do not sync across devices or with another copy of the course. Clearing site data removes them.</p>
 ${revisionPanel()}
 ${levelPanel()}
 ${comparisonSummary()}<a class="btn" href="#guide/compare">Service comparisons</a> <a class="btn" href="#guide/sources">Sources &amp; exam coverage</a> <a href="#workshop" class="btn">Browse workshops by task ${icon('arrow')}</a><h2 class="section">Exam task coverage</h2><p>Each topic has a primary task. Completion tracks your reading. A question covering two tasks appears under both. The overall count includes it once.</p>
 ${domains.map((d,i)=>`<h3 class="section">${d} · ${examWeights[i]}%</h3>${Object.entries(tasks).filter(([k])=>k[0]==i+1).map(([k,t])=>{
 const list=lessons.filter(l=>l.task===k),n=list.filter(l=>state.done.includes(l.id)).length, qs=bank.filter(q=>q.right.some(a=>a.task===k)&&state.results[q.q])
 return `<details><summary>${fmt(k)} · ${t}<small>${n} / ${list.length} complete · ${qs.filter(q=>isCorrect(q,state.results[q.q])).length} / ${qs.length} attempted correct</small></summary>${taskLink(k)}${list.map(link).join('')}</details>`
 }).join('')}`).join('')}<p><a class="textlink" href="${guide}/solutions-architect-associate-03.html" target="_blank" rel="noreferrer">Official AWS SAA-C03 exam guide ↗</a></p>
 <h2>My notes</h2>${Object.entries(state.notes).filter(([,s])=>s.trim()).map(([i,s])=>link(lessons[i])+'<p>'+safe(s)+'</p>').join('')||'<p>Take notes in any lesson to see them here.</p>'}`
}
function modal(title,content){
 dialog.className='';dialog.innerHTML=`<div class="dialogtop wide"><strong>${title}</strong>${sq('Close','close','close')}</div><div class="pad">${content}</div>`
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function search(){
 modal('Search the course','<input type="search" id="query" style="width:100%" placeholder="Try S3, failover or 2.1"><div id="hits"></div>')
 const input=$('#query');input.focus()
 input.oninput=()=>{const terms=input.value.toLowerCase().trim().split(/\s+/)
 const found=lessons.filter(l=>lessonMatches(l,terms))
 const guides=Object.values(workshops).filter(w=>input.value.trim()&&terms.every(t=>[fmt(w.task),w.title,w.brief,w.a,w.b,w.c].join(' ').toLowerCase().includes(t)))
 const notes=input.value.trim()?comparisonSearch(terms):[]
 const serviceHits=serviceKeys.filter(k=>input.value.trim()&&terms.every(t=>Object.values(serviceLessons[k]).filter(v=>typeof v!=='function').flat(3).join(' ').toLowerCase().includes(t)))
 const labHit=input.value.trim()&&terms.every(t=>'college portal architecture lab ec2 rds auto scaling failover multi-az security group iam load balancer traffic break repair web server outage cost'.includes(t))?'<a class="linkrow" href="#services/portal">Build a resilient college portal →</a>':''
 const labResults=input.value.trim()?architectureList(architectureLabs.filter(l=>terms.every(t=>['architecture labs',l.title,l.slug,l.goal,l.aim,...l.nodes.flat(),...l.faults.map(f=>f[0])].join(' ').toLowerCase().includes(t)))):''
 $('#hits').innerHTML=labResults+labHit+serviceHits.map(serviceCard).join('')+(input.value.trim()?basicsSearch(terms):'')+guides.map(w=>taskLink(w.task)).join('')+notes.map(comparisonCard).join('')+found.map(link).join('')||'<p>No lessons found.</p>'}
 input.oninput()
}
function read(p){
 if(!pages)return modal('Study guide unavailable','<p>The optional reader needs the local fourth edition PDF and the supplied Python runtime. All course lessons and practice still work independently.</p>')
 p=Math.min(pages,Math.max(1,Math.round(+p||1)));state.page=p;save()
 dialog.className='reader'
 dialog.innerHTML=`<div class="dialogtop wide"><b class="hidephone">SAA-C03 · Study Guide, 4th ed.</b><div class="row">${sq('Previous page','read:'+(p-1),'left')}<input id="page" aria-label="PDF page" type="number" min="1" max="${pages}" value="${p}"><small>/ ${pages}</small>${sq('Next page','read:'+(p+1),'right')}</div>${sq('Close reader','close','close')}</div><div class="paper"><img alt="Study guide, PDF page ${p}" src="/page/${p}"></div><div class="wide pad">${btn('Previous','read:'+(p-1),'left')}${btn('Next page','read:'+(p+1),'right')}</div>`
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function isCorrect(q,ans){return !!ans&&ans.length===q.right.length&&q.right.every(l=>ans.includes(l.id))}
function choices(q,ans,locked,act='pick'){
 return q.options.map((l,i)=>{
 const right=q.right.includes(l),picked=ans.includes(l.id)
 return `<button class="option ${locked?(right?'sel':picked?'bad':''):picked?'sel':''}" aria-pressed="${picked}" data-act="${act}:${l.id}" ${locked?'disabled':''}><span class="letter">${String.fromCharCode(65+i)}</span><span>${l[q.pick]}${locked?'<small class="answerstatus">'+(right?'Correct':'')+(picked?(right?' · ':'')+'Your choice':'')+'</small>':''}</span></button>`
 }).join('')
}
function feedback(q,ans){
 if(q.applied)return explainOptions(q,ans)
 const ok=isCorrect(q,ans)
 return `<div class="box ${ok?'':'warn'}"><strong>${ok?'Correct':ans.length?'Review this choice':'Unanswered'}</strong>${q.right.map(l=>`<p><b>${l.choice}.</b> ${l.reason}</p>`).join('')}${q.options.filter(l=>ans.includes(l.id)&&!q.right.includes(l)).map(l=>`<p><b>${l.title}</b> applies to a different problem. ${q.mode===1?l.choice+'.':l.need}</p>`).join('')}</div>`
}
function practice(){
 if(param==='levels')return levelPage()
 if(param==='assessment')return '<a class="textlink" href="#practice">← All practice</a><h1>Scenario assessment</h1>'+assessmentBox()+(state.run?'<a class="btn section" href="#practice/run">Resume current practice</a>':'')
 const c=lessons[state.last].c
 const wrong=drills.filter(q=>state.results[q.q]&&!isCorrect(q,state.results[q.q])).length
 return `<div class="cap">SAA-C03 / Practice</div><h1>Practice by decision</h1><a class="textlink" href="${revisionHome}">Your revision plan →</a>
 <p class="lead">Build recall with lesson drills, try the three levels of difficulty and finish with 28 separate scenarios.</p>
 ${state.run?'':`<section class="panel"><div class="cap">Start with your chapter</div><h2>${chapters[c].title}</h2><div class="row wraprow"><a class="btn primary" href="#cases/${c}">Try both cases</a>${practiceChapter(c)}</div><p>These questions use the same scenarios as the lessons. Use them for recall.</p></section>`}
 ${state.run?'':levelPanel()}
 <h2 class="section">${state.run?'Current practice':'Mixed lesson drills'}</h2>
 ${state.run?`<div class="panel"><h2>${state.run.title} in progress</h2><p>${completed(state.run)} answered. Timed sessions keep counting while you’re away.</p><a class="btn primary" href="#practice/run">Resume</a> ${btn('Finish early','confirm')}</div>`:`
 <div class="row wraprow">${btn('Mixed set · 10','start:mixed','quiz','primary')}${wrong?btn('Review misses · '+wrong,'start:missed','reset'):''}</div>
 <div class="grid">${domains.map((d,i)=>`<button class="card" data-act="start:d${i+1}"><b>${d}</b><p>10 questions · ${examWeights[i]}% of scored content</p></button>`).join('')}</div>
 <h2 class="section">Timed recall sets</h2><p>Each set has 65 questions and a 130-minute timer. Each set tests a lesson at most once. Topics recur across sets. This site grades all 65 answers as a percentage. AWS scores 50 questions and mixes in 15 unidentified, unscored questions. Its passing score of 720 on a 100–1,000 scale has no fixed percentage equivalent. <a class="textlink" href="#guide/sources">How the exam works</a>. Use independent mocks for a fresh assessment.</p>
 ${forms.map((_,i)=>`<div class="linkrow"><b>Timed set ${i+1}</b><span class="push small hidephone">65 questions · 130 min</span>${btn('Start','start:'+i,'play')}</div>`).join('')}`}
 ${state.run?levelPanel():''}
 <h2 class="section">After the workshops</h2><a class="btn" href="#practice/assessment">Scenario assessment · 28 questions →</a>
 <h2 class="section">Recent attempts</h2>${state.history.map((r,i)=>`<a class="linkrow" href="#practice/review${i}">${r.title} · ${new Date(r.time).toLocaleDateString()}<b class="push">${r.score} / ${r.ids.length}</b>${icon('right')}</a>`).join('')||'<p>Finish a set to review your results.</p>'}`
}
function start(k){
 if(state.run)return
 let ids,title,until
 if(k==='assessment'){ids=shuffle(assessment.map(q=>q.q),55021);title='Scenario assessment'}
 else if(k.startsWith('c')&&chapters[+k.slice(1)]){
 const c=+k.slice(1)
 ids=shuffle(chapters[c].items.map(l=>l.id*2),Date.now())
 title='Chapter '+(c+1)+' · '+chapters[c].title
 }
 else if(forms[k]){ids=forms[k];title='Timed set '+(+k+1);until=Date.now()+7800000}
 else{
 const pool=drills.filter(q=>k==='missed'?state.results[q.q]&&!isCorrect(q,state.results[q.q]):k==='mixed'||q.right.every(l=>l.task[0]===k[1]))
 ids=shuffle(pool,Date.now()).sort((a,b)=>Number(!!state.results[a.q])-Number(!!state.results[b.q])).slice(0,k==='missed'?pool.length:10).map(q=>q.q)
 title=k==='missed'?'Review misses':k==='mixed'?'Mixed set':domains[+k[1]-1]
 }
 if(!ids.length)return
 state.run={chapter:k.startsWith('c')?+k.slice(1):null,diagnostic:k==='assessment',title,ids,until,at:0,answers:{},flags:[]};save();location.hash='practice/run'
}
function finish(){
 const r=state.run
 if(!r)return
 dialog.close()
 recordAnswers(r.ids,r.answers,r.flags)
 r.score=r.ids.filter(i=>isCorrect(bank[i],r.answers[i])).length;r.time=Date.now()
 if(r.diagnostic&&!state.firstAssessment){
  state.firstAssessment={score:r.score,skipped:r.ids.filter(id=>bank[id].right.length!==(r.answers[id]?.length||0)).length,missed:[...new Set(r.ids.filter(id=>!isCorrect(bank[id],r.answers[id])).map(id=>bank[id].task))]}
 }
 state.history.unshift(r);state.history.length=Math.min(20,state.history.length);delete state.run;save()
 location.hash='practice/review0'
}
function prompt(q){
 return `<h3>${q.prompt}</h3>${q.mode===2&&!q.applied?q.right.map((l,i)=>`<p>${i+1}. ${l.need}</p>`).join(''):''}`
}
function completed(r){return r.ids.filter(id=>r.answers[id]?.length===bank[id].right.length).length}
function attempt(r){
 const q=bank[r.ids[r.at]],a=r.answers[q.q]||[]
 return `<div class="wide"><div class="cap">${r.title}</div><strong id="clock"></strong></div>
 <h2>Question ${r.at+1} of ${r.ids.length}</h2><div class="bar"><i style="width:${completed(r)*100/r.ids.length}%"></i></div>
 <div id="question" class="section">${prompt(q)}${choices(q,a,false)}</div>
 <div class="wide wraprow section">${r.at?btn('Previous','jump:'+(r.at-1),'left'):''}${btn(r.flags.includes(q.q)?'Unflag':'Flag for review','flag','save')} ${r.at<r.ids.length-1?btn('Next','jump:'+(r.at+1),'arrow','primary'):btn('Finish','confirm','check','primary')}</div>
 <div class="line"><p>${completed(r)} answered · ${r.flags.length} flagged</p><div class="nums">${r.ids.map((id,i)=>`<button class="${i===r.at?'here ':''}${r.flags.includes(id)?'bad':r.answers[id]?.length===bank[id].right.length?'sel':''}" data-act="jump:${i}">${i+1}</button>`).join('')}</div></div>
 <div class="row section wraprow"><a class="btn" href="#practice">Save & exit</a>${btn('Finish set','confirm')}</div>`
}
function result(r){
 return `<div class="cap">${r.title}</div><h1>${r.score} of ${r.ids.length} correct</h1><p class="lead">Raw score · ${Math.round(r.score*100/r.ids.length)}%. Expand an answer to review the reasoning.</p>
 <div class="row wraprow"><a class="btn" href="#practice">Back to practice</a><a class="btn" href="${revisionHome}">Your revision plan</a>${Number.isInteger(r.chapter)?`<a class="btn primary" href="#cases/${r.chapter}">Return to chapter cases →</a>`:''}</div>
 <div class="grid">${domains.map((d,i)=>{const list=r.ids.filter(j=>bank[j].domain===i+1);return list.length?`<div class="box" style="margin:0">${d} · ${list.filter(j=>isCorrect(bank[j],r.answers[j])).length} / ${list.length}</div>`:''}).join('')}</div>
 ${diagnosticReview(r)}
 ${r.ids.map((id,i)=>{const q=bank[id],a=r.answers[id]||[];return `<details><summary>${i+1}. ${q.applied?tasks[q.task]:q.right.map(l=>l.title).join(' + ')} <span class="pill ${isCorrect(q,a)?'':'bad'}">${isCorrect(q,a)?'Correct':a.length?'Review':'Skipped'}</span></summary>${prompt(q)}${choices(q,a,true)}${feedback(q,a)}${q.applied?'':q.right.map(link).join('')}</details>`}).join('')}`
}
function tick(){
 const end=state.run?.until;if(!end)return
 const t=Math.ceil((end-Date.now())/1000)
 if(t<=0){finish();return}
 if($('#clock'))$('#clock').textContent=Math.floor(t/60)+':'+pad(t%60)+' left'
}
function render(){
 dialog.close();document.body.classList.remove('show')
 ;[view,param]=location.hash.slice(1).split('/')
 if(!view && (state.introStep!=null || !localStorage.getItem('aws-study-v1'))){
 view='start';param=state.introStep??0
 }
 const reviewing=!!reviewReturn()
 if(view==='start'&&!reviewing){state.introStep=startIndex(param);save()}
 if(view==='services'&&param&&!['architecture','portal','enrollment','incident','lab','report','migration','scenarios'].includes(param)&&!serviceKeys.includes(param))view='path'
 if(!['services','start','path','guide','cases','practice','progress','workshop'].includes(view))view='lesson'
 if(view==='lesson'){
 here=lessons[+param]||lessons[state.last];openChapter=here.c
 if(!reviewing){delete state.introStep;state.last=here.id;save()}
 }
 model=false;topbar();side(true)
 let content
 if(view==='services'){
  if(param==='architecture')content=architecturePage()
  else if(param==='portal')content=portalPage()
  else if(param==='scenarios')content=scenarioIndex()
  else if(param==='migration')content=migrationPage()
  else if(param==='report')content=reportPage()
  else if(param==='lab')content=labPlanPage()
  else if(param==='incident')content=incidentPage()
  else if(param==='enrollment')content=enrollmentPage()
  else content=param?servicePage(param):serviceIndex()
 }
 if(view==='path')content=pathPage()
 if(view==='start')content=startPage(startIndex(param))
 if(view==='lesson')content=lesson(here)
 if(view==='cases')content=showCases()
 if(view==='progress')content=progress()
 if(view==='guide')content=library()
 if(view==='workshop')content=workshop(param)
 if(view==='practice'){
 const r=param?.startsWith('review')&&state.history[+param.slice(6)]
 content=param==='run'&&state.run?attempt(state.run):r?result(r):practice()
 }
 if(location.hash.endsWith('/revision')&&((view==='practice'&&param==='levels')||(view==='guide'&&param==='compare')))content=revisionLink()+content+revisionLink()
 main.innerHTML='<div class="wrap">'+content+'</div>';tick();window.scrollTo(0,0)
 if(view==='guide'&&param==='objectives')$('.objective[open]')?.scrollIntoView({block:'center'})
 if(view==='lesson'&&location.hash.split('/')[2]==='compare')$('#worked')?.scrollIntoView()
 document.title=($('h1')||$('h2')).textContent+' · Architect’s Notebook'
}
function toggleList(arr,i){if(arr.includes(i))arr.splice(arr.indexOf(i),1);else arr.push(i)}
document.addEventListener('click',e=>{
 if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}
 if(e.target.closest('a')){dialog.close();document.body.classList.remove('show')}
 if(e.target.closest('main'))document.body.classList.remove('show')
 const b=e.target.closest('[data-act]');if(!b)return
 const [act,s]=b.dataset.act.split(':'),i=+s,r=state.run
 switch(act){
 case 'revise':case 'recheck':revisionAction(b);return
 case 'level':levelAction(b,s,Number(b.dataset.act.split(':')[2]));return
 case 'arch':updateArchitecture(b,s,Number(b.dataset.act.split(':')[2]));return
 case 'portal':updatePortal(s,s==='repair'?b.dataset.act.split(':')[2]:Number(b.dataset.act.split(':')[2]),b);return
 case 'comparison':answerComparison(i);break
 case 'scenario':case 'scenario-reset':showScenario(b,i);return
 case 'migration':answerMigration(b,i);return
 case 'labplan':changeLabPlan(b,s);return
 case 'incident':answerIncident(b,i);return
 case 'trace':showEnrollmentStep(i);return
 case 'compare-service':case 'answer-service':case 'answer-report':serviceAction(b,act,i);return
 case 'predict':{
 for(const choice of $('#intro-choices').children){
 choice.classList.toggle('sel',choice===b)
 choice.setAttribute('aria-pressed',String(choice===b))
 }
 $('#prediction').innerHTML=explainPrediction(basics[startIndex(param)],i)
 return
 }
 case 'menu':document.body.classList.toggle('show');break
 case 'theme':state.dark=!state.dark;topbar();break
 case 'chapter':openChapter=openChapter===i?-1:i;side();$('button.chapter.open')?.scrollIntoView({block:'nearest'});break
 case 'search':search();break
 case 'saved':modal('Saved lessons',state.saved.map(j=>link(lessons[j])).join('')||'<p>Use the bookmark beside a lesson title to save it here.</p>');break
 case 'close':dialog.close();break
 case 'bookmark':toggleList(state.saved,here.id);b.parentElement.classList.toggle('sel');b.outerHTML=state.saved.includes(here.id)?sq('Remove bookmark','bookmark','check'):sq('Save lesson','bookmark','save');break
 case 'toggle':model=!model;$('.sim').innerHTML=lab(here.c,model);break
 case 'pause':b.innerHTML= $('.stage').classList.toggle('still')?icon('play'):icon('pause');break
 case 'readmark':{
 state.readings??=[];toggleList(state.readings,i)
 b.outerHTML=btn(state.readings.includes(i)?'Completed':'Mark read','readmark:'+i,'check',state.readings.includes(i)?'sel':'')
 if($('#path-count'))$('#path-count').textContent=state.readings.length
 if($('#reading-summary'))$('#reading-summary').textContent='Guided readings · '+state.readings.length+' of '+readings.length+' complete'
 break}
 case 'read':read(i);break
 case 'advance':
 if(!state.done.includes(here.id))state.done.push(here.id)
 location.hash=nextTarget(here);break
 case 'done':toggleList(state.done,here.id);side(true);$('#lesson-nav').innerHTML=lessonNavigation(here);break
 case 'quick':recordAnswers([here.id*2+1],{[here.id*2+1]:[i]});$('#quick').innerHTML=quick(here);break
 case 'retry':$('#quick').innerHTML=quick(here,true);break
 case 'start':start(s);break
 case 'jump':r.at=i;render();break
 case 'flag':toggleList(r.flags,r.ids[r.at]);$('.wrap').innerHTML=attempt(r);tick();break
 case 'pick':{
 const id=r.ids[r.at],q=bank[id],a=r.answers[id]||[]
 if(q.mode===2){if(a.length===2&&!a.includes(i))a.shift();toggleList(a,i);if(a.length)r.answers[id]=a;else delete r.answers[id]}
 else r.answers[id]=[i]
 $('.wrap').innerHTML=attempt(r);tick();break}
 case 'confirm':if(r)modal('Finish this attempt?',`<p>${r.ids.filter(j=>r.answers[j]?.length!==bank[j].right.length).length} incomplete · ${r.flags.length} flagged. Incomplete answers count as incorrect.</p><div class="row">${btn('Keep working','close')}${btn('Submit answers','submit','check','primary')}</div>`);break
 case 'submit':finish();break
 }
 save()
})
document.addEventListener('input',e=>{if(e.target.id==='draft'){state.plans??={};state.plans[param]=e.target.value;save()}
 if(e.target.id==='notes'){state.notes[here.id]=e.target.value;save()}})
document.addEventListener('change',e=>{if(e.target.id==='ar-mode')updateArchitecture(e.target,'mode',Number(e.target.value))
 if(e.target.id==='portal-event')updatePortal('event',e.target.value,e.target)
 if(e.target.id==='casefilter')location.hash='cases'+e.target.value})
document.addEventListener('keydown',e=>{
 if(dialog.open&&dialog.classList.contains('reader')){
 if(e.key==='Enter'&&e.target.id==='page')read(e.target.value)
 if(e.key==='ArrowRight')read(state.page+1)
 if(e.key==='ArrowLeft')read(state.page-1)
 return
 }
 if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();search()}
 if(e.key==='Escape')document.body.classList.remove('show')
 if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.ar-node')){e.preventDefault();updateArchitecture(e.target,'step',Number(e.target.dataset.act.split(':')[2]));return}
 if(e.key==='Enter'&&e.target.id==='query')$('#hits a')?.click()
})
window.addEventListener('hashchange',render)
if(localReader)fetch('/reader').then(r=>r.json()).then(n=>pages=n).catch(()=>{})
setInterval(tick,1000);render()
