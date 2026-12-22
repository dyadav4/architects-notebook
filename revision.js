// Scenario answer IDs refer to options, not lessons. Map each stable question ID
// to a review prompt and the lesson(s) that support that decision.
const scenarioReview={
 525:[[21],'What distinguishes one customer of the same consultant from another?'],
 526:[[26,17],'Which account controls the caller and which owns the objects?'],
 527:[[48,126],'Which source identifies only the load balancer?'],
 528:[[53,48],'Trace both name resolution and the connection to the endpoint.'],
 529:[[32],'Which certificate identifier do the listeners already use?'],
 530:[[80],'Which objects existed before the replication rule?'],
 531:[[98,143],'What survives a crash between the database commit and sending the event?'],
 532:[[147,143],'Trace a single event while one worker fleet is offline.'],
 533:[[168],'Draw the timeline and mark the start of each recovery interval.'],
 534:[[171,11],'What could prevent the recovery site from reaching full capacity?'],
 535:[[94],'List the required file protocol, permissions and failure tolerance.'],
 536:[[87,84],'Compare the volume and host limits for both operations and bytes.'],
 537:[[62,143],'How many messages can one worker handle in the allowed delay?'],
 538:[[140,200],'Which sizes meet the deadline, and how many GB-seconds does each use?'],
 539:[[119],'Which check needs to happen at the same time as the write?'],
 540:[[101,107],'Separate the load from reporting queries and the load from connections.'],
 541:[[139,127],'Which options handle both the transport protocol and fixed addresses?'],
 542:[[138],'Which request value actually changes the response?'],
 543:[[154,155],'Which component retains events and which delivers the archive?'],
 544:[[163,162],'How can you reduce both bytes per query and queries per day?'],
 545:[[73,74],'Check the object size and how the records are read together.'],
 546:[[73,81],'Separate current versions, older versions and unfinished uploads.'],
 547:[[198,197],'Draw the steady spending floor and the short peak separately.'],
 548:[[196,84],'What must persist when the development machine stops?'],
 549:[[124,117],'How many paid reads does a cache hit avoid, and what is that worth?'],
 550:[[208,163],'Which data still needs an always-on transactional database?'],
 551:[[205,52],'Which bytes still incur charges after moving eligible traffic off NAT?'],
 552:[[181,142],'How do you control both incoming bursts and repeated requests?']
}
const revisionHome='#progress/revision'
const revisionLink=()=>`<a class="textlink row review-return" href="${revisionHome}">${icon('left')} Back to revision plan</a>`

