// Three original checks per chapter, ordered by difficulty. The first lesson ID
// is the stable question key and supplies the main exam task. + marks a correct option.
const levelRows=`
0|A publisher stores all of its data in one AWS Region. What does choosing a second Availability Zone in that Region give it?|+A separate location for running another copy~Different zones isolate infrastructure failures within the same Region.|A copy of every record by default~The publisher still needs to configure replication for the storage it uses.|A second geographic Region for recovery~Both locations are in the same Region.
7|A translation site promises 99.95% availability over a 30-day month. It has already been unavailable for 15 minutes. With no exclusions, how much more downtime can it afford?|+6.6 minutes~There are 43,200 minutes in 30 days. The allowed fraction is 0.0005, so 21.6 minutes are available in total. Subtract 15.|21.6 minutes~That is the whole month’s allowance before the first outage.|28.2 minutes~That uses the larger allowance for 99.9% availability.|0.6 minutes~The monthly allowance is 21.6 minutes. Subtract the full outage once.
6,0,5|An event site must immediately serve 150 requests per second after either of two zones fails. Each server handles 50. A shared store already survives a zone failure, but shopping baskets live in server memory. A healthy server can receive any request. Which two changes meet both the traffic and basket requirements?|+Keep three running servers in each zone~The remaining three can serve 150 requests per second without waiting for replacements.|+Store each basket in the shared store~A surviving server can resume the basket with its identifier.|Keep two running servers in each zone~Two surviving servers can serve only 100 requests per second.|Keep each basket on its original server~The basket disappears with its server, even if a client usually returns to the same place.|Start the extra servers after detecting a failure~Startup time breaks the immediate capacity requirement.

18|A photo processor on EC2 needs temporary AWS credentials that refresh without a person editing files. What supplies them to the application?|+An IAM role through an instance profile~EC2 makes temporary role credentials available to the application. An AWS SDK can refresh them.|An IAM group for the project~Groups organize permissions for IAM users. A running EC2 instance needs a role.|A policy attached to the photo bucket~The bucket policy controls access to objects. It does not issue session credentials.
24,17|A role policy allows reading and deleting invoices. Its permissions boundary allows reading and uploading invoices. There are no other grants or explicit denies. Which operations does the role have?|+Read only~Reading is the only operation present on both lists.|Read and delete~Deleting is outside the boundary.|Read and upload~A boundary cannot grant the missing upload permission.|Read, upload and delete~Combining both lists as a union gives the role too much access.
19,20|An analyst role in account A must assume an existing audit role in account B. The audit role already permits the required audit actions. No trust or assumption grant exists yet. Which two permissions let the analyst obtain that session without sharing credentials?|+Allow the analyst role to call sts:AssumeRole on the audit role~The identity in A needs permission to request that specific role in B.|+Trust the analyst role in the audit role’s trust policy~The target role in B must accept that caller.|Grant the audit role access to more reports~That changes what the session could read after assumption.|Trust the audit role in the analyst role’s trust policy~This reverses the direction of delegation.|Allow the analyst to pass the audit role to an AWS service~Passing a role to a service cannot create the analyst’s cross-account session.

28|A recording is encrypted at rest in S3. An authorized application downloads it for playback. Which protection does encryption at rest provide?|+It protects the stored bytes~S3 decrypts data for an authorized request. The application must protect what it receives.|It checks the listener’s subscription~The application must still verify who may play the recording.|It secures every connection after download~Each network connection requires its own transport protection.
32|A browser uses HTTPS to reach an Application Load Balancer. The balancer forwards HTTP requests to private web servers. A policy requires encryption on both connections. What is missing?|+An HTTPS target group with TLS enabled on the servers~The balancer starts another connection to the target. Encrypt that second connection too.|A longer-lived certificate on the public listener~Certificate lifetime affects the browser connection only.|Encryption on the servers’ storage volumes~This protects saved data. The network connection is still HTTP.|An inbound rule limited to the load balancer~That limits who can connect but leaves the target traffic unencrypted.
33,16,18|An EC2 reporting service uses a database password. Security wants automatic rotation and limits each application to its own password. A compatible rotation integration and network access are available. Which two changes avoid rebuilding the server image at every rotation?|+Store the password in Secrets Manager and configure rotation~The integration changes the database credential and updates the managed secret.|+Let the instance role read the designated secret and refresh cached credentials~The app retrieves the current value with limited permissions and can recover when a cached password expires.|Rotate only the encryption key protecting the current password~Changing the encryption key leaves the database password unchanged.|Allow the role to read every secret in the account~The reporting application should have access only to its own secret.|Copy the current password into the machine image~Replacement hosts would start with an outdated value after rotation.

48|A security group allows a web server to receive HTTPS requests. How does it treat replies to those allowed connections?|+It tracks the connection and allows the replies~A security group is stateful. Other controls along the path can still block a reply.|It requires a new rule for each reply port~That is the type of separate return-path check a stateless network ACL needs.|It allows all future requests from that address~Connection tracking applies to the existing conversation.
43|A team needs 27 assignable IPv4 addresses in a standard AWS subnet. Use the usual five reserved addresses. What is the smallest subnet that fits?|+A /27~Five host bits give 32 addresses. Subtracting five leaves exactly 27.|A /28~Sixteen addresses leave eleven assignable.|A /26~It provides 59 assignable addresses but is larger than necessary.|A /29~Eight addresses would be insufficient even before reservations. It is also below the standard IPv4 subnet size range.
52,44|Workers in two private subnets send same-Region S3 traffic through a paid NAT gateway. Each subnet uses a different route table. They still need NAT for an external supplier. Policies already permit the S3 operations. Which two changes remove the S3 portion of NAT processing without losing supplier access?|+Create an S3 gateway endpoint in the VPC~It provides a route to the regional S3 service without sending that traffic through NAT.|+Associate the endpoint with both tables and keep their default routes~The more specific S3 routes win. The supplier still uses the default NAT path.|Remove the default route from both private subnets~The external supplier would lose its path.|Associate the endpoint only with the NAT gateway’s subnet~The private subnets choose the next hop using their own tables.|Add a second NAT gateway for the second subnet~This may change cross-zone traffic, but S3 bytes would still incur NAT processing charges.

60|A fleet uses a launch template. What does creating a new template version provide?|+A new set of launch settings for future instances~The group must use that version for new launches. Existing instances need a rollout to change.|An immediate operating system update across the fleet~Saving a version does not alter running machines.|A new minimum number of healthy instances~The scaling group holds its capacity settings.
62|A request processor has six identical servers averaging 40% CPU. Work spreads evenly and rises by 50%. What is the minimum number of servers needed to keep average CPU at or below 45% under the same efficiency?|+Eight~Six times 0.40 times 1.5 gives 3.6 servers of CPU work. Divide by 0.45 to get eight.|Six~The original fleet would average 60% after the increase.|Seven~3.6 divided by seven is about 51%, above target.|Nine~Nine handles the increase but eight is sufficient for the stated target.
63,62|An Application Load Balancer distributes similar requests across an Auto Scaling group. At 09:00 every Monday demand rises from two to eight servers’ worth of work. New servers take six minutes to become ready. Unpredictable bursts sometimes require twelve servers. The maximum is twenty. Which two controls provide a ready baseline at opening and adapt to extra demand?|+Schedule the minimum and desired capacity of eight before 08:54~This leaves time to launch and check the scheduled baseline. Schedule a return to the normal floor later.|+Track average requests per healthy target for extra scaling~The metric rises with load and falls when new targets share the work.|Wait until 09:00 to launch the first six additional servers~Customers would arrive before the servers were ready.|Set the maximum group size to eight every Monday~This prevents scaling to twelve during the largest bursts.|Use the total request count as a target that adding servers should lower~Adding servers divides work per server but does not reduce the total requests arriving.

72|A reporter deletes a document from a versioned S3 bucket without specifying a version ID. The latest entry becomes a delete marker. What happened to the earlier version?|+It remains stored under its version ID~The marker hides the object from ordinary reads. An authorized reader can still retrieve the earlier version.|S3 erased all of its stored data immediately~A normal delete in this versioned bucket adds a marker instead.|S3 moved it to an archive storage class~Changing storage class is a separate lifecycle decision.
73|A versioned bucket receives a new 8 GB export under the same key every day. It retains one current copy and exactly six noncurrent copies. Ignoring metadata, how much object data is stored after the policy has settled?|+56 GB~One current plus six previous versions means seven complete 8 GB objects.|8 GB~Older versions still consume storage.|48 GB~That counts the six noncurrent copies only.|64 GB~The stated policy retains seven complete versions, not eight.
74,73,76|A studio stores unique multi-gigabyte recordings in a versioned S3 bucket for at least a year. After 45 days it is seldom watched but must remain accessible in milliseconds and tolerate loss of an Availability Zone. Old versions must be kept for 90 days after replacement and then become eligible for automatic removal. Which two lifecycle actions meet the requirements at lower storage cost than keeping everything in Standard?|+Transition eligible current objects to S3 Standard-IA after 45 days~It keeps multi-zone protection and immediate access for infrequently read footage. Check retrieval costs against actual usage.|+Expire noncurrent versions after 90 noncurrent days~That measures retention from replacement while preserving the current footage.|Transition all current objects to S3 One Zone-IA~One zone cannot satisfy the required zone-loss tolerance.|Transition current objects to S3 Glacier Deep Archive~Restoration is required before use, which misses the playback latency requirement.|Expire the current key 90 days after creation~This measures the wrong clock and can hide footage that is still current.

84|An EC2 instance needs a persistent disk it can format and mount like a local drive. Which resource provides that interface?|+An EBS volume in the instance’s zone~EBS provides block storage that the operating system can format.|An S3 object with the instance name~A named object is read and written through object operations.|An instance store volume for temporary files~Instance store is local, but data can be lost when the instance stops.
87|A volume receives 3,072 operations every second, each moving 32 KiB. Assuming no overhead, what throughput must both the volume and its instance support?|+96 MiB/s~3,072 times 32 is 98,304 KiB per second. Divide by 1,024 to get 96 MiB/s.|32 MiB/s~32 KiB is the size of one operation. It needs multiplying by the operation rate.|3 MiB/s~This ignores the 32 KiB moved by each operation.|384 MiB/s~That would require 128 KiB operations at the same rate.
91,92|Linux rendering workers in two zones must share one writable directory using standard file operations. The service must survive a zone failure. Each project must see its own directory through a distinct mount entry point that enforces a project identity. Which two choices fit?|+Use Regional EFS with a mount target in each worker zone~The shared regional file system remains available to workers in a surviving zone.|+Use an EFS access point per project and restrict mounts to the assigned access point~An access point can set a root directory and operating system identity. Authorization must prevent bypassing it.|Attach one EBS volume to all the workers across both zones~The volume belongs to one zone and cannot be attached this way across zones.|Use EFS One Zone and add mount targets in both zones~A One Zone file system cannot provide the required multi-zone storage.|Give all projects one unrestricted mount and separate folder names~Directory names alone do not enforce the project identity or prevent bypass.

100|A database uses an RDS Multi-AZ DB instance deployment with one standby. What is the standby’s main job?|+Take over when the primary fails~RDS maintains a synchronous standby for availability in this deployment.|Serve half of the reporting queries~The single standby is reserved for failover.|Keep yesterday’s data safe from accidental changes~A bad write can replicate. Historical recovery needs a backup or point-in-time restore.
101|At 14:00:00 a writer commits a shipping address. A replica has applied changes only through 13:59:57. A customer immediately checks the new address. Where should that request go?|+The writer that committed the update~It has the committed change. The replica can still be three seconds behind.|The replica with the fewest connections~Spare capacity says nothing about whether the change has arrived.|A random database reader~The selected reader might still be behind.|A new snapshot of the reporting replica~A copy of lagging state may still show the earlier address.
107,108,100|A booking site uses a supported RDS DB instance. Short, reusable client sessions exhaust the connection limit during rush hour. Staff sometimes discover a mistaken deletion two days later and need a separate copy from just before it happened. Which two changes prepare for both problems?|+Pool short application sessions through RDS Proxy~Eligible sessions can reuse database connections. The proxy reduces the number of connections the database must keep open.|+Enable automated backups with seven days of retention and rehearse a point-in-time restore~Choose a restorable time before the deletion. The restore creates a separate instance so staff can compare and recover the missing rows.|Fail over to the Multi-AZ standby after a deletion~The standby also receives committed changes, including the deletion.|Take a manual snapshot only when the mistake is discovered~A snapshot at discovery captures the database after the rows disappeared.|Raise the number of simultaneous clients without changing how they connect~More direct clients put additional pressure on the same connection limit.

112|A DynamoDB table uses a partition key and a sort key. Which values together identify exactly one item in that table?|+Both parts of its primary key~Items may share the partition value. The sort value distinguishes items within it.|Only the partition key~Several items can belong to one partition key value.|Only the sort key~The same sort value can appear under several partition values.
116|Each second a table receives 60 individual strongly consistent GetItem reads of 5 KiB each. The application can tolerate eventually consistent reads. With the same items and rate, how many read capacity units per second would eventual reads require?|+60~Each 5 KiB item rounds to two 4 KiB blocks. An eventual read costs half the corresponding strong read, or one unit per request.|30~That assumes each item fits into one 4 KiB block.|75~Rounding the whole second’s bytes together misprices individual operations.|120~This is the original strongly consistent demand.
119,120|A game awards one prize per account per round. The balance and the prize record are different items in the same Region. Two workers may retry the same award. Both changes must succeed together and a retry must never credit the prize twice. Which two choices meet these constraints?|+Write the prize and increment the balance in one DynamoDB transaction~The transaction makes the two changes succeed or fail together.|+Use the account and round as a stable award key and require the prize record to be absent~A second submission cannot create the same award. Check the existing record to resolve an uncertain response.|Give each retry a new random award key~That makes a repeated award look like a new one.|Read the prize record strongly and then issue two independent writes~Two workers can both pass the read before either writes. The updates can also fail separately.|Delete each prize record as soon as the user views it~Removing the record removes the durable evidence needed to reject a late retry.

126|A store uses one HTTPS hostname. Requests for /images and /orders must reach different backends. What can make this choice for each request?|+An Application Load Balancer listener rule~After TLS termination the rule can inspect the HTTP path and choose a target group.|A Route 53 weighted record~DNS sees a name lookup before the browser sends the path.|A Network Load Balancer TCP listener~Routing TCP connections alone does not inspect HTTP paths.
138,136|A store serves one product photo in three sizes and two formats. All six combinations are requested equally. A CloudFront cache policy includes both size and format, plus a campaign parameter with four possible values that never changes the photo. Every combination occurs. How many distinct cache entries could this path need at one location before and after removing the campaign parameter from the key?|+24 before, 6 after~The original key has 3 × 2 × 4 variants. Removing campaign leaves 3 × 2 variants and still distinguishes every photo.|9 before, 5 after~Additions count individual settings. Each size can pair with each format and campaign, so multiply the counts.|6 before, 6 after~Identical image bytes can occupy several entries when the cache key varies by campaign.|24 before, 1 after~Removing campaign still leaves size and format. A single entry could deliver the wrong image.
137,77,138|A public image gallery uses CloudFront with an S3 bucket origin and a standard S3 endpoint. Direct anonymous S3 access must fail. The gallery must continue serving images through one approved distribution. Which two controls work together?|+Configure signed origin requests using CloudFront origin access control~CloudFront can authenticate reads from this supported S3 origin.|+Keep the bucket private and allow CloudFront reads only from the approved distribution~A bucket policy scoped to the distribution prevents a broad public read grant.|Use the public S3 website endpoint with origin access control~Website endpoints use a custom origin and do not support that signing mechanism.|Give everyone read access and use unpredictable object names~Anyone with a name could bypass CloudFront.|Add a viewer cache policy that excludes query strings~The cache key cannot enforce access to the underlying S3 bucket.

143|A warehouse puts a packing job on a standard SQS queue. What should the worker assume about delivery?|+The same job can be delivered again~A standard queue provides at-least-once delivery. The worker must handle a repeated job safely.|Receiving the message permanently removes it~Receiving generally hides it temporarily. The consumer must delete it after processing.|Every worker receives its own copy of every job~Workers sharing one queue compete for work. Separate subscriptions support independent consumers.
141|A receipt function gets 240 requests per second. Each invocation lasts 250 milliseconds on average. A database change doubles that average to 500 milliseconds. About how many concurrent invocations would sustain the new steady load?|+120~Multiply 240 requests per second by 0.5 seconds. This estimates average concurrency and leaves no allowance for bursts.|60~That was the overlap at 250 milliseconds.|240~That would be the average overlap for one-second invocations.|480~The duration doubled from a quarter second to half a second, not to two seconds.
147,143,144|A publisher sends one event per magazine issue. Search indexing and subscriber notifications must each process every event independently. Either service may stop for six hours. A retry must not send a second notification for the same issue and subscriber. Which two design choices fit?|+Subscribe a separate SQS queue for each service to one SNS topic and retain events beyond the outage~Each service can drain its own backlog without taking work from the other.|+Use a stable issue and subscriber ID with a delivery provider that suppresses duplicate requests throughout the retry window~A crash after delivery can cause a repeat attempt. The provider can recognize the same operation.|Have indexing and notification workers share a single standard queue~A worker can consume the event before the other service sees it.|Increase the visibility timeout to six hours as the only duplicate control~A timeout changes when another attempt can start but cannot make an external delivery atomic.|Delete each message before contacting the notification provider~A crash between deletion and delivery could permanently lose the notification.

159|An analytics team registers an S3 dataset in the Glue Data Catalog. What does the catalog entry primarily describe?|+The column definitions and file locations~Query engines use this metadata to interpret the files in storage.|A second full copy of the raw dataset~Registering metadata alone does not duplicate the files.|The result of every future SQL query~A query engine still has to evaluate each request.
163|A log archive stores 40 GB per day for 30 days. Each day is a separate partition. An Athena query selects three days using the partition key and reads columns representing one quarter of those bytes in Parquet. Ignoring overhead, what is the expected scan?|+30 GB~Three times 40 GB gives 120 GB of selected partitions. A quarter of that is 30 GB.|120 GB~That is the size of all columns for the three selected days.|300 GB~This applies the column reduction but reads all thirty days.|1,200 GB~This assumes neither date nor column selection saves any reads.
154,157|All buses in a city send readings to a Kinesis data stream using the city name as the partition key. One shard is overloaded while others are idle. Each bus sends a small, similar volume. The city needs totals per bus for fixed five-minute intervals based on when each reading was taken. Records can arrive up to two minutes late. Which two changes address both requirements?|+Use the bus ID as the stream partition key~Many distinct bus IDs let the stream spread writes across shards while keeping a given bus on one shard at a time. Check the resulting load distribution.|+Group by bus in Flink and use five-minute event-time windows with a delay allowance for late readings~Event time uses the reading timestamp. Allow for the two-minute delay before finalizing each total so a late reading still counts in its original interval.|Keep one city key and add more shards alone~A single partition key still routes to one shard at a time, leaving the same concentration of writes.|Use the time each reading reaches the processor to determine its window~A reading taken at 10:04 and received at 10:06 would count toward the wrong interval.|Calculate one five-minute total for the city and divide by the number of buses~An average loses the actual values for individual buses.

168|A library promises to lose at most ten minutes of saved work following an outage. Which objective describes that promise?|+Recovery point objective~RPO measures how far back the restored data may be relative to failure.|Recovery time objective~RTO describes the allowed time to restore service.|Monthly availability percentage~An uptime ratio does not measure how recent a restored record is.
170,171|A recovery site continuously replicates data to a running database. The application must be deployed and started before it can serve a single user. Which strategy best describes the existing site?|+Pilot light~Core data services are running. The application tier still needs activation before accepting traffic.|Warm standby~A reduced but functioning application would already be running.|Active-active~Both sites would be actively serving requests.|Backup and restore only~Continuous operation of the core recovery components goes beyond keeping only backup files.
171,168|A billing platform must recover within 20 minutes and lose at most three minutes of data. Recovery stages are sequential. Detection and routing together take six minutes. A cold application launch takes 22 minutes, while expanding a running small deployment takes eight. Backup snapshots are hourly. Which two changes satisfy both targets in this drill?|+Keep a reduced working site and expand it on failure~Six plus eight is fourteen minutes. Starting cold would take twenty-eight minutes.|+Maintain an isolated recovery copy that stays within two minutes of the writer and monitor lag~A tested two-minute gap fits the three-minute data objective.|Launch from a machine image only after the outage~The measured cold path already exceeds the recovery deadline.|Keep the hourly snapshots for twice as long~Longer retention does not shorten the gap between snapshots.|Add a second DNS record but keep the recovery application powered off~The site still requires the same slow cold launch.

182|Network A peers with B. B also peers with C. All address ranges are distinct. What does this mean for A reaching C through the two peering connections alone?|+A still lacks a direct or transit connection to C~VPC peering cannot carry traffic through an intermediate peer.|B automatically becomes a transit router~The second peering connection cannot provide transit for the first.|A route pointing at the A-to-B peering connection is sufficient~A route cannot add transit capability to the peering service.
184|Several partner VPCs have overlapping private addresses. Each partner must privately reach only one supported TCP service. The provider can place it behind a Network Load Balancer. Which approach avoids merging the networks?|+Publish a PrivateLink endpoint service for partners~Partners use interface endpoints in their own networks. The provider exposes a service instead of joining address spaces.|Create direct VPC peering with every partner~Overlapping VPC ranges prevent the necessary peering connections.|Advertise every partner’s overlapping prefixes through one router~The same destination prefix cannot reliably identify several different partners in a shared table.|Publish a public address with a source allow list~The requirement is a private service path.
193,194|A manufacturer is moving a busy commercial SQL database to PostgreSQL. Several stored procedures use proprietary syntax. The initial copy takes hours but the final write pause can last only minutes. Both engines support change data capture here. Which two actions address the main migration risks?|+Assess schema conversion and test rewritten procedures against known transactions~Data transfer alone cannot prove that proprietary logic produces the expected results.|+Run a full load with ongoing change capture, then pause writes, verify catch-up and validate before switching~Most data moves while the source is live. The final pause covers remaining changes and verification.|Start a full export only when the final pause begins~The known export and load duration exceeds the outage window.|Copy only the rows and assume the source procedures will execute unchanged~Different engines can implement functions and procedural syntax differently.|Send half the writes to each database during the initial copy without coordination~Independent writes can diverge without a conflict strategy.

196|A team needs a server for a single six-hour event. It can pay for use as it goes and cannot tolerate capacity interruptions caused by a Spot reclaim. Which buying option fits without a term commitment?|+On-Demand Instances~This avoids a long purchasing commitment and Spot reclamation. Plan separately for general failures and capacity availability.|Spot Instances only~The workload cannot tolerate a Spot interruption.|A one-year Savings Plan~The team has no expected usage after the event to justify an hourly commitment.
205|A private fleet uses a zonal NAT gateway. Moving some traffic to a gateway in the fleet’s own zone avoids 0.02 cost units per GB but adds 32 units a month. Other costs are equal. How many GB per month make the designs cost the same?|+1,600 GB~Divide the extra 32 units by 0.02 units saved per GB. The savings equal the fixed cost at 1,600 GB.|640 GB~That saves only 12.8 units, below the extra monthly cost.|3,200 GB~That saves 64 units, twice the fixed cost.|16,000 GB~That saves 320 units. Check the decimal place in the rate.
198,197,200|A retailer needs uninterrupted baseline capacity every hour for the next year. Its eligible EC2 fleet is already right-sized. It will move some baseline work to Fargate halfway through. Extra overnight jobs can checkpoint and restart and have flexible deadlines. Which two choices lower expected cost while limiting unused commitments?|+Size a Compute Savings Plan to the dependable hourly spending floor across eligible compute~A Compute Savings Plan can follow eligible work from EC2 to Fargate. Model the spending floor after the change.|+Use diversified Spot capacity for restartable jobs with checkpoints~The flexible batch work can absorb interruptions. Several eligible pools improve the chance of finding capacity.|Commit to the largest overnight peak every hour for a year~Most hours would waste the part reserved for the nightly spike.|Rely on an EC2 Instance Savings Plan to cover the future Fargate usage~The narrower plan cannot follow that usage to Fargate.|Move the interruption-sensitive baseline entirely to Spot with no recovery plan~The baseline has no stated interruption tolerance. Cheap capacity alone cannot guarantee continuous service.
`.trim().split(/\n+/).map(row=>row.split('|'))


