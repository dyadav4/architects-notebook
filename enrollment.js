// The same college portal, from a DNS lookup through background delivery.
// Scenario buttons select independent states, not actions in a live AWS account.
const enrollmentExamples={
 route53:{
  name:'Amazon Route 53',label:'Find the portal',chapter:9,lesson:135,
  title:'Why are some students still reaching the failed site?',
  need:'The portal has a primary site and a working backup. The primary goes offline during registration. One student reaches the backup immediately while another keeps getting errors.',
  intro:'The Domain Name System (DNS) translates names into addresses. Route 53 can publish records for a name and choose an answer based on health. A resolver is a service that looks up that answer for a client and may save it temporarily.',
  steps:[
   ['Choose a destination','For portal.example.edu, configure primary and secondary failover records. A health check tests the primary. Make sure the backup is healthy and can access the enrollment data before sending students there.'],
   ['Separate detection from caching','Health checks need time to detect a failure. Even after the answer changes, a resolver may reuse the old address until its time to live (TTL) expires. A TTL of 60 seconds lets the resolver reuse the answer for up to a minute under normal caching behavior.'],
   ['Reconnect safely','A fresh lookup can return the backup address. An existing connection does not move with the DNS answer. The client must reconnect. If a submission timed out, look up the saved enrollment before retrying.']
  ],
  experiment:'Follow the cached answer',
  setup:'At second 0, resolver A caches the primary address for 60 seconds. The primary fails at second 10. Route 53 marks it unhealthy at second 25 in this example. Assume ordinary TTL behavior, a healthy secondary and no other caches.',
  modes:[
   ['0s · First lookup','Resolver A saves the primary address. Students can connect to the running site.'],
   ['15s · Before detection','The primary is down. A new resolver asking Route 53 still gets the primary address because the health change has not been detected.'],
   ['30s · Cached','Resolver A can still use its cached primary address for another 30 seconds, even though Route 53 would now answer with the backup.'],
   ['30s · Fresh','Resolver B has no saved answer. At the same instant, it receives the backup address and can connect.'],
   ['61s · Refresh','Resolver A’s old answer has expired. It asks again and receives the backup. This assumes the primary stays unhealthy.']
  ],
  metrics:i=>[['Route 53 answer',i<2?'Primary':'Backup'],['Resolver',['A','New','A','B','A'][i]],['Client uses',i<3?'Primary':'Backup'],['Connection',i===1||i===2?'Fails':'Works',i===1||i===2?'loss':'good']],
  compare:'Choose failover routing when one site should normally receive traffic and another should stand by. A load balancer can instead select a healthy server for a request within a site. DNS alone cannot copy the database or restore missing enrollment records.',
  secure:'Restrict who can change the records and health checks. Expose a health response that indicates whether the site is ready without returning student records or diagnostics.',
  cost:'Compare hosted zone, query and health check charges. Shorter TTLs can increase the number of DNS queries. The standby application and its data also have running costs.',
  test:'The primary fails 10 seconds after a resolver caches its address for 60 seconds. At second 30 the backup is healthy. How long can that resolver still use the original answer under the stated assumptions?',
  choices:[['30 more seconds','The TTL began when the resolver cached the answer. It expires at second 60, so 30 seconds remain.'],['60 more seconds','A change in the health check does not restart a resolver’s cached TTL.'],['No time remains','The resolver can use its cached answer without contacting Route 53 again.']],right:0,
  links:[['Failover routing','Route53/latest/DeveloperGuide/routing-policy-failover.html'],['Record settings and TTL','Route53/latest/DeveloperGuide/resource-record-sets-values-failover.html'],['Health checks','Route53/latest/DeveloperGuide/dns-failover-simple-configs.html'],['Pricing','https://aws.amazon.com/route53/pricing/']]
 },
 cloudfront:{
  name:'Amazon CloudFront',label:'Deliver the catalog',chapter:9,lesson:136,
  title:'Why did the English catalog appear in French?',
  need:'The portal serves public course descriptions in two languages. The first student asks for French. A second requests English at the same location and gets the French description.',
  intro:'CloudFront is a content delivery network. A nearby edge location can store a response and reuse it. The origin is the source that generates or stores the original content. A cache key tells the edge which requests may share a response.',
  steps:[
   ['Start with the first request','The edge has no saved response for /catalog/4. It forwards the request to the origin, which uses the lang query parameter to choose French. The edge stores the response if the cache settings allow it.'],
   ['Compare the next request','Now the path is still /catalog/4 but lang is en. If the key ignores lang, the French page can match. Forwarding a value on a cache miss is a separate decision from including it in the cache key.'],
   ['Choose what varies','Include lang in the key because it changes the response. Avoid including a tracking code that leaves the page unchanged. For private timetables, choose a separate behavior with caching disabled and send the required credentials to an origin that checks access.']
  ],
  experiment:'Change the cache key',
  setup:'Each option starts with an empty cache at one edge. Three requests arrive for /catalog/4 in order. They ask for French with tracking code A, English with B, then English with C. The origin always receives lang on a miss. Entries stay fresh.',
  modes:[
   ['Path only','The French response is reused twice. Both English requests get the wrong language despite the high hit count.'],
   ['Path + language','French and English each require one fetch. The third request reuses the English response because its tracking code does not affect the content.'],
   ['Include tracking','Every request has a different tracking code. All three versions are correct, but the two English responses are identical and stored separately.'],
   ['Disable caching','All three go to the origin. That can be appropriate for private data, but the public catalog loses an opportunity for reuse.']
  ],
  metrics:i=>{
   const seen=new Map(),served=[]
   for(const [lang,code] of [['fr','A'],['en','B'],['en','C']]){
    const key=['/catalog/4',lang,lang+code,code][i]
    if(!seen.has(key))seen.set(key,lang)
    served.push(seen.get(key))
   }
   return [['Origin fetches',seen.size],['Cache hits',3-seen.size],['Responses',served.join(' · ')],['Wrong language',i===0?2:0,i===0?'loss':'good']]
  },
  compare:'Route 53 helps the student locate an endpoint. CloudFront decides whether a saved response can serve the request. A fresh DNS lookup cannot repair an incorrect cache key.',
  secure:'For a private S3 bucket used as an origin, use Origin Access Control with an appropriate bucket policy. That controls access from CloudFront to S3. Viewer authorization is a separate decision. A positive minimum cache TTL can override an origin’s request to avoid caching.',
  cost:'Under usage-based pricing, check requests and data delivered to viewers. Fewer misses can also reduce origin load. A low bill does not justify serving the wrong language or exposing private pages.',
  test:'Two students request the same public course and language. Only an advertising tag changes. Which key gives correct reuse under these assumptions?',
  choices:[['Path alone','Different languages would collide.'],['Path and language','This keeps distinct languages apart and lets identical English responses be reused.'],['Path, language and advertising tag','This separates otherwise identical responses and creates unnecessary misses.']],right:1,
  links:[['Cache keys','AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html'],['Cache duration','AmazonCloudFront/latest/DeveloperGuide/Expiration.html'],['S3 origin access','AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html'],['Pricing','https://aws.amazon.com/cloudfront/pricing/']]
 },
 apigateway:{
  name:'Amazon API Gateway',label:'Check the request',chapter:10,lesson:142,
  title:'Who decides whether a student can enroll?',
  need:'Anyone may read the public catalog. Only signed-in students with enrollment permission may request a seat. Some students also lack a required earlier course.',
  intro:'An application programming interface (API) defines the requests an app accepts. API Gateway gives the portal an HTTP entry point. It matches the request to a route, checks configured access rules and passes accepted requests to a backend such as a Lambda function.',
  steps:[
   ['Match the operation','GET /courses/4 retrieves information. POST /courses/4/enroll asks for a change. The HTTP method and path together identify the route. Each route can have its own authorization settings.'],
   ['Check the token','After sign-in, the portal sends a signed JSON Web Token (JWT). A JWT authorizer checks the token against the configured issuer and audience and verifies its validity. The protected route also requires the enroll scope, a named permission.'],
   ['Apply college rules','The function uses the verified student identity, checks prerequisites and attempts to reserve a seat. Even a valid token with the required scope cannot guarantee that a seat remains.']
  ],
  experiment:'Trace one enrollment attempt',
  setup:'Every request matches the protected POST route. The route requires a valid token with the enroll scope. Assume the service is available and a seat remains. Change one fact about the student.',
  modes:[
   ['No token','The gateway rejects the request before calling the enrollment function. The student needs to sign in.'],
   ['Read scope only','The token is valid but the route needs enroll. A token for browsing courses is insufficient.'],
   ['Missing prerequisite','The gateway passes the request to the function. The college’s rule blocks the enrollment. The function can tell the student which earlier course is required.'],
   ['All checks pass','The gateway calls the function. The prerequisite check passes and the seat reservation succeeds in this example.']
  ],
  metrics:i=>[['Token',i?'Valid':'Missing'],['Route permission',i<2?'Blocked':'Allowed',i<2?'loss':'good'],['Function',i<2?'Not called':'Called'],['Seat',i===3?'Reserved':'Unchanged',i===3?'good':'']],
  compare:'Use an HTTP API with a JWT authorizer when the portal needs authenticated routes to a backend. Consider an Application Load Balancer for path-based routing to existing web servers. Keep business decisions such as prerequisites in the application.',
  secure:'Use the verified identity from the authorization context for the student record. Check ownership before returning data. Throttling can limit bursts of requests, but it cannot authorize a student.',
  cost:'Estimate requests, outgoing data and separate backend charges. A single screen that makes ten calls per refresh creates ten times the request volume of one call per refresh at the same usage.',
  test:'The student’s token is valid and contains enroll. The course is full. Which component should enforce the final seat limit?',
  choices:[['The browser button','Another student can take the seat after this browser renders the page.'],['The token issuer','The token describes identity and permissions. It does not track current inventory.'],['The backend using a conditional database write','Check the seat condition while saving the enrollment. Competing requests must not both claim the last seat.']],right:2,
  links:[['HTTP routes','apigateway/latest/developerguide/http-api-develop-routes.html'],['JWT authorization','apigateway/latest/developerguide/http-api-jwt-authorizer.html'],['Lambda integrations','apigateway/latest/developerguide/http-api-develop-integrations-lambda.html'],['Throttling','apigateway/latest/developerguide/http-api-throttling.html'],['Pricing','https://aws.amazon.com/api-gateway/pricing/']]
 },
 lambda:{
  name:'AWS Lambda',label:'Run enrollment code',chapter:10,lesson:140,
  title:'Why can slower code cause more throttling?',
  need:'The portal receives 80 enrollment requests per second. The database slows down. Requests now take four times as long, even though the number of students has stayed the same.',
  intro:'Lambda runs code in response to an event. An invocation is one run of the function. Concurrency counts how many runs are in progress at once. A request waiting for a database response can still occupy capacity.',
  steps:[
   ['Start a function','API Gateway passes the enrollment request to the function and waits for its response. The function checks the student’s record and asks the database to reserve the seat.'],
   ['Estimate overlap','Multiply requests per second by average duration in seconds. At 80 requests per second and a quarter of a second per run, about 20 invocations overlap on average. A slower dependency increases this number.'],
   ['Protect the database','Reserved concurrency sets aside capacity for a function and also limits how many concurrent runs it can use. Provisioned concurrency prepares execution environments to reduce startup delays. Neither makes a slow database query faster.']
  ],
  experiment:'Change the time per request',
  setup:'Use a steady 80 requests per second and a reserved concurrency limit of 40. Ignore startup bursts, other quotas and retries. The model shows average demand, not a guarantee of peak throughput.',
  modes:[
   ['250 ms','A quarter of a second per request needs about 20 concurrent runs. There is room for variation.'],
   ['500 ms','The average now reaches the limit. Even a small burst could cause throttling.'],
   ['1 second','Serving the full arrival rate would require 80 concurrent runs. At this limit, some synchronous invocations can be throttled. The excess is not an automatic waiting list.'],
   ['2 seconds','Demand rises to 160 concurrent runs. Investigate the slow dependency before raising the cap. More simultaneous database work could make the slowdown worse.']
  ],
  metrics:i=>{
   const ms=[250,500,1000,2000][i],needed=80*ms/1000
   return [['Duration',ms+' ms'],['Demand',needed],['Limit',40],['Average load',needed>40?'Over limit':needed===40?'At limit':'Below limit',needed>=40?'loss':'good']]
  },
  compare:'Use a direct invocation when a student needs an immediate decision. Put work such as generating a receipt in a queue when it can wait. A queue can absorb a burst, but students should see “pending” until the enrollment is actually saved.',
  secure:'Give the function an execution role limited to the data and actions it needs. Keep student records out of diagnostic logs. Make a repeated submission return the existing result when the original request already succeeded.',
  cost:'For on-demand requests, compare invocation count, configured memory and billed duration. At fixed memory and request count, doubling the billed time doubles the duration component. Other charges can still apply.',
  test:'A different function receives 120 requests per second. Each takes 250 milliseconds on average. What is the estimated concurrency?',
  choices:[['30','Convert 250 milliseconds to 0.25 seconds. Multiply 120 by 0.25 to get 30 simultaneous runs on average.'],['120','That is the arrival rate. A run lasts only a quarter of a second.'],['480','Dividing by duration answers a different question. The average number in progress is rate multiplied by duration.']],right:0,
  links:[['Concurrency','lambda/latest/dg/lambda-concurrency.html'],['Reserved concurrency','lambda/latest/dg/configuration-concurrency.html'],['Function design','lambda/latest/dg/best-practices.html'],['Pricing','https://aws.amazon.com/lambda/pricing/']]
 },
 dynamodb:{
  name:'Amazon DynamoDB',label:'Claim a seat',chapter:8,lesson:119,
  title:'Can two students claim the last seat?',
  need:'Maya and Dev both see one available seat in Lab 4. Their requests reach different copies of the enrollment app. Only one student can have the seat.',
  intro:'DynamoDB stores records called items. A primary key identifies one item. For this example, the last seat has a known key, LAB4-SEAT30. The absence of an item at that key means the seat has not yet been claimed.',
  steps:[
   ['Choose the key for the rule','Use the seat as the key for this claim. If each student wrote under their own student ID instead, both records could be created even though they refer to the same seat.'],
   ['Check at the moment of writing','Ask DynamoDB to create the item only if its key does not yet exist. The condition attribute_not_exists checks the key attribute as part of the write. A separate read followed by an unconditional write leaves time for another request to intervene.'],
   ['Handle the losing request','If the condition fails, check the stored claim. A repeat of the same operation can return the existing confirmation. A different student should get a full-course response. Keep the other student’s details private.']
  ],
  experiment:'Replay the race',
  setup:'Start each case with the same empty key in a single Region. Assume Maya’s write reaches the database first. In the retry case, Maya’s first response is lost after the write succeeds.',
  modes:[
   ['Read, then write','Both clients read before either saves. Two unconditional writes report success. Dev overwrites Maya’s item. The students received two apparent confirmations for one seat.'],
   ['Strong reads only','Both reads were accurate when they ran. A strongly consistent read does not reserve the seat. Both later writes can still succeed.'],
   ['Conditional writes','Maya creates the record. Dev’s condition sees that it now exists and blocks the second claim. The app offers Dev the waiting list.'],
   ['Retry Maya’s request','The second insert fails its condition. The app checks the saved operation ID and student identity, recognizes the same request and returns the original enrollment.']
  ],
  metrics:i=>[['First write','Maya'],['Next write',i<2?'Overwrites':'Blocked',i<2?'loss':'good'],['Saved owner',i<2?'Dev':'Maya'],['Distinct successes',i<2?2:1,i<2?'loss':'good']],
  compare:'For a known seat key, one conditional write enforces the rule. If a course counter and a separate enrollment record must change together, use a transaction across the items. If the main need is frequent joins across many tables, also consider a relational database.',
  secure:'Let the backend perform the write using a narrowly scoped role. Derive student identity from the verified session. Avoid exposing the saved owner when another student’s request fails.',
  cost:'Model read and write volume, item size, indexes and storage. Failed conditional writes can consume capacity. Select on-demand or provisioned capacity after examining how predictable signups are.',
  test:'The application must decrement a course counter and insert a student record together. If either operation fails, neither change may remain. What fits?',
  choices:[['Two independent writes','The first can succeed before the second fails.'],['A transaction with conditions on both items','Require a positive seat count and an absent enrollment item, and commit both changes together.'],['A strongly consistent read before writing','Reading current data does not bind the later writes together.']],right:1,
  links:[['Conditional writes','amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html'],['Conditional write costs','amazondynamodb/latest/developerguide/WorkingWithItems.html'],['Read consistency','amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html'],['Transactions','amazondynamodb/latest/developerguide/transaction-apis.html'],['Pricing','https://aws.amazon.com/dynamodb/pricing/']]
 },
 sns:{
  name:'Amazon SNS',label:'Notify teams',chapter:10,lesson:147,
  title:'How can one enrollment reach three teams?',
  need:'A confirmed enrollment must trigger a receipt, a reporting update and, for lab courses only, a lab access request. The reporting team sometimes pauses its workers for maintenance.',
  intro:'Amazon Simple Notification Service (SNS) lets a publisher send a message to a named topic. Subscribers register to receive messages. Delivering copies of one event to several destinations is called fan-out.',
  steps:[
   ['Begin with a confirmed enrollment','Publish an enrollment ID and a course type after the seat is saved. In a production design, record pending publication durably with the change so a crash between saving and sending can be recovered.'],
   ['Give each team its own queue','Subscribe three separate SQS queues to the topic. Each team can then process its copy at its own pace. One shared queue with competing workers would normally give each job to just one team.'],
   ['Filter the lab subscription','Include a courseType message attribute. Configure the lab subscription to accept only lab events. Leave receipts and reporting unfiltered. A filter applies to its own subscription.']
  ],
  experiment:'Publish one event',
  setup:'Assume the event is published once and each matching queue accepts one copy. The counters show deliveries to queues. The final choice stops the reporting worker after delivery. Real systems should handle duplicates.',
  modes:[
   ['Lecture','The lab filter rejects lecture events. Receipt and reporting each get a copy.'],
   ['Lab','All three subscriptions match. Each team can complete its work independently.'],
   ['Lab without type','The lab filter requires the attribute, so it misses this event. The other two queues still receive it. Validate the event format before publishing.'],
   ['Reporting paused','The reporting queue still receives the lab event. Its worker can process the waiting message later within the retention period. The other two teams keep working.']
  ],
  metrics:i=>[['Receipt queue',1],['Reporting queue',1],['Lab queue',i===1||i===3?1:0,i===2?'loss':''],['Report worker',i===3?'Paused':'Running']],
  compare:'Use one SQS queue when workers share a single job. Use an SNS topic with separate queues when multiple systems each need the event. An SNS subscription dead-letter queue can capture failed deliveries. A worker’s processing failures belong to the receiving queue’s retry plan.',
  secure:'Allow the enrollment publisher to publish to the intended topic. Restrict each queue policy to the expected topic. Send identifiers instead of complete student records and let approved workers retrieve only the data they need.',
  cost:'Consider publication volume, message size, destination types and the separate SQS requests. Filtering out irrelevant events can reduce downstream processing. Check the pricing rules for the chosen filtering method.',
  test:'Email and reporting must each receive every enrollment, even when the reporting worker is offline for ten minutes. Which design fits?',
  choices:[['One shared queue with two competing workers','The workers share the jobs. Each team needs its own copy.'],['A topic subscribed only to the email queue','The topic has no destination for the reporting team.'],['An SNS topic with a separate SQS queue for each team','Each queue gets its own copy and retains it while its worker is paused. Choose a retention period longer than the expected interruption.']],right:2,
  links:[['SNS to SQS','sns/latest/dg/sns-sqs-as-subscriber.html'],['Subscription filters','sns/latest/dg/sns-message-filtering.html'],['Delivery failures','sns/latest/dg/sns-dead-letter-queues.html'],['Pricing','https://aws.amazon.com/sns/pricing/']]
 },
 sqs:{
  name:'Amazon SQS',label:'Retry a receipt',chapter:10,lesson:144,
  title:'Why did the student receive two receipts?',
  need:'A background worker sends an enrollment receipt. It crashes before telling the queue that it finished. Later another worker receives the same job.',
  intro:'Amazon Simple Queue Service (SQS) holds messages until a worker can process them. Receiving a message temporarily hides it from other workers. This visibility timeout gives the worker time to act. Receiving and deleting are separate requests.',
  steps:[
   ['Receive the job','At second 0 a worker receives a message with enrollment ID E42. A 30-second visibility timeout begins. The queue still holds the message while processing is underway.'],
   ['Finish before deleting','After the receipt provider confirms the send, the worker deletes the message using the receipt handle from its receive request. Deleting first could lose the job if the worker crashes.'],
   ['Make retries safe','A standard queue can deliver more than once. Use a stable operation ID such as receipt-E42 with a provider that remembers successful requests. This makes a repeated request have the same effect, a property called idempotency.']
  ],
  experiment:'Change what happens after sending',
  setup:'The provider accepts the first receipt at second 10. Assume one retry at second 31 if the message becomes visible again. Except in the first case, the original worker crashes at second 12. No other deliveries occur.',
  modes:[
   ['Delete after success','The worker deletes at second 11. The message is gone in this run and the student receives one receipt.'],
   ['Crash before delete','The message becomes visible at second 30. A second worker sends another receipt, then deletes the message. The student gets two.'],
   ['Longer timeout','With 60 seconds of visibility the retry cannot happen at second 31. The message is still waiting. A later retry can still duplicate the send.'],
   ['Stable operation ID','The retry uses the same ID. The provider recognizes its earlier success, returns that result and sends no second receipt. The worker can now delete the message.']
  ],
  metrics:i=>[['Timeout',i===2?'60 sec':'30 sec'],['Send attempts',i===1||i===3?2:1],['Receipts',i===1?2:1,i===1?'loss':'good'],['Job after 31s',i===2?'Hidden':'Deleted']],
  compare:'Give ordinary work enough time to finish and extend visibility if processing takes longer. Isolate repeatedly failing jobs in a dead-letter queue for investigation. Neither setting makes a separate email delivery atomic with deleting the queue message.',
  secure:'Give the publisher permission to send. Give workers only the required receive, visibility and delete operations on their queue. Limit access to failed messages because they may contain sensitive information.',
  cost:'Count send, receive, delete and visibility requests, including retries. Long polling reduces empty receives by letting a receive request wait for work. Batch compatible operations where practical.',
  test:'A job normally takes 45 seconds. Its visibility timeout is 30 seconds. What can reduce overlapping work and keep a later retry safe?',
  choices:[['Allow more processing time and reuse a stable operation ID','Set or extend visibility to cover expected work. Keep the external side effect safe if the message returns anyway.'],['Delete immediately after receiving','If the worker crashes before sending, there may be no job left to retry.'],['Add more workers alone','A larger pool can still receive the same message once visibility expires.']],right:0,
  links:[['Long polling','AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html'],['Visibility timeout','AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html'],['At-least-once delivery','AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html'],['Dead-letter queues','AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html'],['Pricing','https://aws.amazon.com/sqs/pricing/']]
 }
}