// Older profiles have flags only in their most recent twenty attempts.
function revisionFlags(){
 if(state.reviewFlags)return state.reviewFlags
 const seen=new Set(),flags=[]
 for(const r of state.history){
  for(const id of r.ids){
   if(seen.has(id)||!bank[id])continue
   seen.add(id)
   if(r.flags?.includes(id)&&isCorrect(bank[id],state.results[id])&&isCorrect(bank[id],r.answers?.[id]))flags.push(id)
  }
 }
 return flags
}
function recordAnswers(ids,answers,flags=[]){
 const pending=new Set(revisionFlags())
 for(const id of ids){
  state.results[id]=answers[id]||[]
  if(flags.includes(id))pending.add(id)
  else pending.delete(id)
 }
 state.reviewFlags=[...pending]
}
function revisionQuestion(q,answer){
 const missing=q.applied?[]:q.right.filter(l=>!answer.includes(l.id))
 const [ids,cue]=q.applied?scenarioReview[q.q]:[(missing.length?missing:q.right).map(l=>l.id)]
 const label=q.applied?'Scenario · '+tasks[q.task]:['Choose the design','Identify the requirement','Match two designs'][q.mode]
 return {ids,cue,label,url:revisionHome+'/'+q.q}
}
function revisionPlan(){
 const topics=new Map(),skips=[],flags=new Set(revisionFlags())
 let checked=0,missed=0,uncertain=0
 function add(item,reason){
  const key=item.guide?.slug??item.ids[0]
  if(!topics.has(key))topics.set(key,{lesson:lessons[item.ids[0]],guide:item.guide,misses:0,items:[]})
  const topic=topics.get(key)
  topic.items.push({...item,reason})
  if(reason==='Missed'){topic.misses++;missed++}
  else uncertain++
 }
 for(const q of bank){
  const answer=state.results[q.q]
  if(!answer)continue
  if(answer.length!==q.right.length){
   const text=q.applied?q.stem:q.mode===2?q.right[0].need:q.prompt
   const cue=text.length>115?text.slice(0,112)+'…':text
   skips.push({...revisionQuestion(q,answer),cue,reason:answer.length?'Incomplete':'Skipped'})
   continue
  }
  checked++
  if(!isCorrect(q,answer))add(revisionQuestion(q,answer),'Missed')
  else if(flags.has(q.q))add(revisionQuestion(q,answer),'Flagged')
 }
 for(const q of levelQuestions){
  if(!levelRecord(q).latest)continue
  checked++
  if(levelNeedsReview(q))add({ids:q.ids,label:'Level '+(q.level+1)+' · '+levelNames[q.level],url:levelURL('c'+(q.chapter+1),q.level)+'/revision'},levelCorrect(q,levelRecord(q).latest)?'Guessed':'Missed')
 }
 for(const guide of comparisonGuides){
  if(comparisonState(guide)===undefined)continue
  checked++
  if(!comparisonState(guide))add({guide,ids:[guide.lesson.id],label:'Service comparison',url:comparisonRoute(guide)+'/revision'},'Missed')
 }
 const ranked=[...topics.values()]
 for(const t of ranked)t.items.sort((a,b)=>Number(b.reason==='Missed')-Number(a.reason==='Missed'))
 ranked.sort((a,b)=>b.misses-a.misses||b.items.length-a.items.length||a.lesson.id-b.lesson.id)
 return {ranked,skips,checked,missed,uncertain}
}
const revisionTitle=t=>safe(t.guide?.title||t.lesson.title)
function revisionPanel(){
 const {ranked,skips,checked}=revisionPlan()
 const topic=ranked[0]
 return `<section class="panel revision-feature"><div class="cap">Personalized revision</div>
 <h2>${topic?'Start with '+revisionTitle(topic):skips.length?'Finish unanswered questions':checked?'Your review list is clear':'Build your revision plan'}</h2>
 <p>${topic?revisionReason(topic):skips.length?'Skipped and partial answers are kept separate.':checked?'Try a different question to check that you can apply the idea.':'After you answer questions, this plan will link misses, guesses and flagged answers to the topics to revisit.'}</p>
 <a class="btn primary" href="${revisionHome}">Revision plan${ranked.length?' · '+ranked.length+' topic'+(ranked.length===1?'':'s'):''} ${icon('arrow')}</a></section>`
}
function revisionReason(t){
 const n=t.items.length-t.misses
 return [t.misses?t.misses+' missed question'+(t.misses===1?'':'s'):'',n?n+' correct but guessed or flagged':''].filter(Boolean).join(' · ')
}
function revisionItem(item){
 return `<a class="linkrow revision-item" href="${item.url}"><span><b>${safe(item.label)}</b><small>${safe(item.cue||item.reason)}</small></span>${item.cue?`<span class="pill">${item.reason}</span>`:''}${icon('right')}</a>`
}
function revisionTopic(t,i){
 const l=t.lesson,ids=[...new Set(t.items.flatMap(item=>item.ids))]
 const review=ids.map(id=>`<a class="textlink" href="#lesson/${id}/revision">${safe(lessons[id].title)} →</a>`).join(' · ')
 return `<details class="revision-topic" ${i===0?'open':''}><summary>${i+1}. ${revisionTitle(t)}<small>${revisionReason(t)} · Ch. ${l.c+1}</small></summary>
 ${t.guide?`<p>${safe(t.guide.question)}</p>`:selfTest(l)}
 <p class="small">${t.guide?'Related lesson':'Review'} · ${review}</p>
 <h3>Try again</h3>${t.items.map(revisionItem).join('')}</details>`
}
function revisionPage(){
 const {ranked,checked,missed,uncertain,skips}=revisionPlan()
 const c=lessons[state.last].c
 const id=location.hash.split('/')[2]
 if(id&&Array.isArray(bank[id]?.right)&&state.results[id])return revisionRetry(bank[id])
 return `<div class="explain revision"><a class="textlink row" href="#progress">${icon('left')} Progress</a>
 <h1>Your revision plan</h1>
 ${state.run?'<div class="box warn">A practice set is in progress. Timers keep running. <a class="textlink" href="#practice/run">Resume practice →</a></div>':''}
 ${ranked.length?`<p class="lead">Start with the first topic. Answer the prompt from memory, review the lesson if needed, then retry each question.</p>
 <div class="level-report"><div><small>Topics</small><strong>${ranked.length}</strong></div><div><small>Missed</small><strong>${missed}</strong></div><div><small>Guessed or flagged</small><strong>${uncertain}</strong></div><div><small>Unfinished</small><strong>${skips.length}</strong></div></div>
 ${ranked.map(revisionTopic).join('')}`:
 `<div class="box"><h2>${checked?'No misses or uncertain answers to revisit':skips.length?'No complete answers yet':'Start with a short check'}</h2>
 <p>${checked?'Try explaining a design without your notes, then apply it to a different problem.':'After a chapter, answer its three questions. Mark any guesses so you can revisit them even if you get them right.'}</p>
 <div class="row wraprow"><a class="btn primary" href="${levelStart('c'+(c+1))}">Chapter ${c+1} check</a><a class="btn" href="#path">Learning path</a></div></div>`}
 ${skips.length?`<details class="revision-skips" ${ranked.length?'':'open'}><summary>Unfinished · ${skips.length}</summary><p>Skipped and partial answers are separate from missed questions. They do not affect the topic order.</p>
 ${skips.map(revisionItem).join('')}</details>`:''}
 <details><summary>How the plan works</summary>
 <p>Each question counts once, using its latest checked answer. The plan includes lesson drills, scenario questions, progressive checks and service comparisons. Reading, self-checks and unfinished sets do not change the order.</p>
 <p>Topics with more misses come first. Ties favor more guessed or flagged correct answers, then earlier lessons. A correct answer without a guess or flag clears that question. Your original attempt scores stay intact.</p>
 <p>Only answers saved in this browser are included. A clear list does not establish exam readiness.</p></details>
 <a class="textlink" href="#practice">All practice →</a></div>`
}

