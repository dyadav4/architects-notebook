// A second portal design uses Aurora for enrollment records and a separate catalog cache.
const operationsExamples={
 aurora:{
  name:'Amazon Aurora',label:'Route SQL queries',chapter:7,lesson:104,
  title:'Why is one database reader doing all the work?',
  need:'The registrar adds a second database reader before exam results go live. One reader is still busy while the other sits idle. The reporting program sends every query over one long-lived connection.',
  intro:'Aurora is a relational database compatible with MySQL or PostgreSQL. In this example the college uses tables for students, courses and enrollments. A cluster has a writer that accepts changes and can have additional instances called readers. They share a distributed storage volume.',
  steps:[
   ['Pick the right address','An endpoint is the name an app uses to connect. Send enrollment changes to the cluster endpoint, which follows the current writer. Send reports that can tolerate a small delay to the reader endpoint.'],
   ['Count connections','A connection is an ongoing conversation with one database instance. A query is one question asked during that conversation. The reader endpoint distributes new connections among available readers. Ten queries on one open connection still reach one instance.'],
   ['Plan for a failure','If the writer fails, Aurora can promote an eligible reader. Existing connections may break. Reconnect through the cluster endpoint, check whether the enrollment was saved, then retry only if necessary.']
  ],
  experiment:'Send 12 report queries',
  setup:'Compare 12 queries with equal work. The two-reader case with multiple connections shows one possible distribution. Aurora does not promise equal work per reader. Assume normal operation with no failover in progress.',
  modes:[
   ['Writer endpoint','All reports compete with enrollment writes on the writer, even though readers are available.'],
   ['One connection','The connection landed on reader A. Reusing it keeps all 12 queries there. Adding a reader alone cannot move those queries.'],
   ['Four connections','Suppose two connections reach each reader and each connection handles three queries. Both readers now share the work. A small connection pool can reuse connections without pinning all traffic to one instance.'],
   ['No readers','With no Aurora Replicas, the reader endpoint connects to the writer. Verify actual reader capacity before assuming the reporting workload is isolated.']
  ],
  metrics:i=>[['Writer',[12,0,0,12][i]],['Reader A',[0,12,6,'Absent'][i]],['Reader B',[0,0,6,'Absent'][i]],['Queries',12]],
  compare:'Use a writer connection for a confirmation that must reflect a just-committed enrollment. Use readers for repeatable reporting queries that can tolerate lag. Consider a cache for many identical catalog queries where brief staleness is acceptable.',
  secure:'Give the reporting account read-only database privileges. A reader endpoint can reach the writer when the cluster has no readers, so enforce access in the database as well.',
  cost:'Compare database compute, storage, backup and applicable input/output charges. Before paying for another reader, check the number of active connections, slow queries and work per instance.',
  test:'A report runs 100 queries in one existing session. A new reader starts. What should the team expect?',
  choices:[['Half the queries move immediately','The endpoint makes a choice at connection time. It cannot redistribute statements inside an open session.'],['The session stays on its current instance','New connections can reach the new reader. Review the connection pool before deciding that more capacity is needed.'],['The new reader becomes the writer','Adding a reader does not itself trigger a writer failover.']],right:1,
  links:[['Endpoint types','AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html'],['Cluster storage','AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.StorageReliability.html'],['Reader endpoint','AmazonRDS/latest/AuroraUserGuide/Aurora.Endpoints.Reader.html'],['Writer endpoint','AmazonRDS/latest/AuroraUserGuide/Aurora.Endpoints.Cluster.html'],['Pricing','https://aws.amazon.com/rds/aurora/pricing/']]
 },
 elasticache:{
  name:'Amazon ElastiCache',label:'Refresh the catalog',chapter:8,lesson:124,
  title:'Why does the portal still show the old classroom?',
  need:'Students keep checking where Lab 4 meets. The database now says Room B, but the portal still shows Room A. Reloading the browser makes no difference.',
  intro:'ElastiCache provides managed in-memory storage. The portal uses it as a cache, a temporary store for frequently requested data. The authoritative record lives in the database. A browser refresh can still reach an app that uses a saved value.',
  steps:[
   ['Look up a key','The app asks the cache for course:4:room. On a hit it receives the saved room. On a miss it reads the database, returns the answer and saves a copy with an expiration time. This pattern is called cache-aside.'],
   ['Change the source','A lecturer moves the class from Room A to Room B. The database update does not automatically update a separate application cache. Decide how long students can safely see the old room.'],
   ['Refresh the saved copy','After saving the change, remove the stale key so the next request reloads it. Keep a time to live (TTL) as a fallback. In a busy app, coordinate concurrent refreshes so that an older request cannot refill the cache with stale data.']
  ],
  experiment:'Move the class at minute 2',
  setup:'At minute 0 the first request loads Room A with a five-minute TTL. The database changes at minute 2. Choose a later lookup. Count database reads since minute 0, including the first one. Assume no other requests.',
  modes:[
   ['Minute 1','Before the change, the cached room is correct. The app avoids another database query.'],
   ['Minute 3','The old entry has two minutes left. Students see the wrong room even though the database has already changed.'],
   ['Invalidate at 2','The app removes the key after the change. At minute 3 the lookup misses, reads Room B and saves the new copy.'],
   ['Minute 6','Even without explicit removal, the original entry has expired. The next lookup retrieves Room B from the database.']
  ],
  metrics:i=>[['Database',i?'Room B':'Room A'],['Lookup',i<2?'Hit':'Miss'],['Student sees',i<2?'Room A':'Room B',i===1?'loss':'good'],['DB reads',i<2?1:2]],
  compare:'CloudFront can reuse a public web response near a student. ElastiCache can reuse a database result inside the application. Confirm the last available seat with an authoritative database write even if the catalog shows a cached count.',
  secure:'Restrict network access to the application, use encrypted connections and avoid sharing private results under a common cache key. A user-specific key still requires an authorization check.',
  cost:'Compare memory, capacity and request costs for the chosen deployment with the database work avoided. If requests rarely repeat, a large cache may add cost with few hits.',
  test:'The cache is completely empty after maintenance. What should happen when a student opens the catalog?',
  choices:[['Read the database and repopulate the key','A miss is expected. Control simultaneous misses so recovery does not overload the database.'],['Restore the enrollment database from backup','The authoritative data still exists. Only the temporary copies are gone.'],['Treat the missing key as a canceled class','An absent cache entry does not say whether the course exists.']],right:0,
  links:[['Lazy loading and expiration','AmazonElastiCache/latest/dg/Strategies.html'],['Encryption in transit','AmazonElastiCache/latest/dg/in-transit-encryption.html'],['Pricing','https://aws.amazon.com/elasticache/pricing/']]
 },
 kms:{
  name:'AWS KMS',label:'Protect transcripts',chapter:2,lesson:29,
  title:'Why does a permitted transcript download fail?',
  need:'The portal can read ordinary course PDFs. A new transcript stored in the same bucket returns Access denied. The transcript uses a customer managed encryption key.',
  intro:'AWS Key Management Service (KMS) lets a team control encryption keys and who may use them. Here, Amazon S3 protects each transcript using server-side encryption with KMS keys, called SSE-KMS. Two separate access decisions matter.',
  steps:[
   ['Protect the file','S3 encrypts the file using a data key. KMS protects that data key with a KMS key. Storing the encrypted data key with the encrypted file is called envelope encryption. S3 handles these steps for the application.'],
   ['Check the object request','When the portal requests the transcript, S3 evaluates whether the application role can read that specific object. Permission to list names in a bucket does not grant access to the contents.'],
   ['Check key use','For this download the role also needs permission to use kms:Decrypt on the relevant KMS key. Check how its key policy authorizes access. A key policy can grant access directly or enable IAM permissions in the account.']
  ],
  experiment:'Check both permissions',
  setup:'The portal requests one existing SSE-KMS transcript. Assume an enabled customer managed key, one account, working connections and no other restrictions. Each option represents the effective permissions after policies are evaluated.',
  modes:[
   ['Object only','The application can read the S3 object but lacks permission to use the decryption key. The download fails.'],
   ['Key only','Permission to use the key cannot fetch the object. S3 still requires permission to read this transcript.'],
   ['Both allowed','Both checks succeed. S3 decrypts the object and returns the contents over the protected connection. The portal must still check that this student owns the record.'],
   ['Rotate key material','With both permissions intact, normal rotation of this eligible key retains the older material required to decrypt existing records. The stored object has not been rewritten.']
  ],
  metrics:i=>[['GetObject',i===1?'Denied':'Allowed'],['Decrypt',i===0?'Denied':'Allowed'],['Download',i<2?'Blocked':'Works',i<2?'loss':'good']],
  compare:'S3-managed keys can suit straightforward encryption at rest. A customer managed KMS key gives the college control over key policies and use. Secrets Manager stores values that programs need to retrieve, such as database passwords.',
  secure:'Separate the people managing the key from applications using it. Grant only the required actions and resources. Check that the recovery role can access the key before relying on an encrypted backup.',
  cost:'Budget for customer managed keys and applicable KMS requests. For many S3 objects, evaluate S3 Bucket Keys to reduce calls to KMS and review their effect on access policies.',
  test:'A student was able to see someone else’s transcript through the portal. Both S3 and KMS approved the application role. Which fix directly addresses the mistake?',
  choices:[['Rotate the KMS key','The same authorized app can still request the transcript after rotation.'],['Add permission to list the bucket','Listing more files does not check which student owns a record.'],['Check the signed-in student against the requested record','The application is responsible for deciding which student may receive the decrypted file.']],right:2,
  links:[['S3 and KMS permissions','AmazonS3/latest/userguide/UsingKMSEncryption.html'],['Data keys','kms/latest/developerguide/data-keys.html'],['Key policies','kms/latest/developerguide/key-policies.html'],['Rotation','kms/latest/developerguide/rotate-keys.html'],['Pricing','https://aws.amazon.com/kms/pricing/']]
 },
 secrets:{
  name:'AWS Secrets Manager',label:'Rotate a password',chapter:2,lesson:33,
  title:'Why did new database connections stop working?',
  need:'The college changes a database password. The portal keeps running on old connections, but newly launched servers cannot sign in. The team must find which copy of the password is out of date.',
  intro:'A secret is a sensitive value such as a database credential. Secrets Manager stores versions of that value and can coordinate rotation with a supported database. An app can retrieve the current version at runtime instead of embedding a password in its code.',
  steps:[
   ['Retrieve the current value','The portal uses its application role to fetch the version labeled AWSCURRENT. A short-lived local cache can reduce repeated requests. The program uses the credential to open a database connection.'],
   ['Rotate both sides','In a single-user Lambda rotation, the rotation function prepares a pending version, sets the new password on the database, tests it, then moves AWSCURRENT to the tested version. Changing the stored value alone leaves the database unchanged.'],
   ['Refresh the client','An application can still hold an old copy after rotation succeeds. On an authentication failure, refresh the secret and make a bounded retry for a new connection. If it still fails, investigate rather than retrying indefinitely.']
  ],
  experiment:'Open a new connection',
  setup:'A and B are labels for password versions. Assume one database user, one accepted password at a time and no network errors. Each case tests a new login. An already open database session may behave differently.',
  modes:[
   ['Before rotation','The database, the current secret and the client agree. A new connection succeeds.'],
   ['Stored value only','The app fetches B but the database still accepts A. Refreshing the same secret again cannot fix a mismatch between the service and its stored credential.'],
   ['Stale client','Rotation succeeded. The database and current secret agree on B, but the application is still trying A. Refresh its cached credential.'],
   ['Refresh client','The app fetches the current version B and opens a new connection. Leave the value out of logs and error messages.']
  ],
  metrics:i=>{
   const db=i<2?'A':'B',client=i%2?'B':'A'
   return [['Database',db],['Current secret',i?'B':'A'],['Client',client],['Login',db===client?'Works':'Fails',db===client?'good':'loss']]
  },
  compare:'Use Secrets Manager when a credential needs a coordinated rotation workflow. Ordinary settings such as the catalog page size can live in a configuration store. For access to AWS services, prefer an appropriate IAM role when available.',
  secure:'Give the app read access only to its own secret. Separate the permissions used to change credentials from the permissions needed to retrieve them. Protect the network path from the rotation function to the database.',
  cost:'Account for stored secrets and retrieval requests, plus any separate rotation function and network costs. Set a cache duration that lets applications recover promptly when a password changes.',
  test:'The current secret works in a newly started worker. An older worker fails every time it opens a fresh connection. What should you check first?',
  choices:[['The database storage class','Storage performance does not explain why the same login works after refreshing a worker.'],['The older worker’s credential cache','Compare version identifiers without printing passwords. Refresh its credential and retry once.'],['The classroom cache','A cached course description does not supply database credentials.']],right:1,
  links:[['How rotation works','secretsmanager/latest/userguide/rotating-secrets.html'],['Version labels and testing','secretsmanager/latest/userguide/rotate-secrets_lambda-functions.html'],['Security practices','secretsmanager/latest/userguide/best-practices.html'],['Pricing','https://aws.amazon.com/secrets-manager/pricing/']]
 },
 cloudwatch:{
  name:'Amazon CloudWatch',label:'Detect slow requests',chapter:12,lesson:176,
  title:'Should one slow minute wake the support team?',
  need:'A few unusually slow requests occur every morning. The college wants an alert when students have a persistent problem opening the timetable, even if the average looks fine.',
  intro:'CloudWatch collects measurements called metrics and records such as application logs. A metric describes a quantity over time. A log entry can explain what happened during one request. An alarm evaluates a metric against a rule.',
  steps:[
   ['Measure the student experience','Measure how long the timetable request takes. A 95th percentile, or p95, of two seconds means roughly 95% of measured requests finished within two seconds. The slowest requests can take longer.'],
   ['Set a threshold and a window','Compute a p95 value for each minute. Treat a minute as slow when p95 exceeds two seconds. Require two slow minutes among the most recent three. They need not be adjacent.'],
   ['Choose a response','When the alarm enters ALARM, notify the support team, for example through an SNS topic. Check request volume, application logs and recent deployments. An alarm identifies a symptom, and the team still needs evidence for the cause.']
  ],
  experiment:'Evaluate three minutes',
  setup:'Each number is the p95 in seconds for one complete minute, oldest first. The rule requires two of three values strictly above 2.0. Assume enough requests in every period, with no missing measurements.',
  modes:[
   ['One spike','Only the second minute exceeds two seconds. One breach does not satisfy the two-of-three rule.'],
   ['Separated spikes','The first and last minutes are slow. Both count because they are inside the same evaluation window.'],
   ['Exactly at limit','A value of 2.0 equals the threshold. It does not exceed it. Only the final minute counts.'],
   ['Sustained delay','Every minute exceeds the threshold. Investigate which requests slowed down and what changed around that time.']
  ],
  metrics:i=>{
   const readings=[[1.1,3.2,1.3],[2.4,1.2,2.8],[2,2,2.1],[2.3,2.8,3.1]][i]
   const alarm=readings.filter(v=>v>2).length>=2
   return [...readings.map((v,j)=>['Minute '+(j+1),v.toFixed(1)+' s',v>2?'loss':'good']),['State',alarm?'ALARM':'OK',alarm?'loss':'good']]
  },
  compare:'Use CloudWatch for response time, errors and operational alerts. Use CloudTrail to investigate an AWS configuration change. A healthy average can coexist with a slow p95. Decide explicitly how an alarm should treat missing measurements.',
  secure:'Limit who can change alarms and read application logs. Log request identifiers and error categories. Leave passwords, tokens and student records out of diagnostic messages.',
  cost:'Estimate custom metrics, alarms, log ingestion, retention and queries. A separate metric for every student creates many distinct time series. Prefer a useful grouping such as operation and environment.',
  test:'The three p95 values are 2.5, 2.0 and 2.4 seconds. Does this alarm trigger?',
  choices:[['Yes, minutes one and three count','Both exceed two seconds. They can be separated by a minute at the threshold.'],['No, the breaches are separated','The alarm needs two breaches in its three-period window, in any order.'],['Yes, all three values breach','The middle minute equals the threshold. It does not count as a breach.']],right:0,
  links:[['Metric concepts','AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html'],['Alarm evaluation','AmazonCloudWatch/latest/monitoring/alarm-evaluation.html'],['Alarm actions','AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html'],['Pricing','https://aws.amazon.com/cloudwatch/pricing/']]
 },
 cloudtrail:{
  name:'AWS CloudTrail',label:'Trace a change',chapter:12,lesson:175,
  title:'Which identity changed the portal’s network rules?',
  need:'At 9:02 the portal stops opening new database connections. A team member remembers a network update. Another wants to know who downloaded a transcript yesterday. These questions need different records.',
  intro:'CloudTrail records supported AWS account activity as events. A management event describes an operation such as changing a security group rule. A data event can describe an operation on data, such as reading an individual S3 object.',
  steps:[
   ['Start with the time and Region','The default Event history lets you look up the last 90 days of management events in an AWS Region. Select the account and Region where the resource changed and compare times using the same time zone.'],
   ['Read the evidence','Inspect the action, time, caller identity, resource identifiers, request parameters and errors. An assumed role can identify an automated deployment. Check its session and deployment records before attributing an action to a person.'],
   ['Check which events were captured','S3 GetObject is a data event. To investigate a historical download, you need an existing record such as a trail configured to capture read data events for that object. Turning collection on today cannot recreate yesterday’s event.']
  ],
  experiment:'Choose an investigation',
  setup:'Assume the correct account and Region. A trail began retaining matching S3 read data events yesterday at noon. No longer-term management archive or other log source is available in this example.',
  modes:[
   ['Rule change today','Look for a management event matching the security group and operation. Verify success and compare the new rules with the application’s required connection.'],
   ['Download at 10 am','Yesterday’s read predates the data-event selector. The default Event history cannot fill that gap. Lack of evidence does not prove that no download occurred.'],
   ['Download at 2 pm','This read happened after the selector began capturing the bucket’s GetObject events. Inspect the retained event for the requesting AWS identity.'],
   ['Change 100 days ago','The change falls outside the default 90-day history. The team would need an existing archive covering that time.']
  ],
  metrics:i=>[['Event type',i===0||i===3?'Management':'Data'],['Where to look',i===0||i===3?'Event history':'Trail logs'],['In scope',i===0||i===2?'Yes':'No',i===0||i===2?'good':'loss']],
  compare:'CloudWatch shows when failures rose. CloudTrail supplies evidence of AWS actions. The portal’s own audit log may be needed to identify an individual student behind a shared application role. A nearby timestamp is a clue, so test whether the change explains the symptom.',
  secure:'Separate the ability to read audit evidence from permission to change collection settings. Restrict access to retained logs. They may contain resource names, caller identities and request details.',
  cost:'Event history is available without an additional charge. For longer retention and object-level monitoring, estimate recorded events, storage and queries. Choose selectors that cover the required actions and resources.',
  test:'An S3 read yesterday is absent from Event history. What should you establish before drawing a conclusion?',
  choices:[['Whether the portal’s p95 was healthy','A latency measurement cannot identify the caller of an object read.'],['Whether a matching data-event record was collected at the time','Check the bucket, read selector, time range and retained logs. The default management history excludes object reads.'],['Whether data events can be enabled today','Future logging will not reconstruct past operations.']],right:1,
  links:[['Event history','awscloudtrail/latest/userguide/view-cloudtrail-events.html'],['Data events','awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html'],['Event fields','awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html'],['Pricing','https://aws.amazon.com/cloudtrail/pricing/']]
 },
 backup:{
  name:'AWS Backup',label:'Test a restore',chapter:12,lesson:173,
  title:'Can a successful backup still miss the recovery goal?',
  need:'At 10 am a faulty import damages enrollment records. The college permits at most five minutes of lost updates and wants the portal working again within 30 minutes.',
  intro:'AWS Backup helps schedule and manage backups of supported resources. A backup plan defines the rules. A vault holds recovery points. A recovery point represents data you can restore from a particular time.',
  steps:[
   ['Set the two targets','The recovery point objective (RPO) limits how far back the college can afford to go. Here the recovered records must reach at least 9:55. The recovery time objective (RTO) sets the service deadline, 10:30.'],
   ['Choose a known good copy','Check which resources the plan actually protected, whether the job completed, and whether the restored data predates the bad import. A more recent copy that includes the damage can be unusable.'],
   ['Test the whole recovery','Restore into an isolated environment. Validate representative enrollments, confirm the app can connect, and measure how long it takes to return to service. Include detection, validation and switching traffic in the elapsed time.']
  ],
  experiment:'Compare recovery rehearsals',
  setup:'Each recovery point below was verified as clean. The incident starts at 10 am. The finish time includes testing and reopening the portal. Assume no additional changes can be replayed.',
  modes:[
   ['Fast but old','Students return quickly, but the records are 15 minutes behind. Faster hardware cannot recover the missing updates.'],
   ['Recent but slow','Only two minutes of changes are missing. The portal takes 40 minutes to reopen, exceeding the time budget by ten minutes.'],
   ['Both at the limit','The copy is exactly five minutes old and the interruption lasts exactly 30 minutes. Both targets pass with no margin.'],
   ['Both within target','The recovered records reach 9:58 and students return at 10:20. Repeat the drill under realistic load before relying on it.']
  ],
  metrics:i=>{
   const age=[15,2,5,2][i],time=[18,40,30,20][i]
   return [['Data through','9:'+pad(60-age)],['Reopened','10:'+pad(time)],['RPO · 5 min',age+' min · '+(age<=5?'Pass':'Miss'),age<=5?'good':'loss'],['RTO · 30 min',time+' min · '+(time<=30?'Pass':'Miss'),time<=30?'good':'loss']]
  },
  compare:'A standby can help with a machine failure, yet a faulty update may reach the standby too. A known good recovery point helps with damaged data. For short data-loss targets, verify support for continuous backup and point-in-time recovery or plan another way to replay changes.',
  secure:'Check the restore role, vault permissions and access to the necessary encryption keys. Limit access to temporary restored student records and clean up test resources after validation.',
  cost:'Include retained backup data, copies, restores, temporary resources and restore testing. Compare these costs against the time and amount of work the college could lose.',
  test:'The latest clean recovery point is 9:54. Students return at 10:22. Which target was missed?',
  choices:[['Only the recovery time objective','The portal reopened after 22 minutes, inside the 30-minute limit.'],['Neither target','The copy is six minutes old, one minute older than the college allows.'],['Only the recovery point objective','The 22-minute interruption passes the time target. Six minutes of missing updates exceeds the five-minute data-loss budget.']],right:2,
  links:[['Backup plans','aws-backup/latest/devguide/about-backup-plans.html'],['Restoring data','aws-backup/latest/devguide/restoring-a-backup.html'],['Restore testing','aws-backup/latest/devguide/restore-testing.html'],['Validation','aws-backup/latest/devguide/restore-testing-validation.html'],['Pricing','https://aws.amazon.com/backup/pricing/']]
 }
}