// The catalog and enrollment API are separate requests. The notification path is asynchronous.
const enrollmentWalk=[
 ['route53','Find the catalog','Maya opens catalog.example.edu. Her browser needs a network address. The DNS resolver looks up the name and can reuse an answer until it expires.','A cached address may still point to an unavailable destination. Try comparing two resolvers at the same instant.'],
 ['cloudfront','Read the course page','The catalog uses CloudFront. A nearby edge can reuse a public course description for the requested language. The page shows one remaining seat, but the number can change before Maya clicks.','A cached page may be out of date. Only the enrollment service can confirm that the seat is still free.'],
 ['apigateway','Submit the request','Maya clicks Enroll. This sends a separate request to the college’s API. API Gateway checks the enrollment token and scope before calling the function.','If the request is denied here, the function never runs. Check the route and permission before investigating the database.'],
 ['lambda','Check eligibility','The function identifies Maya from verified claims, checks the earlier course requirement and asks to store the enrollment.','If the database responds slowly, more function runs can overlap. A client timeout alone does not prove that the write failed.'],
 ['dynamodb','Save the seat','Maya and Dev both try to claim the last seat. Only Maya’s conditional write succeeds. In this design the same transaction stores a pending notification record, so the app can confirm the seat before sending email.','If the response gets lost, use the saved request ID to find Maya’s original result. A separate publisher retries pending notifications.'],
 ['sns','Tell the teams','The publisher sends a confirmed lab enrollment event to a topic. Matching subscriptions receive copies in their queues. The publisher tracks its progress, and consumers handle repeated events safely.','A missing course type can cause the lab filter to skip a message. The seat remains saved even if a team misses the event.'],
 ['sqs','Deliver the receipt','A worker reads the receipt queue. It asks the mail provider to send one receipt for this enrollment ID, then deletes the message after success.','A crash can cause another delivery. If the provider remembers successful operation IDs, a retry can return the earlier result without sending a duplicate.']
]
function enrollmentStep(i){
 const [key,title,explanation,issue]=enrollmentWalk[i]
 return `<div class="cap accent">Step ${i+1} of ${enrollmentWalk.length} · ${serviceLessons[key].name}</div>
 <h2>${title}</h2><p>${explanation}</p>
 <div class="box"><b>What could go wrong?</b><p>${issue}</p></div>
 <div class="wide wraprow"><a class="textlink" href="#services/${key}">Explore ${serviceLessons[key].name} →</a>
 ${i<enrollmentWalk.length-1?btn('Next step','trace:'+(i+1),'arrow','primary'):btn('Start again','trace:0','reset')}</div>`
}
function enrollmentPage(){
 const n=Number(location.hash.split('/')[2])-1
 const selected=Number.isInteger(n)&&enrollmentWalk[n]?n:0
 return `<div class="explain"><a class="textlink row" href="#services">${icon('left')} Interactive examples</a>
 <h1>Follow one enrollment</h1>
 <p class="lead">Maya wants the last seat in Lab 4. Follow her from opening the catalog to receiving a receipt. This is one possible design for the portal.</p>
 <div class="trace-steps" role="group" aria-label="Enrollment steps">${enrollmentWalk.map(([key,title],i)=>`<button data-act="trace:${i}" aria-pressed="${i===selected}"><span class="mono">${pad(i+1)}</span><span>${title}<small>${serviceLessons[key].name}</small></span></button>`).join('')}</div>
 <section class="panel" id="trace-detail" aria-live="polite" aria-atomic="true">${enrollmentStep(selected)}</section>
 <h3 class="section">Maya sees “confirmed” but has no email. Should she register again?</h3>
 <details><summary>Check your reasoning</summary><p>Look up the saved enrollment first. If it exists, the seat is hers. Trace the pending event, subscription, receipt queue and mail delivery using the enrollment ID. Retrying a missing notification is a separate job from claiming the seat.</p></details>
 <details><summary>Compare with the Chapter 10 timetable request</summary>
 <p>If a timetable request times out, fetching the timetable again only reads the record. If Maya’s booking times out, the seat might already be saved. Look up the result using the original request ID before trying again.</p>
 <p>In this example, the EC2 app reads the timetable from RDS. The enrollment app uses Lambda and a conditional write in DynamoDB. The decision about retrying depends on what the request changes. Either architecture can handle reads and writes.</p>
 <a class="textlink" href="#services/portal">Revisit the portal lab →</a></details>
 <div class="row wraprow section"><a class="btn" href="#path">Learning path</a><a class="btn" href="#cases/10">Chapter 11 cases</a>${nextChapter(10)}</div></div>`
}
function showEnrollmentStep(i){
 history.replaceState(null,'','#services/enrollment/'+(i+1))
 const advance=document.activeElement?.closest('#trace-detail')
 const steps=$('.trace-steps').children
 for(const [n,button] of Array.from(steps).entries())button.setAttribute('aria-pressed',String(i===n))
 const detail=$('#trace-detail')
 detail.innerHTML=enrollmentStep(i)
 if(advance)detail.querySelector('button').focus({preventScroll:true})
 if(detail.getBoundingClientRect().bottom>window.innerHeight||detail.getBoundingClientRect().top<$('header').getBoundingClientRect().bottom)detail.scrollIntoView({block:'nearest'})
}
