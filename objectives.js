// One course exercise per "Skills in" entry, in the order of the SAA-C03 v1.1 guide.
// The prompts and answers are original study aids. They do not change practice scores.
const objectiveRows=`
11|15,14|How should the first administrator protect a new standalone account?|Secure root with multifactor authentication, protect its recovery channels and use a separate administrative role for daily work.
11|14,16,17|A team of existing IAM users needs identical read access. Where should the rule live?|Use a group with one narrow read policy. Test a permitted read and a denied write, accounting for explicit denies.
11|18,20|A fleet rotates every hour. How can each replacement read one bucket?|Give the instances a role through an instance profile. Limit its actions and object paths and let the software obtain temporary credentials.
11|10,23,27|How could a college keep experiments separate from production?|Use separate accounts, organize them centrally and limit member accounts with service control policies. Each workload still needs its own grants.
11|26,19|A partner must read reports directly under its own role. Who approves this?|For ordinary cross-account S3 reads, authorize the caller in its account and name the role and object path in the bucket policy. Also check encryption permissions.
11|22|Staff already sign in through the college directory. Why federate?|Reuse the existing sign-in and assign groups to account roles. Test both onboarding and removal, including previously issued sessions.
12|45,48|Draw the permitted connections for a public site with a private database.|Route users to a public load balancer. Allow the app port from the balancer group and the database port from the app group.
12|44,49|Two departments share a network. What stops unintended access between their subnets?|Review paths in both directions, narrow security group access and check subnet rules including reply traffic. Separate subnet names alone enforce nothing.
12|35,33|A web API receives unwanted requests and needs a database password. Which controls solve each risk?|Filter matching web requests at a supported entry point with WAF. Give the app role access to its secret and plan for rotation.
12|185,186|The college needs an encrypted connection from its own network. Is a dedicated circuit enough?|Choose a suitable encryption layer such as an IPsec VPN. Check both tunnels, routes and failover. A private circuit alone gives no end-to-end encryption guarantee.
13|38,79|What changes when a public form starts collecting private records?|Classify the new fields, restrict readers, decide retention with the data owner and verify copies and logs. Test the controls with representative records.
13|28,29|A team wants its own key controls on stored objects. What should it choose?|Consider S3 encryption with a customer managed KMS key. Include key permissions, availability, audit needs and request cost in the design.
13|32|Where should you check encryption when a proxy terminates HTTPS?|Draw both connections. Inspect the listener and the protocol configured from the proxy to its backend.
13|29,26|An authorized reader can list a bucket but cannot decrypt its objects. What would you inspect?|Check object read access and effective permissions to use the correct KMS key. Inspect the key policy, caller permissions and applicable denies.
13|80,108|A faulty job updates both the original and its replica. How can the team recover?|Keep recoverable history in addition to live replication. Restore a point before the job into isolation, validate and reconcile later valid changes.
13|73,79|How do you keep protected versions for a fixed period and then clean up?|Apply suitable retention to protected versions and lifecycle rules for eligible versions. Test current versions, older versions and delete markers separately.
13|31,32|Why does rotating a storage key leave a certificate expiry alert open?|Key rotation changes the material used for new encryption operations. Certificates have a separate renewal process. Check who issued the certificate and how it is deployed.

21|9,150,147|Enrollment must succeed while reporting is offline. Where would you separate the systems?|Keep seat allocation in the transaction. Reliably publish a committed event and let reporting consume it at its own pace.
21|5,62|More web servers fail to increase throughput. What should scale next?|Measure each tier. A saturated database or connection pool can cap the entire path, so locate the limiting step before expanding capacity.
21|143,147|How can two teams both receive every event and retry independently?|Fan out events to separate durable queues. Give each consumer independent retries and protection against duplicate work.
21|150,152|When is a container service useful for an existing web application?|An always-running process with packaged dependencies can move into a container image. Externalize durable state and decide who will manage the hosts.
21|140,83|A photo arrives a few times a day. How could the system resize it on demand?|Trigger a bounded function from an upload event. Filter output paths and make processing safe to repeat.
21|126,6,98|Sketch a registration site that can replace an app server during checkout.|Route requests to interchangeable workers across zones. Put basket state in shared storage and enforce seat allocation in a transactional store.
21|125,167|Should relationship searches and text searches use the same index?|Compare a graph engine for traversing relationships with a search index for ranked text. Measure both on realistic queries before adding another store.
22|12,180|How would you avoid configuration drift across replacement servers?|Version the infrastructure template and release image. Test replacement, check health and keep a known working version available.
22|0,106|Would a second zone protect against losing a whole Region?|A regional failure can affect both zones. If the recovery targets require it, plan a second Region with its own data, capacity and routing.
22|7,176|Which two measurements show whether students can enroll successfully and quickly?|Track the share of successful enrollments and a high percentile of completion time. Include failed attempts in the success measure.
22|6,11|Two app servers depend on one session store. What should the failure drill cover?|Lose the store or its zone and check whether sessions survive. Verify that remaining capacity and quotas can handle demand.
22|8,89|Why might a durable backup still leave students unable to work?|Recovery needs working compute, a reachable data store and time to restore. Measure restoration as well as data loss.
22|168,170,171|A cold launch takes longer than the allowed outage. What could change?|Test a smaller running standby that can scale within the deadline. Independently check replication lag against acceptable data loss.
22|153,174|A legacy application cannot be rewritten this term. How could you improve recovery?|Evaluate compatible managed dependencies and replicated recovery servers. Rehearse startup order, licensing, connectivity and cutover.
22|146,181|One malformed job blocks useful retries. How could you isolate it?|Use bounded retries and a dead-letter queue where ordering permits. Alert, correct the cause and test replay on a small sample.

31|87,84|A database disk has enough operations per second but still queues requests. What else matters?|Multiply operation size by operation rate. Compare throughput and latency at both the volume and the host, then check queue depth.
31|91,90|A Linux worker fleet doubles and needs shared files. Should every worker get a bigger disk?|Growing individual disks adds space without creating a common directory. Evaluate a shared file system and test throughput as clients increase.
32|143,62|Uploads spike but conversion can wait. How should capacity respond?|Buffer jobs and scale conversion workers independently. Monitor waiting time so a growing backlog stays within the deadline.
32|62,63|A predictable morning spike is followed by irregular traffic. Which controls complement each other?|Prepare the baseline before opening, then track demand per worker. Allow for warm-up, maximum size and the downstream limit.
32|65,66|When might packing machines close together be a poor choice?|A tightly coupled parallel job may value low latency. Independent critical replicas may benefit more from placement across distinct failure boundaries.
32|57,200|CPU usage is low but the process keeps running out of memory. What should you test?|Measure peak memory and test a memory-optimized size. Retain headroom and check network and disk limits before adopting it.
33|101,104|Which database requests should stay off a lagging reader?|Send reads that must see a just-committed change to the writer. Monitor lag before routing reports to replicas.
33|100,102|Can the standby in a single-standby Multi-AZ deployment serve reports?|That standby handles failover. For reporting consider a read replica or a supported deployment with readable instances.
33|99,194|A team wants to switch database engines for performance. What is the first test?|Inventory required extensions, procedures and SQL behavior. Replay representative queries and writes, then compare latency, throughput and results.
33|98,112|Compare storing a ledger with serving product details by known ID.|A ledger may need relational constraints and joins. A predictable key lookup may fit a key-value store. Check consistency and transaction boundaries for both.
33|124,123|A popular catalog rarely changes. What is safe to cache?|Cache data whose permitted age you know. Define expiry, update behavior and a fallback when many readers miss at once.
34|182,183|When does a full mesh of private network connections become difficult to operate?|Peerings require separate connections and routes. A transit hub can simplify many-network routing, with explicit route separation and added charges.
34|42,43|Why might scaling fail even with spare compute quota?|New interfaces need assignable addresses in the right subnet. Budget reserved addresses and overlap during deployments in each zone.
34|1,133|What comes before choosing the fastest Region?|Filter locations by data obligations and service availability. Compare real client latency across the remaining choices.
34|126,127|One service routes by HTTP path and another receives UDP. Which front ends fit?|Use application-layer listener rules for paths and a Network Load Balancer with a suitable listener for UDP.
35|158,161|How can analysts query approved records without changing the raw files?|Separate landing and curated data. Limit direct storage access and grant the required catalog and data permissions to supported query engines.
35|154,157|Two processors need independent replay and per-device grouping. Which decisions matter?|Choose a retained stream, distribute records by device and keep independent reader positions. Test uneven traffic, ordering and late events.
35|191,192|Compare copying a file share with receiving files from partners.|Use a managed transfer task for supported bulk copies. For existing SFTP clients, consider a managed protocol endpoint with scoped storage access.
35|162,163|A dashboard needs fresh figures each morning. Should every viewer scan the full archive?|Schedule a filtered import or precomputed summary. Display the refresh time and handle failed updates before trusting the numbers.
35|160,166|When should the team examine cluster control before choosing a transformation service?|Compare a managed Glue job with EMR when the workload needs custom cluster settings. Test job startup, runtime and operating effort.
35|155,154|What controls how soon a new event is visible in an archive?|Delivery buffering and downstream writes contribute delay. Measure it and use a separate stream consumer for time-sensitive alerts.
35|160,163|How would you prepare daily CSV files for queries over a few columns?|Validate types, write a columnar format such as Parquet, partition by a common filter and check row counts and scanned bytes.

41|70,91,84|Which interface does the application actually use?|An object API, shared directory and attached block disk solve different problems. Price only the choices that support the required operations.
41|90,73|An archive grows by 8 GB daily and keeps 30 days. What capacity is missing from a 240 GB estimate?|That estimate covers one copy of each daily addition. Check versions, backups, staging space and growth headroom.
41|191,207|A one-time copy can use a current link or a faster paid path. Which is cheaper?|Exclude paths that miss the transfer window. Compare transfer fees, equipment or link costs, copy charges and time for verification.
41|110|A database fills unpredictably. What prevents both an outage and unbounded growth?|For supported storage autoscaling choose a realistic ceiling, monitor free space and alert before the ceiling. Model rapid bursts separately.
41|73,74|Why might small files stay in the original storage class?|Check the transition rules, object size and age. Compare request charges and minimum billable sizes before overriding defaults.
41|76,173|Should the only backup sit in the slowest archive tier?|Measure restore time first. Keep a faster recovery copy if archive retrieval cannot meet the deadline.
41|191,189|A team needs an ongoing file interface after migration. Is a single copy enough?|Distinguish transferring existing files from serving future reads and writes. Compare a file gateway with a managed file system for the required semantics.
41|74,75|A unique recording must survive a zone failure. Which low-cost option can you exclude?|Single-zone storage cannot satisfy that requirement by itself. Compare multi-zone classes using observed access frequency and retrieval charges.
41|72,73|Why does expiring the current version sometimes leave a large bill?|In a versioned bucket older versions can remain billable. Define how long to keep them and clean up abandoned uploads separately.
41|86,88|Which storage design fits a large sequential scan on a worker’s data disk?|Benchmark throughput-oriented storage against SSD using actual request sizes. Include host limits and the required completion time.
42|126,200|Several small HTTP apps have separate load balancers. Where might they share cost?|Model one compatible listener with host or path rules. Compare running hours and usage charges with isolation requirements and the cost of a shared failure.
42|62,63|How can a service avoid paying for its morning peak all night?|Scale the scheduled floor back down and allow demand-based adjustment. Validate warm-up and safe draining before reducing capacity.
42|140,152,196|Should a rarely used converter run continuously?|Compare per-invocation work, a scheduled container and an always-running instance. Include memory, runtime, startup and minimum charges.
42|197,198|Which work can tolerate reclaimed capacity?|Use interruption-tolerant capacity for restartable jobs with checkpoints. Keep critical baseline capacity reliable and size commitments to dependable usage.
42|57|How can a cheaper compute family increase processing cost?|If memory pressure or disk limits double job duration, a lower hourly rate may still cost more per completed job.
42|200|What evidence supports a smaller instance size?|Check peaks and seasonal demand across CPU, memory, storage and network. Test a smaller size against latency and throughput targets.
43|108,109,173|How can a team reduce unnecessary database backup costs safely?|Separate short-term recovery from retained snapshots. Test restores and remove redundant copies only after checking retention obligations.
43|194,208|Would a lower engine license cost guarantee a cheaper migration?|Price conversion, compatibility testing, ongoing operations and parallel running alongside recurring license savings.
43|105,117|How would you price a database that sits idle between bursts?|Compare eligible on-demand or serverless options with provisioned capacity. Include minimum compute, storage, requests and wake-up latency.
43|164,163|How should old sensor readings be stored if reports scan only a few columns?|Compare a time-series store for recent measurements with columnar history for occasional analysis. Measure retention, ingest and query costs.
43|193,194|A large migration must keep the paid overlap short. What should the rehearsal measure?|Measure initial copy time, change backlog, validation and cutover. Include schema conversion, rollback and the cost of running both sides.
44|205,46|When would a zonal gateway per zone justify extra hourly charges?|Compare the remaining cross-zone traffic charges with the additional fixed cost and assess the effect of losing a shared gateway.
44|185,186|An office needs connectivity by tomorrow. What could change the long-term choice?|A VPN over available internet access can start quickly. Sustained traffic, latency requirements and lead time may justify a dedicated path later.
44|52,205|Which network bill should change when eligible S3 traffic uses a gateway endpoint?|Trace the route from each subnet. Bypassed bytes should stop contributing to NAT processing and any associated cross-zone path.
44|136,206|Why can a high cache hit rate still leave large origin bills?|Count bytes alongside requests. A few uncached large files can dominate origin traffic.
44|55,204|A transfer bill grows after a deployment. How do you locate the change?|Correlate billed usage by time and location with traffic records. Follow both directions and identify new gateways or zone crossings.
44|142,181|What limits the cost of repeated throttled API calls?|Apply suitable request and burst targets, cap safe retries and spread them over time. Monitor actual usage because quotas are best effort.
44|207,186|A copy must move 1 TB in four hours at 80% utilization. What line rate is needed?|Using decimal units, divide eight trillion bits by 14,400 seconds and by 0.8. The result is about 694.4 Mbps. Add margin for validation and competing traffic.
`.trim().split(/\n+/).map(line=>{
 const [task,ids,question,answer]=line.split('|')
 return {task,ids:ids.split(',').map(Number),question,answer}
})

