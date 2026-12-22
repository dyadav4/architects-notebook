const tasks={
 11:'Access to AWS resources',12:'Workload and application security',13:'Data protection',
 21:'Scaling and loose coupling',22:'Availability and fault tolerance',
 31:'Storage performance',32:'Elastic compute',33:'Database performance',34:'Network performance',35:'Ingestion and transformation',
 41:'Storage costs',42:'Compute costs',43:'Database costs',44:'Network costs'
}
const domains=['Security','Resilience','Performance','Cost optimization']
function shuffle(items,seed){
 const a=[...items]
 for(let i=a.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const j=Math.floor(seed/4294967296*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const bank=[]
function question(mode,...right){
 const q=bank.length, first=right[0], pick=mode===1?'need':'choice'
 const pool=[...new Set(right.flatMap(l=>chapters[l.c].items))].filter(l=>!right.includes(l))
 const options=shuffle([...right,...shuffle(pool,q*473+53).slice(0,3)],q*973+189)
 const prompt=mode===0?first.need+' Which design best meets the stated requirement?':mode===1?
 'A design review recommends the following approach. “'+first.choice+'.” Which requirement most directly justifies that recommendation?':
 'Two teams submit the requirements below. Choose one solution per team. Select two answers.'
 bank.push({q,mode,right,options,pick,prompt,domain:+first.task[0]})
}
for(const l of lessons){question(0,l);question(1,l)}
const unpaired=[]
for(let i=1;i<=4;i++){
 const pool=shuffle(lessons.filter(l=>+l.task[0]===i),128*i)
 while(pool.length>1)question(2,pool.pop(),pool.pop())
 unpaired.push(...pool)
}
question(2,...unpaired)
// Allocate the five question variants of a paired lesson group to different
// sets when they share a solution. Preserve the original IDs in old attempts.
function buildForms(){
 const sets=Array.from({length:6},()=>[])
 for(let d=1;d<=4;d++){
  const pool=bank.filter(q=>q.domain===d&&q.right.every(l=>+l.task[0]===d))
  const targets=sets.map((_,i)=>[19+i%2,17,16-i%2,13][d-1])
  const required=Object.keys(tasks).filter(t=>+t[0]===d)
  let allocated=false
  for(let seed=1;seed<=200&&!allocated;seed++){
   const used=new Set(), groups=sets.map(()=>[])
   allocated=groups.every((group,i)=>{
    const seen=new Set()
    const candidates=shuffle(pool,Math.imul(seed*37+i,2654435761))
    const take=filter=>{
     const q=candidates.find(q=>!used.has(q.q)&&filter(q)&&q.right.every(l=>!seen.has(l.id)))
     if(!q)return false
     q.right.forEach(l=>seen.add(l.id))
     used.add(q.q)
     group.push(q.q)
     return true
    }
    for(const t of required)if(!take(q=>q.right[0].task===t))return false
    while(group.length<targets[i])if(!take(()=>true))return false
    return true
   })
   if(allocated)groups.forEach((g,i)=>sets[i].push(...g))
  }
  if(!allocated)throw Error('Unable to allocate domain '+d)
 }
 return sets.map((ids,i)=>shuffle(ids,31*i+47))
}
const forms=buildForms()
const cases=`
Festival launch|0,6|A ticket site doubles capacity in one building. A power interruption still ends every session. Users must keep their carts after reconnecting.|Distribute workers across zones and externalize cart data. Kill every worker in one zone during rehearsal. Check both saved carts and surviving capacity.
A misleading uptime target|7,8|An image archive claims exceptional durability. A client expects fewer than 44 minutes of unavailability in 30 days. Does the durability figure prove it?|Measure successful reads over time. A 99.9% availability objective permits 43.2 minutes in that month. Lost objects and failed reads require separate indicators.
Vendor support|5,7|A vendor manages hundreds of customer accounts. Its staff need temporary diagnostics without using the wrong customer’s role.|Authorize the vendor’s exact role, require a unique external ID for this account and grant only diagnostic operations. Test that another customer’s ID is rejected.
New subsidiary|8,9|A company buys five subsidiaries. Engineers should sign in through one directory. Local admins must stay within approved service boundaries.|Assign groups to account permission sets. Restrict the OU using tested SCPs. Confirm both a permitted deployment and a blocked one with a local administrator.
Leaked database password|5,9|A team detects unusual credential activity. A database password embedded in deployment scripts has never changed.|Contain exposed credentials first. Move password retrieval and rotation into Secrets Manager. Verify clients refresh after rotation and send suspicious activity findings to responders.
Protected downloads|1,4|Reports require a controlled key, an audit trail and encrypted network paths. Some readers still get access denied despite object grants.|Use HTTPS end to end and grant the intended readers both object and key permissions. Review CloudTrail events and test an identity without Decrypt.
Private software updates|4,10|Private build workers download operating system packages and large S3 artifacts. NAT processing dominates their bill.|Keep a public NAT path for public IPv4 repositories. Add the S3 gateway endpoint to every worker route table. Confirm that S3 bytes stop traversing NAT.
Intermittent HTTPS failures|6,7|A service allows inbound port 443. Clients time out only after a new restrictive subnet ACL is installed.|Trace both directions. Stateful group replies are allowed, but the ACL must permit outbound replies to client ephemeral ports. Check numbered rule order and flow logs.
Concert presale|5,7|Tickets go on sale at 09:00. Hosts need eight minutes to start and occasionally fail application startup.|Increase desired capacity with margin before 08:52. Turn on application health checks with a suitable grace period. Confirm ready target count before opening sales.
Research compute|9,13|A lab runs tightly coupled simulations followed by thousands of independent parameter sweeps. Both are CPU heavy.|Optimize the first phase for node proximity with cluster placement. Schedule independent jobs through Batch. Measure network wait separately from queue time.
Accidental deletion|2,9|A records service must prevent permanent deletion for seven years. Users sometimes hide valid files with ordinary deletes.|Set compliance retention on every required version. Inspect versions after an apparent loss. Remove the delete marker when authorized and verify the protected version.
Global media intake|11,13|Photographers upload multi-gigabyte originals from unreliable connections. A transformation occasionally starts twice.|Resume multipart uploads by part. Filter events to originals and key the result by source version. Replay an event and confirm only one logical thumbnail remains.
Editors in two zones|7,8|Linux editors need shared project files. Each production team should enter a different directory under an enforced user ID.|Use Regional EFS with local mount targets and per-team access points. Restrict direct mounts. Test a client in either AZ against an unauthorized directory.
Training compute|1,11|A training job reads millions of S3 inputs in parallel. Workers also need disposable sort space.|Use Lustre for parallel shared access and instance store for rebuildable spill files. Export model checkpoints to durable storage and simulate a worker loss.
Overloaded ledger|2,3|Reports saturate a critical SQL writer. Finance accepts a minute of reporting lag but the writer needs automatic failover.|Use a synchronous standby for the writer and asynchronous read capacity for reports. Alarm on lag and route read-after-write operations to the writer.
Bad script at noon|9,10|A bulk change corrupts records. Hundreds of application workers reconnect during the recovery.|Restore to the moment before corruption and reconcile later valid writes. Validate the replacement, update targets and use a proxy to manage connection surges.
Flash sale|6,7|A popular merchant creates a very hot partition. Clients retry the same order when requests time out.|Spread distinct orders across deterministic shards derived from order IDs. Use the same key on retry with conditional creation. Count orders after a duplicate storm.
Stale product cards|3,12|A product update is saved but its old price is still shown. The product catalog uses a cache over DynamoDB.|Invalidate cached entries when prices change. For authoritative checkout, bypass stale caches and use an appropriate consistent read. Verify the final price during the transaction.
Private course videos|10,11|Course videos should load quickly around the world. Nobody should bypass viewer authorization by fetching from S3.|Use CloudFront with signed viewer access and OAC on a private bucket. Test expiry at the edge and rejection of direct anonymous S3 access.
Game traffic|1,13|A multiplayer game uses UDP. Its regional server pools need a stable global entry point even after a regional failure.|Place regional NLBs behind Global Accelerator. Verify endpoint health and client reconnection. Replicate session state separately if sessions must resume.
Independent order consumers|6,7|Shipping must keep working when the billing processor stalls on an invalid event.|Fan out to independent queues. Give each a DLQ, alarm on failures and safely replay billing events after repair. Check that shipping sees one logical order.
Slow approvals|0,9|A loan process includes short validations and a manual review that could take two days.|Run validations as short tasks. Orchestrate them in a Standard workflow and wait for an authorized callback. Define a timeout and compensation path.
Factory telemetry|0,1|A factory needs near-real-time alerting and a low-maintenance historical S3 archive from the same event source.|Use a partitioned Kinesis stream for processing and a Firehose delivery stream reading it for archival. Test independent replay and delivery freshness.
Expensive lake scans|8,9|Analysts query a single day of a 365-day lake. Each day contains 4 GB of uniform data. Why is the query scanning 1,460 GB?|Partition by date and use matching predicates in Athena. One day drops the scan to about 4 GB before any additional column pruning. Verify bytes scanned.
Recovery rehearsal|0,3|A business tolerates 30 minutes offline. Rebuilding all infrastructure takes 50 minutes before validation.|Maintain a functional standby and stage a cutover. Include detection, data promotion, scaling and validation in the clock. Measure data loss independently.
Missing evidence|7,10|An auditor needs to know who opened a firewall yesterday and whether similar resources are still noncompliant.|Identify the principal and request through CloudTrail. Evaluate recorded state with Config rules. Verify that the remediation closed access across the fleet.
Private partner API|2,6|A vendor has overlapping addresses with a customer. The customer also needs on-premises clients to resolve a private hosted zone.|Expose just the service over PrivateLink and configure inbound Resolver endpoints for corporate DNS. Verify routes to endpoint addresses from the customer network.
Database exit|11,12|An organization leaves a proprietary SQL engine with minimal downtime and hundreds of custom functions.|Assess and convert the schema first. Reconcile test results and replicate full data plus changes. Freeze writes for final validation and maintain a rollback window.
Idle commitments|1,2|A business has predictable continuous compute and a large nightly queue of restartable jobs. Finance suggests committing the peak.|Commit only the measured eligible floor. Use diversified Spot workers for interruptible peaks. Test checkpoint recovery and monitor commitment utilization.
A costly shortcut|9,11|A team considers centralizing outbound traffic and has a one-day deadline to send 10 TB on a 1 Gbps circuit at 80% efficiency.|At roughly 27.8 hours the transfer already misses the window. Increase effective throughput or pre-stage data. Compare avoided gateway hours against additional cross-zone bytes.
`.trim().split('\n').map((row,i)=>{
 const [title,indices,brief,answer]=row.split('|'), c=Math.floor(i/2)
 return {title,c,brief,answer,related:indices.split(',').map(n=>chapters[c].items[+n])}
})
