// Chapter 11 and 12 examples. Each mode starts from the workload described in setup.
const platformExamples={
 ecs:{
  name:'Amazon ECS',label:'Keep the app running',chapter:10,lesson:150,
  title:'Who restarts the registration app?',
  need:'The college packages its registration app in a container. It wants three copies serving students. When a copy crashes, the team wants a replacement even if nobody is watching.',
  intro:'A container image packages application code with the files it needs. A container is a running copy of that image. Amazon Elastic Container Service (ECS) schedules and manages groups of containers called tasks.',
  steps:[
   ['Describe one task','The team keeps the image in a registry such as Amazon Elastic Container Registry (ECR). An ECS task definition identifies the image, CPU, memory, network settings and roles. Think of the definition as instructions for starting one copy.'],
   ['Choose who maintains the count','For a one-time import, run a standalone task. For a web app that must keep serving students, create a service with a desired count of three. The scheduler tries to keep three tasks running.'],
   ['Connect healthy copies','A load balancer can send traffic to the ready tasks. If a service task stops, ECS tries to replace it. The replacement still needs a place to run, permission to fetch the image and time to pass its checks.']
  ],
  experiment:'Stop one of three copies',
  setup:'All three tasks start healthy. One stops. Compare the final count after any permitted replacements have started. Assume one healthy task can handle 40 requests per second and no other limits apply.',
  modes:[
   ['Standalone tasks','You started the tasks directly. No service maintains their count, so the two remaining tasks carry the load.'],
   ['ECS service','The desired count stays at three. The scheduler starts a replacement and capacity returns to 120 requests per second after it becomes healthy.'],
   ['No room to start','A service wants three tasks, but only two fit on the remaining fixed pool of servers. The scheduler cannot create capacity on its own in this setup.'],
   ['Scale to four','The team raises the desired count to four and enough compute is available. Two new tasks are needed to go from two survivors to four healthy copies.']
  ],
  metrics:i=>{
   const healthy=[2,3,2,4][i]
   return [['Desired',i===0?'Unmanaged':i===3?4:3],['New healthy tasks',healthy-2],['Healthy total',healthy],['Capacity',healthy*40+' / sec',healthy<3?'loss':'good']]
  },
  compare:'Choose ECS for an AWS-managed container scheduler when the team has no Kubernetes requirement. EKS fits an existing Kubernetes deployment. Either can use Fargate for compatible workloads. An image registry stores the package and leaves scheduling to another service.',
  secure:'The task execution role lets ECS perform startup work such as pulling a private image. The task role gives the running application its own AWS permissions. Grant only the required actions to each.',
  cost:'Estimate how many copies run and how long they need capacity. Compare EC2 hosts with Fargate task resources. Include the load balancer, image storage, logging and network charges.',
  test:'The task starts and accepts requests. Its application then gets AccessDenied when reading a syllabus from S3. Which role should you inspect first?',
  choices:[['The task role','The code uses the task role to call S3. Also check the object policy and any required key permissions.'],['The task execution role','The image was already pulled. Application requests normally use the separate task role.'],['A student’s console role','The portal makes the AWS request with its workload credentials. The student should not need console access.']],right:0,
  links:[['ECS services','AmazonECS/latest/developerguide/ecs_services.html'],['Task definitions','AmazonECS/latest/developerguide/task_definitions.html'],['Task role','AmazonECS/latest/developerguide/task-iam-roles.html'],['Execution role','AmazonECS/latest/developerguide/task_execution_IAM_role.html'],['Pricing','https://aws.amazon.com/ecs/pricing/']]
 },
 eks:{
  name:'Amazon EKS',label:'Place Kubernetes pods',chapter:10,lesson:151,
  title:'Why is a fourth copy of the lab app still waiting?',
  need:'The engineering department already uses Kubernetes tools to deploy a coding lab. An instructor requests four copies of the app. The dashboard shows three running and one waiting.',
  intro:'Amazon Elastic Kubernetes Service (EKS) provides a managed Kubernetes control plane. The control plane keeps the desired configuration and coordinates scheduling. A pod groups one or more containers that run together. A node is a machine that can run pods.',
  steps:[
   ['Describe the desired state','A Kubernetes Deployment asks for four replicas of the lab pod. Its controllers work to maintain that number. Each pod specifies how much CPU and memory it requests.'],
   ['Check where a pod fits','The scheduler looks for one eligible node with enough resources for the entire pod. Small amounts of free memory on separate machines cannot be combined to fit one pod.'],
   ['Inspect the waiting pod','Read the scheduling events. If memory is insufficient, supply a suitable node or review the request using measurements. A node autoscaler can help when configured and allowed to provide compatible capacity.']
  ],
  experiment:'Place four lab pods',
  setup:'Each pod requests 2 GiB of memory. The numbers below describe free memory on two eligible EC2 nodes before placement. Assume enough CPU, no placement restrictions, no automatic node scaling and four identical pods.',
  modes:[
   ['4 + 4 GiB','Each node has room for two pods. All four can run.'],
   ['5 + 3 GiB','Eight GiB is available in total, but each node has one unusable GiB left after placing three pods. The fourth pod needs two GiB on the same node.'],
   ['6 + 2 GiB','Three pods fit on the first node and one on the second. Check the effect of losing the larger node before relying on this layout.'],
   ['3 + 3 GiB','Only one pod fits per node. Asking the Deployment for more replicas would create more waiting pods until suitable capacity appears.']
  ],
  metrics:i=>{
   const [a,b]=[[4,4],[5,3],[6,2],[3,3]][i],left=4-Math.floor(a/2)-Math.floor(b/2)
   return [['Node A',Math.floor(a/2)+' pods'],['Node B',Math.floor(b/2)+' pods'],['Unplaced',left,left?'loss':'good'],['Free after placement',(a+b-(4-left)*2)+' GiB']]
  },
  compare:'Keep EKS when the college needs the Kubernetes API and existing deployment tools. ECS may be simpler for a team starting with container images alone. EKS can use Fargate for suitable pods, but workloads requiring a DaemonSet, which runs a helper on each eligible node, need another compute option.',
  secure:'Kubernetes permissions govern cluster actions. AWS permissions govern calls to services such as S3. On supported EC2 nodes, EKS Pod Identity can associate a service account with an IAM role. Give the lab only its own resource permissions.',
  cost:'Consider cluster charges, worker capacity and unused space on nodes. In this model the 5 + 3 layout leaves two GiB free yet cannot place the last pod. Measure placement before buying more hardware.',
  test:'Which pair of free-memory values can place all four 2 GiB pods under these assumptions?',
  choices:[['7 GiB and 1 GiB','Only three fit on the larger node. The other node cannot fit a whole pod.'],['2 GiB and 6 GiB','One pod fits on the first node and three fit on the second.'],['5 GiB and 3 GiB','Two fit on the first node and one on the second. The two remaining fragments cannot be combined.']],right:1,
  links:[['EKS overview','eks/latest/userguide/what-is-eks.html'],['Kubernetes pods','https://kubernetes.io/docs/concepts/workloads/pods/'],['Pod resource requests','https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/'],['EKS Pod Identity','eks/latest/userguide/pod-identities.html'],['Fargate compatibility','eks/latest/userguide/fargate.html'],['Pricing','https://aws.amazon.com/eks/pricing/']]
 },
 fargate:{
  name:'AWS Fargate',label:'Size a container job',chapter:10,lesson:152,
  title:'Does running four jobs at once cost four times as much?',
  need:'Each evening the college generates four independent class reports. The team has container images ready and wants to finish quickly without maintaining virtual servers between runs.',
  intro:'Fargate supplies compute for compatible ECS tasks and EKS pods. The team still defines the work, chooses resources and decides when to run it. In this example ECS starts the report tasks on Fargate.',
  steps:[
   ['Allocate a task size','A virtual CPU (vCPU) measures processing capacity. Memory holds work in progress. Pick a supported combination and test the real report. Too little memory may stop the job. Extra CPU may not help a task waiting for the database.'],
   ['Separate elapsed time from usage','Four identical tasks can run one after another or at the same time. Elapsed time measures how long students wait. The sum of all task durations determines the resource usage in this example.'],
   ['Let completed tasks exit','Write the finished reports to durable storage such as S3. A one-time task can exit when finished. A service configured to maintain four running tasks would keep trying to replace stopped copies.']
  ],
  experiment:'Run four reports',
  setup:'Model four Linux ECS tasks. Each runs once. Assume equal startup times included in the stated billable minutes, enough capacity, and no overlap between sequential runs. Compare CPU and memory usage only. These figures are not dollar prices.',
  modes:[
   ['One at a time','Four ten-minute tasks finish in 40 minutes. Only one runs at any instant.'],
   ['All at once','Four tasks finish together after ten minutes. The total CPU and memory usage is unchanged if each task still takes ten minutes.'],
   ['Double the size','Each task now requests 2 vCPUs and 4 GB but still needs ten minutes. The bigger allocation doubles both resource totals without finishing sooner.'],
   ['Faster large tasks','Suppose testing shows that each larger task finishes in five minutes. Doubling the allocation and halving the duration brings both resource totals back to the starting values.']
  ],
  metrics:i=>{
   const cpu=i>=2?2:1,minutes=i===3?5:10,usage=4*cpu*minutes
   return [['At once',i?4:1],['Elapsed',minutes*(i?1:4)+' min'],['vCPU-minutes',usage],['GB-minutes',usage*2]]
  },
  compare:'Fargate is useful for supported containers when the college wants to avoid managing hosts. Consider EC2 capacity for software that needs host-level control or specific hardware. ECS and EKS are choices for orchestrating the work, while Fargate is a compute choice.',
  secure:'Use the task role for application permissions. Give each report only the data access it needs. Check that the network can reach the image registry, data source and output bucket.',
  cost:'Fargate pricing depends on selected resources and billable time. Account for operating system, architecture, minimum billing duration, additional storage, network traffic and logs. Running everything together can also increase database load.',
  test:'Four tasks each request 1 vCPU for ten minutes. Running them together makes each take 15 minutes because they share a busy database. What is the new total?',
  choices:[['15 vCPU-minutes','That is the elapsed time for the batch. All four tasks use CPU allocation during it.'],['40 vCPU-minutes','That assumes the original ten-minute duration stayed unchanged.'],['60 vCPU-minutes','Four tasks multiplied by one vCPU and 15 minutes gives 60. Shorter elapsed time can coexist with higher aggregate usage.']],right:2,
  links:[['Fargate for ECS','AmazonECS/latest/developerguide/AWS_Fargate.html'],['Task sizes','AmazonECS/latest/developerguide/task-cpu-memory-error.html'],['Fargate for EKS','eks/latest/userguide/fargate.html'],['Pricing','https://aws.amazon.com/fargate/pricing/']]
 },
 eventbridge:{
  name:'Amazon EventBridge',label:'Route an event',chapter:10,lesson:148,
  title:'Which lab requests should reach the safety office?',
  need:'The enrollment portal publishes events about lectures and labs. The registrar wants every new request. The safety office wants only requests for a lab with special equipment.',
  intro:'An event describes something that happened. Amazon EventBridge receives events on a bus and compares each one with rules. A rule contains a pattern and names the destinations, called targets, that should receive a matching event.',
  steps:[
   ['Describe the event','The source is college.portal. The detail-type is AccessRequested. The detail object holds fields such as roomType and specialEquipment. This lets the receiving services inspect the event without calling the portal.'],
   ['Match two rules','The registrar rule requires that source and detail-type. The safety rule requires the same fields plus roomType equal to lab and specialEquipment equal to true. Both rules can match a single event.'],
   ['Check delivery separately','A matching rule tells EventBridge to invoke the target. A failed invocation can be retried when eligible. Configure a dead-letter queue to capture events EventBridge cannot deliver. A rule that never matched does not produce a delivery failure.']
  ],
  experiment:'Publish a request',
  setup:'All four events have the expected source and detail-type. Rules use exact string matches. Assume each matching target accepts its event successfully. Compare which teams receive it.',
  modes:[
   ['Lecture','The registrar receives every request. A lecture does not match the lab condition.'],
   ['Ordinary lab','The room type matches, but the equipment flag is false. The safety rule requires both fields.'],
   ['Special lab','The event satisfies both rules. The registrar and the safety office each receive a copy.'],
   ['Capitalized Lab','A producer sent Lab instead of lab. With an ordinary exact string pattern, the safety rule does not match. Correct the agreed event format or change the pattern deliberately.']
  ],
  metrics:i=>[['roomType',['lecture','lab','lab','Lab'][i]],['Equipment',i<2?'false':'true'],['Registrar','Matched','good'],['Safety',i===2?'Matched':'No match',i===2?'good':i===3?'loss':'']],
  compare:'Use an event bus when many event sources and targets need routing by event fields. SNS can also distribute messages with subscription filters. SQS holds work until a worker takes it. Step Functions can remember the current approval stage after a rule starts a workflow.',
  secure:'Restrict who can publish to the bus and which target the rule may invoke. Send a request ID instead of full student records. A matching field alone cannot establish that a sender was authorized.',
  cost:'Estimate custom event volume and payload size. Include downstream invocations and any configured archive or replay. A rule that republishes its own matching event can cause a costly loop.',
  test:'A special lab request reached the registrar, but the safety rule matched zero events. Which check comes first?',
  choices:[['Increase the retry period','Retries help after a target delivery attempt. Here the pattern never selected the event.'],['Add more safety workers','Extra consumers cannot retrieve an event that was never routed to their queue.'],['Compare a sample event with the rule pattern','Inspect field names, nesting, types and capitalization. Test the pattern before investigating the target.']],right:2,
  links:[['Event patterns','eventbridge/latest/userguide/eb-event-patterns.html'],['Matching rules','eventbridge/latest/userguide/eb-create-pattern.html'],['Retries','eventbridge/latest/userguide/eb-rule-retry-policy.html'],['Dead-letter queues','eventbridge/latest/userguide/eb-rule-dlq.html'],['Target access','eventbridge/latest/userguide/eb-use-resource-based.html'],['Pricing','https://aws.amazon.com/eventbridge/pricing/']]
 },
 stepfunctions:{
  name:'Step Functions',label:'Wait for approval',chapter:10,lesson:149,
  title:'How can a request wait two days for a professor?',
  need:'The safety office needs a professor to approve a special lab booking. Hold a place for up to 48 hours. Confirm it on approval and release it on rejection or timeout.',
  intro:'AWS Step Functions coordinates a series of steps called a state machine. Each run is an execution. A Standard workflow can remember the current step while waiting for an external response. The application does not have to keep a server busy checking for a reply.',
  steps:[
   ['Create a temporary hold','Reserve the place under a unique booking ID. Retrying the same request should find the existing hold. Record the hold separately from a confirmed booking.'],
   ['Wait for an authenticated decision','A callback task supplies a task token to a trusted backend. The professor signs in to approve or reject. The backend checks their authority, then returns the decision with the token. Configure the task timeout for 48 hours.'],
   ['Choose the next action','A Choice state examines the returned decision. Approval confirms the hold. Rejection runs a release task. A Catch path handles timeout by calling the same release task. Design cleanup explicitly because earlier database changes remain until the app changes them.']
  ],
  experiment:'Follow one booking',
  setup:'Assume one hold was saved. The approval deadline starts when the callback task begins. The release and confirmation tasks succeed in this model. Each option is a separate execution.',
  modes:[
   ['No reply at 24 h','The Standard execution is still waiting. The hold has not been converted to an enrollment.'],
   ['Approve at 30 h','The backend reports approval before the deadline. The Choice state selects confirmation and the app converts the hold to a booking.'],
   ['Reject at 30 h','The callback reports a valid negative decision. The workflow follows the rejection branch and releases the seat.'],
   ['No reply at 48 h','The callback task times out. The configured error handler runs the release step. A late response must not confirm an expired hold.']
  ],
  metrics:i=>[['Decision',['Pending','Approved','Rejected','Timed out'][i]],['Path',['Waiting','Confirm','Release','Catch → release'][i]],['Place',['Held','Booked','Available','Available'][i]]],
  compare:'Standard workflows support this long wait and callback. Express workflows run for up to five minutes and do not support the wait-for-task-token pattern. EventBridge can start the workflow, while Step Functions tracks the dependent steps and decision.',
  secure:'Keep task tokens out of public links and logs. Use a trusted backend in the same AWS account to return the token. Give the workflow execution role access only to the services and resources required by its tasks.',
  cost:'Standard workflows are priced by state transitions. A callback avoids repeated polling steps. Count retries, release paths and separate service calls. A booking that waits two days does not require a function to run for two days.',
  test:'The hold was written successfully. The callback now times out. What ensures the place becomes available?',
  choices:[['Route the timeout to a safe release task','The workflow must explicitly reverse the hold. Make the release safe to retry and check that the hold still belongs to that booking.'],['Assume a timeout rolls back all earlier work','The earlier write is a separate committed operation. A failed step does not automatically undo it.'],['Restart the whole booking with a new ID','A new ID can create a second hold and leave the original one behind.']],right:0,
  links:[['Workflow types','step-functions/latest/dg/choosing-workflow-type.html'],['Callback tasks','step-functions/latest/dg/connect-to-resource.html'],['Error handling','step-functions/latest/dg/concepts-error-handling.html'],['Execution roles','step-functions/latest/dg/procedure-create-iam-role.html'],['Pricing','https://aws.amazon.com/step-functions/pricing/']]
 },
 kinesis:{
  name:'Kinesis Data Streams',label:'Replay readings',chapter:11,lesson:154,
  title:'Can the reporting team read yesterday’s events again?',
  need:'Lab sensors send temperature readings. A safety program checks them immediately. A reporting program processes the same data later. Someone discovers a bug in the report after the safety program has already read every record.',
  intro:'Amazon Kinesis Data Streams keeps a sequence of records for a configured time. A producer writes a record. Each consumer application can read at its own pace and track its position. Reading a record leaves it available to other consumers until it expires.',
  steps:[
   ['Choose how to group records','Give each sensor a stable device ID and use it as the partition key. Kinesis uses the key to choose a shard, a unit of the stream. Records have a sequence within a shard. There is no single ordering across all shards.'],
   ['Track each reader','The safety application and the reporting application each save a checkpoint, a record of progress. A restarted consumer can resume from its checkpoint. Use a stable event ID to handle repeated processing.'],
   ['Plan the replay window','When a report is wrong, start a corrected consumer at an earlier retained position. Give it time to catch up before older records expire. If the data has already expired, a separate archive may be the only remaining source.']
  ],
  experiment:'Rebuild a daily report',
  setup:'The oldest required record arrived 30 hours ago. Compare retention policies in force before it arrived. Assume the reporting team can start reading immediately and that the alerting application is already up to date.',
  modes:[
   ['24 hours','The oldest six hours of required records have aged out of this stream. Reading from the earliest available position cannot recreate them.'],
   ['48 hours','The oldest required record is still available. In this model it has 18 hours left until expiration. Start the corrected consumer promptly.'],
   ['Extend too late','The team increases retention from 24 to 48 hours only after the required records expire. The longer window protects remaining records but cannot recover the missing hours.'],
   ['Use an archive','The stream retained 24 hours, but a complete S3 archive was verified. Rebuild the older portion from the archive and reconcile the overlap using event IDs.']
  ],
  metrics:i=>[['Stream setting',i===0||i===3?'24 hours':'48 hours'],['Oldest record',i===1?'In stream':'Expired'],['Full rebuild',['Incomplete','From stream','Incomplete','With archive'][i],i===1||i===3?'good':'loss']],
  compare:'Use Kinesis Data Streams for independent consumers and replay. For a job that one worker should finish and remove, consider SQS. For managed delivery of the stream to an S3 archive, attach Amazon Data Firehose as a consumer.',
  secure:'Grant sensors or their ingestion service write access to the intended stream. Give each consumer only the read and checkpoint permissions it needs. Use anonymous device IDs when the reports do not require student information.',
  cost:'Compare on-demand and provisioned capacity using the expected read and write traffic. Retention beyond 24 hours adds charges. Watch for one busy sensor overloading a shard even when the rest of the stream has capacity.',
  test:'The safety consumer has processed a record that arrived ten minutes ago. Can a new reporting consumer read it under a 24-hour retention setting?',
  choices:[['No, the first reader removed it','A stream read leaves retained records available to other consumers.'],['Yes, if it starts at a position that includes the record','The reporting consumer needs read access and a suitable starting position. Starting with only new arrivals would miss it.'],['Only if the sensor sends it again','Republishing creates another record and can double-count the reading.']],right:1,
  links:[['Streams and shards','streams/latest/dev/key-concepts.html'],['Retention','streams/latest/dev/kinesis-extended-retention.html'],['Duplicate processing','streams/latest/dev/kinesis-record-processor-duplicates.html'],['Access controls','streams/latest/dev/controlling-access.html'],['Pricing','https://aws.amazon.com/kinesis/data-streams/pricing/']]
 },
 firehose:{
  name:'Amazon Data Firehose',label:'Archive readings',chapter:11,lesson:155,
  title:'Why is the latest reading missing from S3?',
  need:'A safety alert appears within seconds, but the latest file in the reporting bucket still contains only earlier readings. The team wonders whether the new reading was lost.',
  intro:'Amazon Data Firehose delivers streaming records to destinations such as S3. It can take records directly from a producer or read from Kinesis Data Streams. For S3 delivery, it usually groups records in a buffer before writing an object.',
  steps:[
   ['Separate urgent and delayed work','The safety program reads directly from Kinesis Data Streams. Firehose reads the same stream independently and delivers records to an S3 archive. The alert does not have to wait for a file.'],
   ['Compare size and time','A size hint asks Firehose to collect a certain amount of data. An interval hint asks it to flush after a period. The first threshold reached gives a useful estimate. AWS treats the settings as hints and actual delivery can differ.'],
   ['Check the delivery path','If files are consistently late, compare incoming records with successful deliveries, inspect freshness and errors, and check destination permissions. A missing object at a single instant is insufficient evidence of permanent loss.']
  ],
  experiment:'Estimate the first batch',
  setup:'Use a 5 MiB size hint and a 60-second interval hint. MiB means mebibytes. Start the timer with the first data in an empty buffer. Assume constant input, one buffer and no transformation, retries or network delay. These estimates are not delivery guarantees.',
  modes:[
   ['1 MiB per second','The buffer reaches 5 MiB in about five seconds. The size hint wins.'],
   ['0.1 MiB per second','At a tenth of a MiB per second the size hint is reached after about 50 seconds, still before the time hint.'],
   ['0.05 MiB per second','The size hint would take 100 seconds. At 60 seconds the buffer contains about 3 MiB, so the interval wins.'],
   ['Shorter interval','Keep the slow input but reduce the interval hint to 20 seconds. The estimated batch is only 1 MiB. More frequent batches may create more small files.']
  ],
  metrics:i=>{
   const rate=[1,0.1,0.05,0.05][i],interval=i===3?20:60,seconds=Math.min(5/rate,interval)
   return [['Interval',interval+' s'],['First hint',seconds===interval?'Time':'Size'],['Estimate',seconds+' s'],['Batch',Number((seconds*rate).toFixed(2))+' MiB']]
  },
  compare:'Choose Firehose for managed delivery to a supported destination. Choose Kinesis Data Streams when applications need their own positions and replay. Combining them lets analytics receive files while a separate consumer watches live events.',
  secure:'Scope the delivery role to the intended source, destination bucket and prefix. Include the permissions required for any configured encryption key. Limit who can read the delivered objects and error records.',
  cost:'Estimate data ingested and any optional transformation, format conversion and destination charges. More small objects can increase S3 request volume and complicate later queries. Match the buffering choice to the reporting deadline.',
  test:'The safety team needs to react to readings in seconds, while analysts need files once a day. Which design keeps the urgent path independent of S3 delivery?',
  choices:[['Wait for a nightly query over archived objects','A daily schedule cannot provide a prompt response to each new reading.'],['Assume the buffer interval is a hard deadline','The interval is a hint. Processing and delivery can take longer.'],['Use a live stream consumer and a separate Firehose archive','The safety program processes stream records directly. The archive can batch records independently. Measure end-to-end alert latency under load.']],right:2,
  links:[['Firehose overview','firehose/latest/dev/what-is-this-service.html'],['Kinesis source','firehose/latest/dev/writing-with-kinesis-streams.html'],['Buffering hints','firehose/latest/APIReference/API_BufferingHints.html'],['Delivery behavior','firehose/latest/dev/basic-deliver.html'],['Access controls','firehose/latest/dev/controlling-access.html'],['Pricing','https://aws.amazon.com/firehose/pricing/']]
 }
}