// Additional explanations for decisions that first appeared too late in the course.
const decisionNotes={
 20:["A short session still needs permission","A role can be configured with a maximum session duration from one to twelve hours. A caller can ask for a shorter session. A shorter session limits how long the issued credentials remain usable. To decide who can start the session, examine the trust policy.","https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_update-role-settings.html"],
 22:["Signing in and creating users are separate steps","A university wants employees to use one sign-in across six accounts. With an external identity provider, SAML is the standard used to confirm a person’s identity. SCIM is a separate standard that can copy users and group memberships into IAM Identity Center. If sign-in succeeds but an account is missing, check the group and account assignment.","https://docs.aws.amazon.com/singlesignon/latest/userguide/other-idps.html"],
 32:["Keep a listener working through renewal","An Amazon Resource Name (ARN) identifies a resource. The listener refers to the certificate by its ARN. For a certificate imported from an external issuer, the team must arrange renewal. Reimport the compatible replacement into the existing certificate entry to keep the ARN and associations. Importing it as a separate entry leaves the listener pointing at the old one.","https://docs.aws.amazon.com/acm/latest/userguide/import-certificate.html"],
 38:["Classify the records before choosing controls","A public catalog and a private transcript can both be PDF files. Ask who may read each one, what would happen if it leaked and how long the college must keep it. Record the classification and protect copies, logs and exports too. A discovery finding tells you where to investigate. A data owner still has to decide the handling rules.","https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/sec_data_classification_identify_data.html"],
 46:["Public, private, regional and zonal","First ask where the traffic must go. A private NAT gateway can translate addresses on a private path. It cannot provide internet access through an internet gateway. For public egress, compare zonal gateways with a regional gateway that expands into active zones. Expansion takes time and can temporarily send traffic across zones. Regional NAT does not support private NAT.","https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html"],
 62:["When a request count hides the real load","An Application Load Balancer distributes requests across servers called targets. Tracking requests per target works well when each request takes similar effort. Suppose one request generates a transcript while another returns a tiny icon. The average count can stay flat while processing time doubles. Compare CPU and completion time before trusting that count.","https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html"],
 73:["Why a small object stays put","An age rule can be valid and still leave a 10 KB file where it is. The current default for new lifecycle configurations skips transitions for objects smaller than 128 KB. Before changing the size filter, compare per-object requests and minimum billed sizes. Consider grouping records only if their access patterns and retention dates match.","https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html"],
 80:["Separate the initial copy from future changes","Turning on live replication today does not copy a five-year archive by itself. Use S3 Batch Replication for eligible historical objects. Keep the live rule for new writes. Verify the original inventory and a new test object separately.","https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html"],
 126:["Share a balancer or isolate the applications?","Suppose three compatible websites each have an almost idle balancer. Host-based rules could route them through one. Compare running hours and load balancer capacity units, which reflect usage such as traffic and rule evaluation. Also check whether one configuration error could affect all three sites.","https://aws.amazon.com/elasticloadbalancing/pricing/"],
 150:["Move one feature out of a large application","A monolith ships several features together. A microservice can be released separately. Keep the original portal running while routing timetable lookups to a new service. Compare responses and switch back on failure. Moving everything at once makes it difficult to isolate the first broken dependency.","https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-decomposing-monoliths/strangler-fig.html"],
 152:["Move a process into a container","Package the process and its dependencies into a versioned image. Give the task a narrowly scoped role and keep durable records outside the running container. Test a replacement task using the same image. A successful migration should survive the old container disappearing.","https://docs.aws.amazon.com/AmazonECS/latest/developerguide/application_architecture.html"],
 164:["A measurement and a long-term report need different tests","A time-series database organizes measurements by time. A live chart may read the last minute for one sensor. A yearly report may scan a few columns across every device. Test the first on a time-series store and the second on columnar storage. Compare ingestion, retention, query cost and freshness before operating two systems.","https://aws.amazon.com/timestream/"],
 180:["Replace a release instead of editing each machine","With immutable infrastructure, the team builds a new version, deploys replacements and retires the old machines after validation. A direct fix on one machine can vanish at the next replacement. Keep important state outside those machines and test rollback with the actual data format.","https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_tracking_change_management_immutable_infrastructure.html"],
 196:["Stop, hibernate or terminate a development machine","A normal stop loses the running memory state. On a supported instance configured for hibernation, EC2 saves RAM to the encrypted EBS root volume and restores it on start. Allow space for that memory. While stopped, instance usage charges cease, but retained storage still costs money. Terminating the instance ends that session.","https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Hibernate.html"],
 203:["Who pays for several accounts?","With consolidated billing the management account pays for member account usage. The finance team can group spending by account and use activated cost allocation tags to split resources by project within one account. Recording a project label and granting permission to spend are separate decisions.","https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html"],
 205:["Compare a NAT instance with a managed gateway","A NAT instance is a server you maintain for address translation. Budget its instance size, updates, monitoring and failover capacity. For a managed NAT gateway compare gateway hours, processed bytes and transfer costs. In both designs trace the actual path before pricing it. A small instance that cannot handle peak traffic is a poor comparison.","https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-comparison.html"]
}
function decisionNote(id){
 const note=decisionNotes[id]
 if(!note)return ''
 const [title,body,url]=note
 return `<section class="box decision-note"><h3>${safe(title)}</h3><p>${safe(body)}</p><small>${sourceLink(url,'AWS reference')}</small></section>`
}
const objectiveHome='#guide/objectives'
const objectiveGroup=task=>objectiveRows.filter(row=>row.task===task)
function objectiveReview(){
 const [,,task,position]=location.hash.split('/')
 const items=objectiveGroup(task)
 if(!items.length)return `<div class="explain"><a class="textlink" href="#path">← Learning path</a>
 <h1>Exam skills review</h1>
 <p class="lead">After the workshops, choose a task and explain your decision out loud. These ${objectiveRows.length} prompts follow the skill entries in the SAA-C03 guide. They are self-checks and do not affect scores.</p>
 ${domains.map((d,i)=>`<h2 class="section">${d} · ${examWeights[i]}%</h2>
 ${Object.keys(tasks).filter(k=>Number(k[0])===i+1).map(k=>`<a class="linkrow" href="${objectiveHome}/${k}"><span>${fmt(k)} · ${safe(tasks[k])}<small class="task-timing">${objectiveGroup(k).length} prompts</small></span><span class="push">${icon('right')}</span></a>`).join('')}`).join('')}
 <p class="small">The percentages show AWS domain weights. Prompt counts follow the outline and do not estimate exam frequency.</p>
 <a class="btn" href="#practice/assessment">Try the scenario assessment →</a></div>`
 const order=Object.keys(tasks),next=order[order.indexOf(task)+1]
 return `<div class="explain objective-page"><a class="textlink" href="${objectiveHome}">← All exam skills</a>
 <div class="cap section">Task ${fmt(task)} · ${domains[Number(task[0])-1]}</div>
 <h1>${safe(tasks[task])}</h1>
 <p>Explain your decision and the requirement behind it. Open each prompt to compare your reasoning and revisit the related lessons.</p>
 ${items.map(({ids,question,answer},i)=>`<details class="objective" ${Number(position)===i+1?'open':''}><summary>${i+1}. ${safe(question)}</summary>
 <p>${safe(answer)}</p>${ids.map(id=>`<a class="linkrow" href="#lesson/${id}/objective/${task}/${i+1}">${safe(lessons[id].title)} ${icon('right')}</a>`).join('')}</details>`).join('')}
 <p class="small">${sourceLink(guide+'/solutions-architect-associate-03-domain'+task[0]+'.html','AWS domain objectives')}</p>
 ${taskLink(task)}
 <div class="row wraprow section"><a class="btn" href="#progress/revision">Revision plan</a>
 ${next?`<a class="btn primary" href="${objectiveHome}/${next}">Next task · ${fmt(next)} →</a>`:'<a class="btn primary" href="#practice/assessment">Scenario assessment →</a>'}</div></div>`
}