const levelNames=['Understand','Apply','Design']
const levelGoals=[
 'Recognize what a service or concept does.',
 'Use a constraint or calculation to choose an approach.',
 'Choose two actions that meet all the requirements together.'
]
// Rotate the answer positions within each level, preserving IDs across retries.
const levelPositions=[
 shuffle(Array.from({length:15},(_,i)=>[i%3]),416),
 shuffle(Array.from({length:15},(_,i)=>[i%4]),1268),
 shuffle([[0,1],[2,4],[1,3],[0,4],[2,3],[0,2],[3,4],[1,2],[0,3],[1,4],[2,4],[0,3],[1,2],[0,4],[1,3]],995)
]
const levelQuestions=levelRows.map(([refs,prompt,...texts],index)=>{
 const ids=refs.split(',').map(Number),lesson=lessons[ids[0]],level=index%3
 const options=texts.map((text,id)=>{
  const [label,why]=text.replace(/^\+/,'').split('~')
  return {id,label,why,correct:text.startsWith('+')}
 })
 const right=options.filter(o=>o.correct),other=shuffle(options.filter(o=>!o.correct),index+271)
 const places=levelPositions[level][lesson.c]
 const ordered=options.map((_,i)=>places.includes(i)?right[places.indexOf(i)]:other.pop())
 return {key:lesson.id,chapter:lesson.c,task:lesson.task,ids,prompt,level,options:ordered,right:right.map(o=>o.id)}
})
const levelHome='#practice/levels'
function levelGroup(code){
 if(!/^(c([1-9]|1[0-5])|l[1-3])$/.test(code))return null
 const chapter=code[0]==='c',i=Number(code.slice(1))-1
 const title=chapter?'Chapter '+(i+1)+' · '+chapters[i].title:'Level '+(i+1)+' · '+levelNames[i]
 return {code,chapter,i,title,items:levelQuestions.filter(q=>(chapter?q.chapter:q.level)===i)}
}
function levelRoute(){
 const [,,code,page]=location.hash.split('/')
 const group=levelGroup(code)
 if(!group)return null
 if(page==='summary')return {group,summary:true}
 const at=Number(page||1)-1
 return Number.isInteger(at)&&group.items[at]?{group,at,q:group.items[at]}:null
}
const levelURL=(code,at)=>levelHome+'/'+code+'/'+(at+1)
const levelSummaryURL=code=>levelHome+'/'+code+'/summary'
const levelRecord=q=>state.levelChecks?.[q.key]||{}
const levelCorrect=(q,a)=>!!a&&q.right.length===a.ids.length&&q.right.every(id=>a.ids.includes(id))
function levelStatus(q){
 const {latest,draft}=levelRecord(q)
 if(draft)return latest?'Retry started':'In progress'
 if(!latest)return 'Unanswered'
 return !levelCorrect(q,latest)?'Missed':latest.guess?'Guessed':'Correct'
}
function levelNeedsReview(q){
 const {latest}=levelRecord(q)
 return !!latest&&(!levelCorrect(q,latest)||latest.guess)
}
function levelStats(items){
 const count=field=>items.filter(q=>levelCorrect(q,levelRecord(q)[field])).length
 return {first:count('first'),latest:count('latest'),tried:items.filter(q=>levelRecord(q).latest).length,review:items.filter(levelNeedsReview)}
}
function levelStart(code){
 const group=levelGroup(code)
 const draft=group.items.findIndex(q=>levelRecord(q).draft)
 const next=draft<0?group.items.findIndex(q=>!levelRecord(q).latest):draft
 return next<0?levelSummaryURL(code):levelURL(code,next)
}
function levelChapterLink(c){
 const code='c'+(c+1)
 const {tried}=levelStats(levelGroup(code).items)
 return `<a class="btn" href="${levelStart(code)}">Three-level check · ${tried}/3 ${icon('arrow')}</a>`
}
function levelReport(items){
 const {first,latest,tried,review}=levelStats(items)
 return `<div class="level-report">
 <div><small>Checked</small><strong>${tried} / ${items.length}</strong></div>
 <div><small>First try correct</small><strong>${tried?first+' / '+tried:'—'}</strong></div>
 <div><small>Latest correct</small><strong>${tried?latest+' / '+tried:'—'}</strong></div>
 <div><small>To review</small><strong>${review.length}</strong></div>
 </div>`
}
function levelListItem(q,url){
 const tried=!!levelRecord(q).latest
 return `<a class="linkrow level-item" href="${url}"><span>Ch. ${q.chapter+1} · ${levelNames[q.level]}<small>${tried?safe(lessons[q.key].title):safe(chapters[q.chapter].title)}</small></span>
 <span class="push pill ${levelNeedsReview(q)?'bad':''}">${levelStatus(q)}</span>${icon('right')}</a>`
}
function levelReview(){
 const review=levelStats(levelQuestions).review
 return review.length?`<details class="level-review"><summary>Review misses and guesses · ${review.length}</summary>
 <p>Open a question for its reasoning and lesson links. A correct retry without a guess removes it from this list.</p>
 ${review.map(q=>levelListItem(q,levelURL('c'+(q.chapter+1),q.level))).join('')}</details>`:''
}
function levelPanel(){
 const c=lessons[state.last].c
 return `<section class="panel section"><div class="cap">Progressive assessments</div><h2>From concepts to design decisions</h2>
 <p>Try three new questions per chapter. Check the concept, apply it, then solve a design problem with two correct answers.</p>
 ${levelReport(levelQuestions)}
 <div class="row wraprow"><a class="btn primary" href="${levelHome}">All 45 questions ${icon('arrow')}</a>
 <a class="btn" href="${levelStart('c'+(c+1))}">Chapter ${c+1} check</a></div>
 ${levelReview()}</section>`
}
function levelIndex(){
 return `<div class="explain levels"><a href="#practice" class="row textlink">${icon('left')} All practice</a>
 <h1>Progressive assessments</h1>
 <p class="lead">Take three questions after each chapter or work across the course one level at a time. Both routes use the same 45 questions and share your answers.</p>
 ${levelReport(levelQuestions)}
 <p class="small">Scores use checked questions only. First tries are saved separately from retries. These untimed checks are independent of the 28-question assessment and timed sets.</p>
 ${levelReview()}
 <details class="level-modes"><summary>Practice by level · 15 questions each</summary>
 ${levelNames.map((name,i)=>{
  const code='l'+(i+1),{tried}=levelStats(levelGroup(code).items)
  return `<a class="linkrow" href="${levelStart(code)}"><span><b>${i+1} · ${name}</b><small>${levelGoals[i]}</small></span><span class="push pill">${tried}/15</span>${icon('right')}</a>`
 }).join('')}
 </details>
 <h2 class="section">Practice by chapter</h2>
 <p>Select a level or continue at the first unfinished question.</p>
 <div class="level-table">${chapters.map((ch,c)=>{
  const code='c'+(c+1),group=levelGroup(code),{tried}=levelStats(group.items)
  return `<div class="level-chapter"><a class="textlink" href="${levelStart(code)}">${c+1}. ${safe(ch.title)} <small>· ${tried}/3</small></a>
  <div class="level-cells">${group.items.map(q=>`<a class="level-cell ${levelNeedsReview(q)?'bad':levelRecord(q).latest?'sel':''}" href="${levelURL(code,q.level)}"><b>${levelNames[q.level]}</b><small>${levelStatus(q)}</small></a>`).join('')}</div></div>`
 }).join('')}</div>
 <p class="small">After the workshops, try the <a class="textlink" href="#practice/assessment">separate scenario assessment</a> without notes. Repeated scores measure recall and cannot predict an AWS exam score.</p></div>`
}
function levelSummary(group){
 const {items,code,i,chapter}=group
 const {tried,review}=levelStats(items)
 const next=chapter?'c'+(i+2):'l'+(i+2)
 const firstMiss=items.findIndex(levelNeedsReview)
 return `<div class="levels explain"><a href="${levelHome}" class="textlink row">${icon('left')} All checks</a>
 <h1>${safe(group.title)}</h1>${levelReport(items)}
 <p>${review.length?'Review the marked answers and explain why each alternative fails.':tried===items.length?'You answered every question correctly on your latest try without marking a guess. Explain the decision in your own words before moving on.':'Finish the unanswered questions when you are ready.'}</p>
 <div class="row wraprow">${tried<items.length?`<a class="btn primary" href="${levelStart(code)}">Continue check</a>`:''}
 ${firstMiss>=0?`<a class="btn" href="${levelURL(code,firstMiss)}">Review first miss or guess</a>`:''}
 ${chapter?`<a class="btn" href="#cases/${i}">Chapter ${i+1} cases</a>`:''}
 ${tried===items.length?(levelGroup(next)?`<a class="btn primary" href="${levelStart(next)}">${chapter?'Chapter '+(i+2)+' check':'Next level · '+levelNames[i+1]} →</a>`:'<a class="btn" href="#practice/assessment">Scenario assessment →</a>'):''}</div>
 ${items.map((q,n)=>levelListItem(q,levelURL(code,n))).join('')}</div>`
}

