// Reading numbers match the book companion. Lesson and question IDs stay fixed.
const readingOrder=[[1,2],[12,20],[21],[7,8],[3,4],[5],[6],[10],[11],[14],[17],[15],[13,16,19],[9],[18,22]]
const workshopOrder=[[],[],[],[],[],['11','13'],['31','41'],[],['33'],['12','34'],['21','32'],['35'],['22'],[],['42','43','44']]
const workshopChapter=k=>workshopOrder.findIndex(group=>group.includes(k))
const campusChecks=`
When a zone loses power, what happens between clicking Enroll and seeing a confirmation?|Draw the browser, load balancer, app servers and database. After failed health checks, a healthy server in the other zone can accept a new request. It still needs enough capacity and a working database. Try the failure with an enrollment already saved. The student should see that record after reconnecting.
The portal must show a syllabus but must never delete it. Which permission would you give the portal?|The PDF is an object in an S3 bucket. Its key might be courses/math.pdf. Give the app role permission to read that object with GetObject. Check for other grants and test a delete request with the same role. A successful login alone tells you nothing about delete access.
A student sees someone else’s transcript even though the connection is encrypted. What went wrong?|Follow the record from storage to the browser. Encryption protects the data on the way there. The application still decides whose record to send. Check the signed-in student against the requested record on every request, including requests that change the student number.
The portal loads, but every enrollment times out. How would you check the network?|Trace two connections separately. The first reaches the app. For the second, check the database address, its port, the route, the app’s outbound rule and the database’s inbound rule. Check return traffic through subnet rules too. If the connection succeeds, look at the query and database load.
One server handles 40 requests per second. How many do you need across two zones to serve 90 per second after either zone fails?|Each zone must be able to handle all 90. Two servers in a zone handle 80, so use at least three per zone, six in total. Load test that estimate. It assumes the database can also handle 90 and that the surviving servers are ready.
A lecturer overwrites the syllabus. How could you restore yesterday’s PDF without losing today’s edits?|With versioning enabled before both uploads, inspect the versions under the same object key. Check yesterday’s contents and copy that version to the original key as a new current version. Earlier versions remain available while retained. Enabling versioning after an overwrite cannot reconstruct the lost bytes.
One lab needs a boot disk for a single machine. Another needs shared folders on several Linux machines. Which storage fits each?|Attach a block volume such as EBS to the first machine. For the shared directory, mount a common file system such as EFS on the lab machines. Test a save on one machine and reopen the file on another. Separate copies on local disks can diverge.
Two students request the last seat at the same moment. What must happen together?|Update the seat count only if a seat remains. If the update succeeds, insert the enrollment in the same transaction. Otherwise return a full-course response. Simulate a crash before the insert and make sure the failed transaction does not consume the seat.
Which data could the portal safely cache for five minutes?|A short delay in displaying an edited course description may be acceptable. A cached seat count can be a hint, but the enrollment decision needs a fresh conditional update against the authoritative record. Test with two clients that both saw one seat left.
Which parts of the portal can be shared between viewers?|Cache the public course catalog at the edge if everyone can see the same version. Send private timetable requests to an authenticated application without shared caching. Test with two students using the same URL. Each should see only their own timetable.
What if the same confirmation job reaches two workers?|Give the confirmation a stable identifier tied to the enrollment. Use a delivery system that accepts that identifier to suppress repeats and store the outcome. Test a crash immediately after sending. A simple check followed by a send can leave a gap where a retry sends again.
Registration failures need an alert in seconds. The dean needs a report tomorrow. Do both need live processing?|Process the incoming events as they arrive to detect a burst of failures. Also retain the original events by date for a scheduled daily query. Replay a day after fixing a reporting bug. Check that the replay does not trigger another live alert.
The portal fails at 10 am, reopens at 10:18 and restores data through 9:56. Did it meet a 20-minute time target and a 2-minute data-loss target?|The outage lasted 18 minutes, within the 20-minute recovery time objective. The restored records trail the failure by four minutes, exceeding the two-minute recovery point objective. A faster restart alone would leave the same missing records.
How would you move the enrollment database while students keep registering?|Copy the initial records and capture new changes while the original system continues accepting writes. Check that the copy catches up. At cutover, coordinate writes, compare the final records and switch the app. Plan how to handle new writes before attempting a rollback.
Two equally reliable designs cost 60 units plus 0.01 per request or 0.04 per request. Which fits registration week?|At 1,000 requests the totals are 70 and 40. At 3,000 they are 90 and 120. Both cost 80 at 2,000 requests. Use the same billing period and check transfer, storage and idle costs before choosing. These are illustrative prices.
`.trim().split('\n').map(line=>line.split('|'))