// A single retry is independent of the set timer and the original score.
function revisionRetry(q){
 if(state.run?.ids.includes(q.q))return `${revisionLink()}<h1>Question in progress</h1><p>Submit the current practice set before retrying this question.</p><a class="btn primary" href="#practice/run">Resume practice</a>`
 return `<div class="explain levels revision" id="revision-retry">${revisionLink()}
 <h1>${q.applied?'Scenario':'Recall'} retry</h1>
 ${prompt(q)}
 <p class="small">${q.right.length===2?'Select two answers. Deselect one to change it.':'Choose one answer.'} Checking updates your latest answer. Your earlier set scores stay the same.</p>
 <div id="retry-options">${choices(q,[],false,'revise')}</div>
 <div class="wide wraprow" id="retry-actions"><label><input type="checkbox" id="retry-flag"> Keep for review</label>
 <button class="btn primary" data-act="recheck" disabled>Check answer</button></div>
 <div id="retry-result" role="status" tabindex="-1"></div></div>`
}
function revisionAction(button){
 const q=bank[location.hash.split('/')[2]]
 if(!$('#retry-actions')||!q||state.run?.ids.includes(q.q))return
 const buttons=[...document.querySelectorAll('#retry-options .option')]
 const selected=()=>buttons.filter(b=>b.getAttribute('aria-pressed')==='true')
 if(button.dataset.act.startsWith('revise:')){
  const active=selected().includes(button)
  if(q.right.length===1)buttons.forEach(b=>b.setAttribute('aria-pressed','false'))
  button.setAttribute('aria-pressed',String(!active))
  const full=selected().length===q.right.length
  for(const b of buttons){
   b.classList.toggle('sel',selected().includes(b))
   b.disabled=full&&q.right.length>1&&!selected().includes(b)
  }
  $('[data-act="recheck"]').disabled=!full
  return
 }
 const answer=selected().map(b=>Number(b.dataset.act.split(':')[1]))
 if(answer.length!==q.right.length)return
 const flagged=$('#retry-flag').checked
 recordAnswers([q.q],{[q.q]:answer},flagged?[q.q]:[])
 save()
 const clear=isCorrect(q,answer)&&!flagged
 $('#retry-options').innerHTML=choices(q,answer,true,'revise')
 $('#retry-actions').remove()
 const result=$('#retry-result')
 result.innerHTML=`<div class="tip"><b>${clear?'Correct · Removed from your plan':'Kept for review'}</b></div>
 ${feedback(q,answer)}<a class="btn primary" href="${revisionHome}">Updated revision plan ${icon('arrow')}</a>`
 result.focus()
 result.scrollIntoView({block:'start'})
}