// Three independent requirements change a single proposed college lab architecture.
const labDecisions=[
 {
  title:'Run the booking website',keys:['ecs','eks','fargate'],
  prompt:'The portal is packaged in a container. The team wants to avoid managing servers. Does it rely on the Kubernetes API?',
  options:[
   ['No Kubernetes requirement','ECS on Fargate','An ECS service maintains the requested number of tasks. Fargate supplies the compute for each compatible task. Save bookings outside the replaceable containers.'],
   ['Existing Kubernetes tools','EKS on Fargate','Keep the existing Kubernetes Deployment on EKS. Compatible pods can use Fargate. Confirm that the application meets the platform restrictions before moving it.'],
   ['Kubernetes with a node agent','EKS with EC2 nodes','The lab needs a DaemonSet on each node. Use compatible worker nodes such as an EC2 managed node group. This host requirement takes priority over the preference for Fargate.']
  ]
 },
 {
  title:'Handle a booking request',keys:['eventbridge','stepfunctions'],
  prompt:'The portal saves the request and publishes an event. Does the safety office need to approve access before the college confirms the place?',
  options:[
   ['Notify teams only','EventBridge rules','Route the saved event independently to the registrar and any relevant teams. No coordinator has to remember an outstanding decision.'],
   ['Approval within 48 hours','EventBridge → Step Functions','Match special lab requests on the bus and start a Standard workflow. Hold the place, wait for a verified callback, then either confirm it or release it. Protect the hold against duplicate events.']
  ]
 },
 {
  title:'Collect sensor readings',keys:['kinesis','firehose'],
  prompt:'Operations needs an S3 archive. Does another application also need to read and replay the original stream?',
  options:[
   ['Daily archive only','Data Firehose → S3','Producers can send readings directly to Firehose. It groups records and delivers files for reporting. Check delivery failures and data freshness.'],
   ['Alerts and 30-hour replay','Kinesis Data Streams → two consumers','Set retention above the replay requirement, for example 48 hours. A live application reads the stream for alerts. Firehose independently delivers batches to S3. Measure alert latency and test recovery before the retention window closes.']
  ]
 }
]
function labPlanLink(selections){
 return '#services/lab/'+selections.join('')
}
function labPlanSelections(){
 const raw=location.hash.split('/')[2]||''
 return labDecisions.map((row,i)=>row.options[Number(raw[i])]?Number(raw[i]):0)
}
function labPlanPage(){
 const selections=labPlanSelections()
 return `<div class="explain"><a class="textlink row" href="#services">${icon('left')} Interactive examples</a>
 <h1>Design the college lab</h1><p class="lead">Choose the requirements for one lab. Predict which services you need before changing a choice. Each section shows one design that fits.</p>
 ${labDecisions.map(({title,keys,prompt,options},n)=>{
 const active=selections[n]
 return `<section class="panel section"><div class="cap">Decision ${n+1} of 3</div><h2>${title}</h2><p>${prompt}</p>
 <div class="row wraprow service-actions" role="group" aria-label="${title}">${options.map(([label],i)=>`<button class="btn" data-act="labplan:${n}-${i}" aria-pressed="${active===i}">${label}</button>`).join('')}</div>
 <div class="tip" role="status" aria-atomic="true">${labDecisionText(n,active)}</div>
 <div class="row wraprow small">${keys.map(k=>`<a class="textlink" href="#services/${k}/${selections.join('')}">${serviceLessons[k].name} →</a>`).join('')}</div></section>`
 }).join('')}
 <h3 class="section">Test your design</h3>
 <p>The archive destination is temporarily unavailable. Which parts of your lab can still work?</p>
 <details><summary>Compare your reasoning</summary><p>The booking app and approval process should not depend on a successful archive write. With separate stream consumers, the alerting app can keep reading while delivery to S3 is delayed. Check delivery retries and retained data before assuming that every reading can be recovered. With direct delivery alone, this design has no independent live alerting path.</p></details>
 <div class="line wide wraprow"><a class="textlink" href="#path">Learning path</a><a class="btn" href="#cases/11">Chapter 12 cases →</a></div></div>`
}
function labDecisionText(n,i){
 const [,design,why]=labDecisions[n].options[i]
 return '<strong>'+design+'</strong><p>'+why+'</p>'
}
function changeLabPlan(b,selection){
 const [n,i]=selection.split('-').map(Number),values=labPlanSelections()
 values[n]=i
 history.replaceState(null,'',labPlanLink(values))
 for(const el of b.parentElement.children)el.setAttribute('aria-pressed',String(el===b))
 b.closest('section').querySelector('[role="status"]').innerHTML=labDecisionText(n,i)
 for(const link of main.querySelectorAll('section a[href^="#services/"]')){
  link.hash=link.hash.split('/').slice(0,2).join('/')+'/'+values.join('')
 }
}