function readingRow(i){
 const [title,p,end,prompt]=readings[i],done=state.readings?.includes(i)
 return `<section class="line"><h3>${i+1}. ${title}</h3><p>${prompt}</p><div class="row wraprow">${localReader?btn('Pages '+p+'–'+end,'read:'+p,'book'):`<small>Optional reading · PDF pp. ${p}–${end}</small>`}${btn(done?'Completed':'Mark read','readmark:'+i,'check',done?'sel':'')}</div></section>`
}
function chapterReading(c){
 const ids=readingOrder[c]
 return `<details><summary>Chapter ${c+1} readings · PDF ${ids.map(n=>readings[n-1][1]+'–'+readings[n-1][2]).join(', ')}</summary><p class="small">Read alongside these lessons. Close the book and answer each prompt from memory. Check the <a href="#guide" class="textlink">study guide</a> for updates.</p>${ids.map(n=>readingRow(n-1)).join('')}</details>`
}
function nextTarget(l){return l.n===13?'#cases/'+l.c:'#lesson/'+(l.id+1)}
function nextChapter(c){
 const next=chapters[c+1]
 return `<a class="btn primary" href="${next?'#lesson/'+next.items[0].id:'#guide/compare'}">${next?'Chapter '+(c+2)+' · '+next.title:'Final service comparisons'} ${icon('arrow')}</a>`
}
function lessonNavigation(l){
 const done=state.done.includes(l.id),end=l.n===13
 return `<div class="line wide wraprow">${l.id?`<a class="btn" href="#lesson/${l.id-1}">${icon('left')} Previous</a>`:''}${btn(done?'Completed':'Mark complete','done','check',done?'sel':'')}
 ${done?'':btn(end?'Complete & open cases':'Complete & continue','advance','arrow','primary')}
 <a class="${done?'btn primary':'textlink small'}" href="${nextTarget(l)}">${end?'Chapter cases':'Next lesson'}${done?' →':' without marking'}</a></div>`
}
function practiceChapter(c){
 return state.run?'<a class="btn" href="#practice/run">Resume current practice</a>':btn('Chapter '+(c+1)+' recall · 14 questions','start:c'+c,'quiz')
}
// Chapter numbers in the UI are one greater than the course array indexes.
const chapterExercises={
 9:['portal','Build a resilient portal','Set traffic to 60 requests per second in Two zones. Stop one server, then lose zone A. Which failure leaves a working server with no way to read the timetable?'],
 10:['enrollment','Follow one enrollment','Trace Maya’s request from the course catalog to her receipt. Find the step where the seat becomes hers and identify which work can wait.']
}
function chapterExercise(c,compact=false){
 const exercise=chapterExercises[c]
 if(!exercise)return ''
 const [route,title,prompt]=exercise
 const link=`<a class="btn" href="#services/${route}">${title} ${icon('arrow')}</a>`
 if(compact)return link
 return `<section class="box chapter-exercise"><div class="cap">Optional exercise · After Chapter ${c+1}</div>
 <p>${prompt}</p>${link}</section>`
}
function chapterFinish(c){
 const [q,a]=campusChecks[c],tasks=workshopOrder[c]
 return `<div class="explain section"><div class="cap">Apply it to the college portal</div><h2>${q}</h2>
 <details><summary>Compare your explanation</summary><p>${a}</p></details>
 ${c===13?'<a class="linkrow" href="#services/migration">Rehearse the campus migration →</a>':''}
 ${chapterReading(c)}
 <div class="row wraprow">${practiceChapter(c)} ${levelChapterLink(c)} <a class="textlink" href="#lesson/${chapters[c].items[0].id}">Review chapter</a></div>
 ${tasks.length?`<h2 class="section">Workshops after chapter ${c+1}</h2><p>Write your design before opening each walkthrough.</p>${tasks.map(taskLink).join('')}`:''}
 ${chapterExercise(c)}
 ${architectureList(architectureLabs.filter(l=>l.chapter===c+1))}
 <div class="line wide wraprow"><a href="#path" class="textlink">Learning path</a>${nextChapter(c)}</div></div>`
}
function workshopNext(k){
 const c=workshopChapter(k),group=workshopOrder[c],next=group[group.indexOf(k)+1]
 return `<a class="btn" href="#cases/${c}">Chapter ${c+1} cases</a>${next?`<a class="btn primary" href="#workshop/${next}">Next · ${workshops[next].title} →</a>`:chapterExercise(c,true)+nextChapter(c)}`
}
function pathPage(){
 const first=lessons.find(l=>!state.done.includes(l.id))
 return `<div class="cap">Architect’s Notebook · SAA-C03</div><h1>Learning path</h1>
 <p class="lead">Start with the college registration portal. Try the question before each chapter. If you get stuck, open the explanation and follow the review link. Then study the lessons with the suggested readings, solve both cases and explain your design.</p>
 <div class="row wraprow"><a class="btn primary" href="#${state.introStep!=null?'start/'+state.introStep:'lesson/'+state.last}">${state.introStep!=null?'Resume basics · Step '+(state.introStep+1):'Resume · '+lessons[state.last].title} →</a>
 <a class="btn" href="#practice/levels">Progressive assessments</a>
 <a class="btn" href="${revisionHome}">Revision plan</a>
 <a class="btn" href="#services/architecture">5 architecture labs</a>
 <a class="btn" href="#services/portal">Build a resilient portal</a>
 <a class="btn" href="#services">Interactive examples</a>
 <a class="btn" href="#services/scenarios">Worked examples by chapter</a>
 <a class="btn" href="#guide/compare">43 service comparisons</a>
 <a class="btn" href="#guide/sources">Sources &amp; exam coverage</a>
 ${state.introStep===0?'':'<a class="btn" href="#start/0">Six beginner lessons</a>'}</div>
 <p class="small">${state.done.length} of 210 lessons marked complete · <span id="path-count">${state.readings?.length||0}</span> of 23 readings marked read. Cases and workshops are self-checked.</p>
 ${chapters.map((ch,c)=>{
 const count=ch.items.filter(l=>state.done.includes(l.id)).length,l=ch.items.find(l=>!state.done.includes(l.id))
 return `<details ${first?.c===c?'open':''}><summary>${pad(c+1)} · ${ch.title}<small>${count} / 14 lessons · 2 cases${workshopOrder[c].length?' · '+workshopOrder[c].length+' workshop'+(workshopOrder[c].length>1?'s':''):''}</small></summary>
 ${readinessCheck(c)}<div class="row wraprow"><a class="btn" href="#lesson/${(l||ch.items[0]).id}">${l?'Next unmarked · '+l.title:'Review lessons'}</a><a class="btn" href="#cases/${c}">Chapter cases →</a>${levelChapterLink(c)}</div>
 ${c===11?'<a class="textlink" href="#services/lab">Design the college lab · 3 decisions →</a><a class="textlink row" href="#services/report">Check the campus report · 3 clues →</a>':''}
 ${c===12?'<a class="textlink" href="#services/incident">Investigate a portal incident · 3 cases →</a>':''}
 ${c===13?'<a class="textlink" href="#services/migration">Move registration to AWS · 3 decisions →</a>':''}
 ${serviceLink(c)}${chapterComparisons(c)}${chapterReading(c)}${workshopOrder[c].map(taskLink).join('')}${chapterExercise(c)}${architectureList(architectureLabs.filter(l=>l.chapter===c+1))}</details>`
 }).join('')}
 <div class="line"><div class="cap">After chapter 15</div><h2>Can you explain an unfamiliar design?</h2>
 <p>Compare the services, explain your answers to the exam skills prompts, then try the 28 scenarios without notes. Revisit misses and guesses before starting hands-on labs and independent mocks.</p>
 <div class="row wraprow"><a class="btn" href="#guide/compare">Service comparisons</a><a class="btn" href="#guide/services">Seven mixed cases</a><a class="btn" href="#guide/objectives">Exam skills review</a><a class="btn" href="#practice/assessment">Scenario assessment</a></div></div>`
}

