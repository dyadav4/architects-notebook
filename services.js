// Local teaching models. No AWS calls, live prices or changes to quiz history.
const serviceLessons={
 ec2:{
  name:'Amazon EC2',label:'Run the portal',chapter:4,lesson:56,
  title:'How many servers can you afford to lose?',
  need:'The registration app needs a specific Linux driver. At peak, students make 90 requests per second. The college wants registration to stay open if either location loses power.',
  intro:'Amazon Elastic Compute Cloud (EC2) lets you rent virtual computers called instances. You choose the operating system, install the driver and run the app. With this control comes the job of updating the software and replacing unhealthy machines.',
  steps:[
   ['Build a repeatable server','Start with a tested Amazon Machine Image (AMI). It provides the software needed to boot. Choose an instance type for processor and memory capacity. A launch template records those choices along with network and access settings.'],
   ['Share the work','Run copies of the app in two Availability Zones, separate locations within a Region. A load balancer distributes requests to healthy copies. Save confirmed enrollments in a shared database so a replacement server can find them.'],
   ['Recover capacity','An Auto Scaling group maintains a desired number of instances. Enable load balancer health checks for the group if a failed app should trigger replacement. A new server needs time to start and pass its checks. Spare capacity matters during that gap.']
  ],
  experiment:'Take zone A offline',
  setup:'Each server can finish 40 requests per second. Pick a fleet size. Predict whether zone B can keep up on its own. Assume the load balancer has detected the outage and the database is healthy.',
  modes:[
   ['1 per zone','One server remains. Even before the outage, two servers could finish only 80 requests each second.'],
   ['2 per zone','Four servers easily handle normal traffic. After the outage, two survive. Ten requests per second must wait or fail until more capacity becomes available.'],
   ['3 per zone','Three surviving servers handle 120 requests per second. That leaves room for 30 extra requests per second. Test that the database can keep up too.']
  ],
  compare:'Choose EC2 when you need to manage the host operating system. If a small job just resizes a photo after upload, a function service such as AWS Lambda can run that job without a fleet to patch. The need for a custom host driver changes the decision.',
  secure:'Give the app temporary AWS credentials through an instance role. Allow web traffic to the app only from the load balancer’s security group, a set of network access rules. Keep passwords out of the image.',
  cost:'Moving from two to three servers per zone adds two running instances. Over 24 hours that adds 48 instance-hours. Include disks, load balancing and data transfer when comparing bills.',
  test:'The college now needs 130 requests per second after one zone fails. With the same server capacity, what is the minimum equal placement?',
  choices:[['Two per zone','All four together could serve 160, but only two survive the outage.'],['Four per zone','Four survivors handle 160 requests per second. Round 130 ÷ 40 up to four, then place that many in each zone.'],['Three per zone','Three surviving servers finish 120 requests per second. Ten requests per second would still have to wait.']],right:1,
  links:[['Machine images','AWSEC2/latest/UserGuide/AMIs.html'],['Health checks','autoscaling/ec2/userguide/health-checks-overview.html'],['Instance roles','AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html'],['Pricing','https://aws.amazon.com/ec2/pricing/on-demand/']]
 },
 s3:{
  name:'Amazon S3',label:'Store a syllabus',chapter:5,lesson:70,
  title:'Can you undo a bad upload?',
  need:'A lecturer replaces the correct syllabus with a draft. Hundreds of students already have the link. The college needs the correct file back at the same address.',
  intro:'Amazon Simple Storage Service (S3) stores items called objects. A bucket holds the objects. The key is the full name of an object inside its bucket. Here the key is maths/syllabus.pdf. The slash helps group names. The app can fetch this PDF by name without attaching a disk to a server.',
  steps:[
   ['Save the original','The lecturer uploads the PDF. A PUT request writes the file under its key. With versioning enabled before the upload, S3 assigns a version ID. We’ll call the original v1.'],
   ['Publish a revision','Another PUT to the same key creates v2. A normal GET request reads the current version. Someone with permission to read older versions can still request v1 by its ID.'],
   ['Recover the original','Check v1, then copy it back to the same key. This creates v3 with the contents of v1. The draft remains in the history. A cached copy elsewhere may still need refreshing.']
  ],
  experiment:'Follow one object key',
  setup:'Choose a point in the file’s history. Predict what a student receives from a direct S3 read without a version ID. Assume authorized access, versioning enabled and no permanent deletions.',
  modes:[
   ['Original','One saved version. A normal read returns the approved syllabus.'],
   ['Overwrite','The same link now retrieves the draft. The original is still present as v1.'],
   ['Delete','A delete without a version ID inserts a delete marker. An ordinary read now behaves as if the file is missing. Removing that marker alone would expose the draft.'],
   ['Restore v1','Copying v1 to the same key makes a new current version with the approved content. The history still contains the draft and the delete marker.']
  ],
  compare:'Use S3 for whole files fetched by name. If several Linux machines must edit files through a shared directory, consider Amazon EFS. If one virtual server needs a disk for its operating system, consider Amazon EBS. The interface the software expects is the deciding factor.',
  secure:'Keep public access blocked. Check the student’s permission in the portal before generating a short-lived presigned URL for a download. Treat that URL as a secret. Anyone who gets it may be able to use it while it is valid.',
  cost:'Each retained version stores the whole object. Three versions of a 10 MB PDF use 30 MB of object data even if two contain identical text. Account for requests and transfer too. Expire older versions only after the recovery window has passed.',
  test:'Someone deletes the draft by permanently specifying its exact version ID. Can removing the current delete marker bring that draft back?',
  choices:[['Yes, a marker contains the deleted file.','A marker records a deletion. It contains no copy of the file.'],['Yes, the key remembers every past upload.','A key is a name. A permanently removed version is gone from that bucket.'],['No, recovery requires a surviving copy.','Removing a marker can expose a version that still exists. It cannot recreate the bytes of a permanently deleted version.']],right:2,
  links:[['Versioning','AmazonS3/latest/userguide/versioning-workflows.html'],['Restore a version','AmazonS3/latest/userguide/RestoringPreviousVersions.html'],['Presigned URLs','AmazonS3/latest/userguide/using-presigned-url.html'],['Block public access','AmazonS3/latest/userguide/access-control-block-public-access.html'],['Pricing','https://aws.amazon.com/s3/pricing/']]
 },
 rds:{
  name:'Amazon RDS',label:'Save enrollments',chapter:7,lesson:99,
  title:'Will a second database solve the problem?',
  need:'Registration must recover automatically if the main database fails. Meanwhile, a daily report slows down enrollment. The report can be a few seconds behind. Which kind of copy helps with each problem?',
  intro:'Amazon Relational Database Service (RDS) runs database software such as PostgreSQL for you. Tables can connect students, courses and enrollments. AWS handles the underlying host and provides backup and maintenance features. Your team designs the tables, decides who can access them and checks slow queries.',
  steps:[
   ['Protect the last seat','The app sends the enrollment to the writer, the database accepting changes. In one transaction, subtract a seat only if one remains and insert the enrollment only if that update succeeded. If either step fails, undo the changes.'],
   ['Read the confirmation','After the transaction commits, the student expects the latest result. Read from the writer. A separate read replica can be a little behind because it receives changes asynchronously, after the writer accepts them.'],
   ['Plan for an interruption','With a Multi-AZ DB instance, the writer synchronously copies changes to a standby in another zone. During failover, RDS points the database endpoint name to the promoted standby. Connections can drop. Reconnect and check the existing enrollment before retrying an uncertain request.']
  ],
  experiment:'Choose a second copy',
  setup:'Compare three PostgreSQL setups. In each example, the main writer fails. Check which copy can serve reports before the failure and which can automatically take over.',
  modes:[
   ['Single standby','An RDS Multi-AZ DB instance has one standby reserved for failover. It can take over automatically. The report still runs on the writer.'],
   ['Read replica','An ordinary asynchronous read replica can serve the report. In this setup the primary has no standby. Promoting its read replica requires a separate action and recent updates may be missing.'],
   ['Multi-AZ cluster','A supported RDS Multi-AZ DB cluster has one writer and two readable instances across three zones. A reader can be promoted automatically. Send lag-tolerant reports to the reader endpoint.']
  ],
  compare:'The words “Multi-AZ” alone leave a key question open. A DB instance with one standby and a DB cluster with two readers serve different needs. For both requirements, compare a supported Multi-AZ cluster with a Multi-AZ instance plus a separate read replica. Check engine support, performance and cost.',
  secure:'Keep the database private. Allow its network port from the application’s security group and give the reporting account read-only database privileges. Network access and database permissions are separate checks.',
  cost:'Budget for the database instances, storage, backup retention, data transfer and any applicable input/output charges. A read replica adds capacity and cost. Check whether a query or index improvement fixes the reporting slowdown before adding a copy.',
  test:'A student enrolls successfully and immediately refreshes. A report replica still shows yesterday’s count. Where should the portal check that student’s enrollment?',
  choices:[['The writer after commit','The writer has the committed enrollment. A lagging replica can show earlier data even after a successful write.'],['The reporting replica','A replica can return an older view. That delay is acceptable for the report, but confusing for a confirmation page.'],['The single Multi-AZ standby','A single standby in a Multi-AZ DB instance deployment does not accept application reads.']],right:0,
  links:[['Multi-AZ options','AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html'],['Read replicas','AmazonRDS/latest/UserGuide/USER_ReadRepl.html'],['Failover','AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html'],['Private connections','AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html'],['Pricing','https://aws.amazon.com/rds/pricing/']]
 }
}
Object.assign(serviceLessons,moreExamples,enrollmentExamples,operationsExamples,platformExamples,analyticsExamples,migrationExamples)
const serviceKeys=Object.keys(serviceLessons).sort((a,b)=>serviceLessons[a].lesson-serviceLessons[b].lesson)
const serviceGroups=[
 ['Access and routing',['iam','vpc','alb']],
 ['Application and database',['ec2','scaling','rds']],
 ['Storage choices',['s3','ebs','efs']],
 ['Find and deliver the catalog',['route53','cloudfront']],
 ['Submit and save an enrollment',['apigateway','lambda','dynamodb']],
 ['Send confirmations',['sns','sqs']],
 ['Protect files and credentials',['kms','secrets']],
 ['Database and cache performance',['aurora','elasticache']],
 ['Detect, investigate and recover',['cloudwatch','cloudtrail','backup']],
 ['Choose container infrastructure',['ecs','eks','fargate']],
 ['Route events and manage approvals',['eventbridge','stepfunctions']],
 ['Read and archive streams',['kinesis','firehose']],
 ['Collect and process data',['msk','glue','emr']],
 ['Govern and query the data lake',['lakeformation','athena']],
 ['Dashboards and search',['redshift','opensearch']],
 ['Connect private networks',['peering','transit','privatelink']],
 ['Connect the campus to AWS',['vpn','directconnect']],
 ['Move files and records',['datasync','dms']]
]
function serviceIndex(){
 return `<div class="explain"><a class="textlink row small" href="#path">${icon('left')} Learning path</a>
 <h1>Interactive examples</h1><p class="lead">Follow a student through the college portal. Choose an example, predict what will happen, then change one condition and explain the result.</p>
 <div class="row wraprow"><a class="btn primary" href="#services/portal">Build a resilient portal ${icon('arrow')}</a><a class="btn" href="#services/enrollment">Follow one enrollment · 7 steps ${icon('arrow')}</a><a class="btn" href="#services/lab">Design the college lab ${icon('arrow')}</a><a class="btn" href="#services/report">Check the campus report ${icon('arrow')}</a><a class="btn" href="#services/incident">Investigate a portal incident · 3 cases ${icon('arrow')}</a><a class="btn" href="#services/migration">Move registration to AWS ${icon('arrow')}</a></div>
 <a class="linkrow" href="#services/architecture">${icon('layers')} Architecture labs · 5 business scenarios ${icon('arrow')}</a>
 <a class="linkrow" href="#guide/compare">${icon('layers')} Service comparisons · 43 checks ${icon('arrow')}</a>
 <a class="linkrow" href="#services/scenarios">${icon('layers')} Worked examples by chapter · ${Object.keys(workedScenarios).length} lessons ${icon('arrow')}</a>
 ${serviceGroups.map(([title,keys])=>`<section class="section"><h2>${title}</h2>${keys.map(serviceCard).join('')}</section>`).join('')}
 <p class="small">These examples run locally. No AWS account is needed. Your answers are ungraded and separate from your practice results.</p></div>`
}
function serviceLink(c,id){
 const keys=serviceKeys.filter(k=>serviceLessons[k].chapter===c)
 const related=keys.filter(k=>serviceLessons[k].lesson===id)
 const links=related.map(serviceCard).join('')
 const others=keys.filter(k=>!related.includes(k))
 if(id===undefined)return keys.map(serviceCard).join('')
 if(id!==chapters[c].items[0].id||!others.length)return links
 if(keys.length<=2)return links+others.map(serviceCard).join('')
 return links+`<details><summary>${others.length} more examples in this chapter</summary>${others.map(serviceCard).join('')}</details>`
}
function serviceCard(key,{stage}={}){
 const s=serviceLessons[key]
 return `<a class="linkrow service-card" href="#services/${key}${Number.isInteger(stage)?'/'+stage:''}">${icon('layers')}<span><small>${s.name} · Chapter ${s.chapter+1}</small>${s.title}</span><span class="push">${icon('arrow')}</span></a>`
}
function serviceMetrics(key,i){
 if(serviceLessons[key].metrics)return serviceLessons[key].metrics(i)
 if(key==='ec2'){
  const n=i+1,capacity=n*40
  return [['Zone A',n+' offline','loss'],['Zone B',n+' running','good'],['Capacity',capacity+' / sec'],[capacity<90?'Shortfall':'Spare',Math.abs(90-capacity)+' / sec',capacity<90?'loss':'good']]
 }
 if(key==='s3'){
  const rows=[['v1','Approved'],['v2','Draft'],['Delete marker','No file'],['v3','Copy of v1']]
  return [...rows.slice(0,i),[...rows[i],i===2?'loss':'good'],['Student sees',['Approved','Draft','Missing','Approved'][i],i===1||i===2?'loss':'good']]
 }
 return [['Zone A','Writer fails','loss'],['Other zones',['1 standby','1 replica','2 readers'][i]],['Reports before failure',['On writer','On replica','On readers'][i]],['Takeover',i===1?'Manual':'Automatic',i===1?'loss':'good']]
}
function serviceOutput(key,i){
 const metrics=serviceMetrics(key,i),flow=serviceLessons[key].flow
 return `${flow?migrationFlow(flow(i)):""}<div class="service-model" data-count="${metrics.length}">${metrics.map(([label,value,tone])=>`<div class="${tone||''}"><small>${label}</small><strong>${value}</strong></div>`).join('')}</div><p>${serviceLessons[key].modes[i][1]}</p>`
}
function serviceResponse(s,i){
 return `<div class="box ${i===s.right?'':'warn'}"><b>${i===s.right?'Correct':'Try another option'}</b><p>${s.choices[i][1]}</p></div>`
}
function servicePage(key){
 const s=serviceLessons[key]
 const start=chapters[s.chapter].items[0].id
 const resume=state.last===start?start:s.lesson
 const casesForService=portalIncidents.map((scenario,i)=>scenario.evidence.some(([k])=>k===key)
  ?`<a class="linkrow" href="#services/incident/${i}">Investigate · ${scenario.title} ${icon('arrow')}</a>`:'').join('')
 const step=enrollmentWalk.findIndex(row=>row[0]===key)+1
 const siblings=serviceGroups.find(([,keys])=>keys.includes(key))[1]
 const buttons=(items,action)=>items.map(([name],i)=>`<button class="${action==='compare-service'?'btn':'option'}" data-act="${action}:${i}" aria-pressed="${action==='compare-service'&&i===0}">${name}</button>`).join('')
 return `<div class="explain">
 <div class="wide wraprow"><a class="textlink row small" href="#lesson/${start}">${icon('left')} Chapter ${s.chapter+1} · ${chapters[s.chapter].title}</a><a class="textlink small" href="#services">All ${serviceKeys.length} examples</a></div>
 <div class="service-switch ${siblings.length===2?'pair':''}">${siblings.map(k=>`<a href="#services/${k}${platformExamples[key]?'/'+labPlanSelections().join(''):migrationExamples[key]?'/'+migrationStage():''}" ${k===key?'aria-current="page"':''}>${serviceLessons[k].name}<small>${serviceLessons[k].label}</small></a>`).join('')}</div>
 <div class="cap accent">College registration portal · ${s.name}</div>
 <h1>${s.title}</h1><p class="lead">${s.need}</p><p>${s.intro}</p>
 <h2 class="section">How it works</h2>
 ${s.steps.map(([t,d],i)=>`<h3 class="row"><span class="pill">${i+1}</span>${t}</h3><p>${d}</p>`).join('')}
 <section class="panel section"><div class="cap accent">Interactive example</div><h2>${s.experiment}</h2><p>${s.setup}</p>
 <div class="row wraprow service-actions" role="group" aria-label="${s.experiment}">${buttons(s.modes,'compare-service')}</div>
 <div id="service-output" role="status" aria-atomic="true">${serviceOutput(key,0)}</div></section>
 <h2 class="section">Which design fits?</h2><p>${s.compare}</p>
 <h3>Control access</h3><p>${s.secure}</p><h3>Estimate cost</h3><p>${s.cost}</p>
 ${s.trap?`<div class="tip"><strong>Exam trap</strong><p>${s.trap}</p></div>`:''}
 <div class="section cap">Check your understanding · Ungraded</div><h3>${s.test}</h3>
 <div class="service-actions">${buttons(s.choices,'answer-service')}</div><div id="service-feedback" role="status"></div>
 ${s.recap?`<h3>Remember</h3><p>${s.recap}</p><a class="linkrow" href="#services/migration/${migrationStage()}">Move registration to AWS · Stage ${migrationStage()+1} ${icon('arrow')}</a>`:''}
 <details><summary>AWS documentation and pricing</summary>${s.links.map(([t,url])=>`<a class="linkrow" target="_blank" rel="noreferrer" href="${url.startsWith('https://')?url:'https://docs.aws.amazon.com/'+url}">${t}${icon('external')}</a>`).join('')}</details>
 ${platformExamples[key]?`<a class="linkrow" href="${labPlanLink(labPlanSelections())}">Design the college lab ${icon('arrow')}</a>`:''}
 ${analyticsExamples[key]?`<a class="linkrow" href="#services/report">Check the campus report ${icon('arrow')}</a>`:''}
 ${casesForService}
 ${step?`<a class="textlink row" href="#services/enrollment/${step}">Follow one enrollment · Step ${step} of ${enrollmentWalk.length} →</a>`:''}
 <div class="wide wraprow line"><a class="btn" href="#path">Learning path</a><a class="btn primary" href="#lesson/${resume}">Continue · ${lessons[resume].title} ${icon('arrow')}</a></div></div>`
}
function serviceAction(button,action,i){
 const s=action==='answer-report'?reportCase:serviceLessons[param]
 for(const el of button.parentElement.children)el.setAttribute('aria-pressed',String(el===button))
 if(action==='compare-service')$('#service-output').innerHTML=serviceOutput(param,i)
 else $('#service-feedback').innerHTML=serviceResponse(s,i)
}