// Independent incidents. Read evidence before selecting the response.
const portalIncidents=[
 {
  title:'Connection failures',time:'09:02',brief:'The portal suddenly fails to open new database connections. The status page still shows a healthy database. Which action would you prioritize?',
  evidence:[
   ['cloudwatch','At 09:02 connection timeouts rise sharply. Existing connections still work. Database storage and CPU look normal.'],
   ['cloudtrail','At 09:01 a deployment role successfully removed the database inbound rule for the application security group. New connection attempts from the app time out.'],
   ['backup','The last verified database copy is from 08:45. There is no evidence of corruption or missing records.']
  ],
  options:[
   ['Restore the database','The restored database would still need a working network path. Restoring the old copy could also lose recent records.'],
   ['Verify and reverse the unintended rule change','Confirm the intended source and database port. Restore only the approved rule through the change process. Test a new connection and watch timeouts fall. Compare the deployment records to understand the change.'],
   ['Increase the database size','There is no evidence that database capacity is the bottleneck. The timeout pattern and rule change point to connectivity.']
  ],right:1
 },{
  title:'Login failures',time:'11:05',brief:'The portal’s network connections succeed, but a group of workers cannot sign in to the database. Other workers are processing enrollments normally.',
  evidence:[
   ['cloudwatch','The failures are authentication errors from long-running workers. Newly started workers establish fresh database sessions.'],
   ['secrets','The database accepts version B and the current secret is B. The affected workers report a cached version identifier for A.'],
   ['kms','The workers can retrieve the current secret in a controlled test. No decryption error is reported.']
  ],
  options:[
   ['Rotate the encryption key','The workers can already retrieve the secret. Changing key material will not refresh the password cached inside an application.'],
   ['Allow all inbound traffic','The database returned an authentication error. Its port is reachable. Widening network permissions would expose it unnecessarily.'],
   ['Refresh the cached credential and retry once','Test one affected worker first. Confirm a successful new login with version B, monitor errors, then check the other workers. Repair the refresh logic so the next rotation does not repeat the incident.']
  ],right:2
 },{
  title:'Damaged records',time:'10:00',brief:'A bad import has changed confirmed enrollment records. The college allows five minutes of lost updates and a 30-minute interruption. Which recovery plan meets both goals?',
  evidence:[
   ['aurora','The writer and readers show the same invalid enrollments. Switching readers would leave the damaged records in place.'],
   ['elasticache','A check against the authoritative database bypasses the cache and confirms the damage. Clearing the cached views alone cannot repair it.'],
   ['backup','The 09:58 recovery point is clean and a rehearsal including validation took 22 minutes. The 09:45 copy can be restored and validated in 12 minutes. Assume both durations include all recovery work.']
  ],
  options:[
   ['Validate the 09:58 restore before switching traffic','Two minutes of changes are at risk and the estimated interruption is 22 minutes. Both fit. Stop the bad import, protect new writes, validate the isolated restore and refresh affected caches before reopening.'],
   ['Use the faster 09:45 copy','Twelve minutes is fast enough, but losing 15 minutes of changes exceeds the five-minute limit.'],
   ['Promote a reader immediately','The same damaged records reached the readers. Promoting one changes which instance writes, without undoing the import.']
  ],right:0
 }
]
function incidentIndex(){
 const index=Number(location.hash.split('/')[2])||0
 const i=Number.isInteger(index)&&portalIncidents[index]?index:0
 return i
}
function incidentPage(){
 const i=incidentIndex(),scenario=portalIncidents[i]
 return `<div class="explain"><a class="textlink row small" href="#services">${icon('left')} Interactive examples</a>
 <h1>Investigate a portal incident</h1>
 <p class="lead">Each case is independent. Open the evidence, choose a response and explain how you would check that it worked.</p>
 <div class="service-switch">${portalIncidents.map((item,j)=>`<a href="#services/incident/${j}" ${j===i?'aria-current="page"':''}><small>Case ${j+1}</small>${item.title}</a>`).join('')}</div>
 <div class="cap accent">College support desk · ${scenario.time}</div>
 <h2>${scenario.title}</h2><p>${scenario.brief}</p>
 <div class="cap">Evidence</div>
 ${scenario.evidence.map(([key,note])=>`<details><summary>${serviceLessons[key].name}</summary><p>${note}</p></details>`).join('')}
 <h3 class="section">What would you do?</h3>
 <div class="service-actions">${scenario.options.map(([label],j)=>`<button class="option" aria-pressed="false" data-act="incident:${j}">${label}</button>`).join('')}</div>
 <div role="status" id="incident-feedback"></div>
 <div class="line"><div class="cap">Review these services</div>${scenario.evidence.map(([key])=>serviceCard(key)).join('')}</div>
 <div class="wide wraprow line"><a class="textlink" href="#path">Learning path</a>${i<2?`<a class="btn primary" href="#services/incident/${i+1}">Next case →</a>`:'<a class="btn primary" href="#cases/12">Chapter 13 cases →</a>'}</div></div>`
}
function answerIncident(b,i){
 const scenario=portalIncidents[incidentIndex()]
 for(const el of b.parentElement.children)el.setAttribute('aria-pressed',String(el===b))
 $('#incident-feedback').innerHTML=serviceResponse({right:scenario.right,choices:scenario.options},i)
}