// Short explanations appear before the first exercise that needs each concept.
const foundations={
 1:['Distance and location','A student can receive a cached copy of a public timetable from a nearby computer called an edge location. The original runs elsewhere. If the college requires enrollment records to stay in one country, check where the database and its backups live. Then compare response times between the permitted locations.'],
 2:['Who looks after the computer?','An operating system such as Linux manages a computer’s programs, files and devices. Installing a security fix is called patching. When the college rents a virtual machine, it manages that operating system. With a managed database such as Amazon Relational Database Service (RDS), AWS handles the underlying host. The college still chooses who can read student records.','https://aws.amazon.com/compliance/shared-responsibility-model/'],
 3:['From a physical machine to a virtual one','A physical server can run several virtual machines. Software called a hypervisor separates their memory and allocates processing time. Each virtual machine has its own operating system. Its core, called the kernel, controls access to devices. An image supplies the starting software for a new machine.'],
 4:['Why demand changes the bill','During enrollment the college needs six servers. At night it needs two. Running six for 24 hours uses 144 server-hours. Running six for four hours and two for twenty hours uses 64. That saves 80 server-hours at equal hourly rates. The application must be able to share work, and it takes time to start another server.'],
 5:['Find the slowest step','If the app can handle 100 requests per second but the database can only handle 60, adding another copy of the app leaves the same 60-request limit. Measure how much work each step finishes before deciding which one to expand.'],
 6:['What does a server need to remember?','A session connects a student’s requests across pages. If the selected courses live only on server A, server B cannot see them. Put the selection in a shared database such as DynamoDB. The browser sends a session identifier so either server can look it up. A stateless server can handle the next request without relying on its own memory of the last one.'],
 7:['Turn a percentage into minutes','A month of 30 days has 43,200 minutes. At 99.9% availability, 0.1% can be unavailable. Divide 0.1 by 100 before multiplying. A service level agreement (SLA) describes a provider’s commitment. The college needs a target for the entire enrollment experience.'],
 9:['Follow one click','The student sees a form in the presentation layer. The application layer checks the student’s eligibility. The data layer stores the accepted enrollment. A subnet is part of a network. Put the database on a private network and allow the application to reach it through the database’s designated connection port.'],
 10:['Two meanings of account','A student login belongs to the portal. An AWS account owns cloud resources and has its own permissions and usage limits. A college can keep testing in one AWS account and real registrations in another. AWS Organizations can group accounts for central management.'],
 11:['Count processors before servers','A quota is a limit on how much of a resource you may use. A virtual CPU (vCPU) is a unit of processing capacity. A limit of 40 vCPUs allows at most ten four-vCPU machines in that quota pool if nothing else uses it.'],
 12:['Describe the setup once','A template records which resources should exist. A stack is one deployment of that template. The college can create separate practice and live stacks from the same instructions. Recreating a database server does not automatically recover the student records inside it.'],
 14:['How the college stores a syllabus','Amazon Simple Storage Service (S3) holds files as objects. Imagine a bucket called college-materials containing an object with the key maths/week1.pdf. The key is the object’s full name inside the bucket. Reading it, listing names and deleting it are three separate actions. The portal needs only the actions its job requires.','https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html'],
 15:['A second proof of identity','Multi-factor authentication (MFA) combines different types of evidence, such as a password and a code from a device. The root user is the account’s original identity. Give people separate identities for everyday work so the team can see who made a change.'],
 16:['Read a permission one piece at a time','An Amazon Resource Name (ARN) identifies an AWS resource. In arn:aws:s3:::college-materials/maths/* the bucket is college-materials. The final part matches object names starting with maths/. Pair that resource with an action such as s3:GetObject to grant a read. Uploading uses s3:PutObject.','https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html'],
 18:['How programs identify themselves','A software development kit (SDK) helps your app send requests to AWS. Credentials are the proof the app presents. With an instance role, the SDK can obtain temporary credentials through a service on the instance. IMDSv2 is the session-based version of that service.'],
 28:['Read an encrypted file','An S3 bucket holds objects such as transcript.pdf. Encryption at rest protects the saved bytes. In server-side encryption (SSE), the service encrypts the file as it stores it and decrypts it for authorized reads. SSE-S3 means S3 manages the encryption keys. Consider who needs to control use of those keys.','https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html'],
 42:['From one address to a network','A Virtual Private Cloud (VPC) is a network you define. An IPv4 address has 32 binary digits. A prefix such as /24 reserves the first 24 digits to identify the network, leaving eight variable digits. Each can be zero or one, giving 256 combinations before reservations. A smaller prefix number leaves more addresses.']
}
function foundationNote(l){
 const note=foundations[l.id]
 if(!note)return ''
 const [title,body,url]=note
 return `<div class="box explain"><b>${title}</b><p>${body}</p>${url?`<a class="textlink small" href="${url}" target="_blank" rel="noreferrer">AWS reference ↗</a>`:''}</div>`
}