function levelQuestion({group,at,q}){
 const record=levelRecord(q),answer=record.draft||record.latest||{ids:[],guess:false}
 const locked=!!record.latest&&!record.draft,ok=levelCorrect(q,answer),needed=q.right.length
 const full=answer.ids.length===needed,code=group.code
 const last=at===group.items.length-1
 const next=last?levelSummaryURL(code):levelURL(code,at+1)
 const options=q.options.map(({id,label,why,correct},i)=>{
  const picked=answer.ids.includes(id)
  const color=locked?(correct?'sel':picked?'bad':''):picked?'sel':''
  return `<button class="option ${color}" aria-pressed="${picked}" data-act="level:pick:${id}" ${locked||(!picked&&full&&needed>1)?'disabled':''}>
  <span class="letter">${String.fromCharCode(65+i)}</span><span>${safe(label)}
  ${locked?`<small class="answerstatus">${correct?'Correct':'Incorrect'}${picked?' · Your choice':''}</small><span class="level-why">${safe(why)}</span>`:''}</span></button>`
 }).join('')
 return `<div class="explain levels" id="level-question">
 <div class="wide wraprow"><a href="${levelHome}" class="textlink row">${icon('left')} All checks</a><a class="textlink small" href="${levelSummaryURL(code)}">Question list</a></div>
 <h1>${safe(group.title)}</h1>
 <div class="level-steps">${group.items.map((item,n)=>`<a href="${levelURL(code,n)}" ${n===at?'aria-current="step"':''} class="${n===at?'current':levelNeedsReview(item)?'bad':levelRecord(item).latest?'sel':''}" aria-label="Question ${n+1} · ${levelStatus(item)}">${group.chapter?levelNames[n]:n+1}</a>`).join('')}</div>
 <div class="cap section">Question ${at+1} of ${group.items.length} · ${group.chapter?'Level '+(q.level+1):'Chapter '+(q.chapter+1)} · ${levelNames[q.level]}</div>
 <h2 id="level-prompt">${safe(q.prompt)}</h2>
 <p class="small" id="level-instructions">${needed===2?'Select two answers. Both must be correct. Deselect a choice to replace it.':'Select one answer.'}</p>
 ${locked?`<div role="status" tabindex="-1" id="level-feedback" class="box ${ok?'':'warn'}"><strong>${ok?'Correct':'Review this decision'}${answer.guess?' · Marked as a guess':''}</strong>
 <p>First try · ${levelCorrect(q,record.first)?'Correct':'Incorrect'} · ${record.tries} ${record.tries===1?'attempt':'attempts'}</p></div>`:''}
 <div role="group" aria-labelledby="level-prompt" aria-describedby="level-instructions">${options}</div>
 ${locked?`<div class="box"><b>Review the reasoning · Task ${fmt(q.task)}</b>
 ${q.ids.map(id=>`<a class="linkrow" href="#lesson/${id}/check/${code}/${at+1}${location.hash.endsWith('/revision')?'/revision':''}">${safe(lessons[id].title)} ${icon('arrow')}</a>`).join('')}
 <p class="small">Open a lesson and use its return link to come back here.</p></div>
 <div class="row wraprow">${btn('Retry question','level:retry','reset')}${answer.guess||!ok?'<span class="small">Saved for review</span>':''}</div>`:
 `<div class="wide wraprow level-submit"><button class="btn${answer.guess?' sel':''}" aria-pressed="${answer.guess}" data-act="level:guess">${answer.guess?'✓ ':''}I’m guessing</button>
 <button class="btn primary" data-act="level:check" ${full?'':'disabled'}>Check answer · ${answer.ids.length}/${needed}</button></div>
 <p class="small">Your choices are saved as you go. Only checked answers count.${record.latest?' Your previous result stays until you check the retry.':''}</p>`}
 <div class="line wide wraprow">${at?`<a class="textlink" href="${levelURL(code,at-1)}">← Previous</a>`:'<a class="textlink" href="#practice">All practice</a>'}
 <a class="btn ${locked?'primary':''}" href="${next}">${last?'View summary':locked?'Next question':'Skip for now'} ${icon('arrow')}</a></div></div>`
}
function levelPage(){
 const ctx=levelRoute()
 return !ctx?levelIndex():ctx.summary?levelSummary(ctx.group):levelQuestion(ctx)
}
function levelUpdate(q,record,action,id){
 if(action==='retry'&&record.latest)return {...record,draft:{ids:[],guess:false}}
 if(record.latest&&!record.draft)return record
 const draft=record.draft||{ids:[],guess:false}
 if(action==='guess')return {...record,draft:{...draft,guess:!draft.guess}}
 if(action==='pick'&&q.options.some(o=>o.id===id)){
  const ids=draft.ids.includes(id)?draft.ids.filter(v=>v!==id):q.right.length===1?[id]:[...draft.ids,id]
  if(ids.length<=q.right.length)return {...record,draft:{...draft,ids}}
 }
 if(action==='check'&&draft.ids.length===q.right.length){
  return {first:record.first||draft,latest:draft,tries:(record.tries||0)+1}
 }
 return record
}
function levelAction(button,action,id){
 const ctx=levelRoute()
 if(!ctx?.q)return
 const q=ctx.q
 state.levelChecks??={}
 state.levelChecks[q.key]=levelUpdate(q,levelRecord(q),action,id)
 save()
 $('#level-question').outerHTML=levelQuestion(ctx)
 const focus=action==='check'?$('#level-feedback'):action==='retry'?$('#level-question .option'):$(`[data-act="${button.dataset.act}"]`)
 if(focus){
  focus.focus({preventScroll:true})
  if(action==='check'||action==='retry')$('#level-prompt').scrollIntoView({block:'start'})
 }
}