// Each review points to one starter or to material from an earlier chapter.
const readiness=[
 ['start/5','A server can handle 60 requests each second. Can one remaining server handle 90?','It falls short by 30 requests each second. A spare location is useful only if it can handle the work and reach the records.'],
 ['start/4','The student signed in. Can they change another student’s grade?','Signing in confirms identity. A separate permission check must allow that particular action on that particular grade.'],
 ['lesson/16','Does permission to read one syllabus also allow the portal to delete it?','The action and the resource both matter. Reading and deleting are different actions. The same idea applies when opening an encrypted file also requires permission to use a key.'],
 ['start/1','A browser finds the correct IP address. Does that prove the portal will open?','DNS found the address. The browser still needs a network path to the service, a permitted connection to its port and a working response path.'],
 ['lesson/5','The app handles 100 requests per second and the database handles 60. What happens if you double app capacity?','If each request needs one database operation, the database still limits the system to 60 requests per second. Find the slowest step first.'],
 ['lesson/8','You cannot download an intact file for ten minutes. What failed?','Availability suffered. Durability concerns whether the data survives. These are separate requirements when you choose storage.'],
 ['lesson/70','A syllabus has an object key. Can a laptop treat that key as an entire disk?','An object key names a stored item. A disk exposes numbered blocks of data. A shared file system gives multiple computers file and folder operations.'],
 ['start/3','The seat count falls by one but saving the enrollment fails. What should happen?','Both changes should roll back together. A transaction lets the database treat both changes as one operation.'],
 ['lesson/101','Why might a second copy of a timetable briefly show an old seat count?','An update can reach the writer before a read replica. A cache is another copy that can get out of date. Decide which reads must see the latest change.'],
 ['lesson/6','If two requests reach different servers, where should the registration draft live?','A shared store lets either server retrieve the draft. A load balancer can then direct each request to any suitable healthy server.'],
 ['lesson/119','A student retries after a timeout. How can the portal avoid saving the same enrollment twice?','Reuse the same enrollment ID. Write the record only if that ID is absent. Enforcing the condition during the write protects against simultaneous retries.'],
 ['lesson/147','Both an email worker and a reporting team need each confirmation. Can they compete for messages on one queue?','Competing workers divide the work. Give each team a subscription with its own queue so each can process its own copy.'],
 ['lesson/89','Can a copy from midnight recover a document created at noon today?','That copy predates the document. Check how much later work you can recover and how long restoration takes.'],
 ['lesson/44','The portal can send a packet to campus. What else must work to receive a reply?','Campus needs a route back to the portal. Address ranges must be unambiguous and network controls must allow the exchange.'],
 ['lesson/4','A server runs for six hours at two units per hour. What if two servers run for three hours each?','Both use six server-hours and cost 12 units at the same rate. Compare total usage over the same period and include storage and traffic.']
]
function readinessCheck(c){
 const [target,question,answer]=readiness[c], [kind,id]=target.split('/')
 const review=kind==='start'?basics[id]:lessons[id]
 return `<div class="readiness"><b>Before chapter ${c+1}</b><p>${question}</p><details><summary>Check your reasoning</summary><p>${answer}</p><a class="textlink" href="#${target}/return/${c}">Review · ${review.title} →</a></details></div>`
}
function reviewReturn(){
 const parts=location.hash.split('/')
 if(parts[2]==='revision'&&parts[0]==='#lesson')return revisionLink()
 if(parts[2]==='objective'&&parts[0]==='#lesson'){
  const row=objectiveGroup(parts[3])[Number(parts[4])-1]
  if(row?.ids.includes(Number(parts[1])))return `<a class="textlink row review-return" href="${objectiveHome}/${row.task}/${Number(parts[4])}">${icon('left')} Back to task ${fmt(row.task)} · Prompt ${Number(parts[4])}</a>`
 }
 if(parts[2]==='check'){
  const group=levelGroup(parts[3]),at=Number(parts[4])-1
  if(group?.items[at]?.ids.includes(Number(parts[1]))){
   return `<a class="textlink row review-return" href="${levelURL(group.code,at)}${parts[5]==='revision'?'/revision':''}">${icon('left')} Back to question ${at+1}</a>`
  }
 }
 const c=Number(parts[3])
 if(parts[2]==='back'&&Number.isInteger(c)&&lessons[c]){
  return `<a class="textlink row review-return" href="#lesson/${c}">${icon('left')} Back to lesson · ${lessons[c].title}</a>`
 }
 if(parts[2]!=='return'||!Number.isInteger(c)||!chapters[c])return ''
 return `<a class="textlink row small" href="#lesson/${chapters[c].items[0].id}">${icon('left')} Back to chapter ${c+1} · ${chapters[c].title}</a>`
}
