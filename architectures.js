// Each run is a replay of a teaching scenario. Rates are invented for the exercises.
// Nodes use column and row coordinates. The narrow layout transposes the diagram.
const architectureLabs=[
 {
 slug:'store',title:'E-commerce on sale day',chapter:10,task:'34',
 goal:'Keep checkout available while a sale brings hundreds of shoppers to a small store.',
 aim:'Serve every request without caching anyone’s private checkout.',
 control:'Requests per second',values:[60,300,400],unit:'/s',initial:0,
 nodes:[
  ['CloudFront',0,1,'edge','Four in five requests are for identical public product pages. A cache hit returns the page here. Checkout always goes to the origin.'],
  ['Load balancer',1,1,'hub','The Application Load Balancer sends each remaining web request to a healthy EC2 target. Here we assume health checks have already detected any stopped server.'],
  ['EC2 · A',2,0,'compute','One web server can process 80 requests per second. It runs the store code and reads or updates a record for each request.'],
  ['EC2 · B',2,2,'compute','A second server in another Availability Zone can handle the same requests when provisioned. Cart data is stored outside both servers, so a customer can switch servers.'],
  ['RDS writer',3,0,'data','The primary relational database handles the store’s queries and inventory updates. A bottleneck here slows every server using it.'],
  ['RDS standby',3,2,'data','In a Multi-AZ DB instance deployment the standby receives synchronous updates and can take over on failure. Normal queries still go to the writer.']
 ],
 edges:[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5,'copy']],
 base:'Sale ready',extra:'Small shop',
 faults:[
  ['Cache misses','Every product request carries a different tracking value in the cache key. Identical pages are fetched repeatedly.',1,
   [['Increase EC2 capacity','The writer still sees every page request. Check how many lookups can be avoided before adding more servers.'],
    ['Exclude tracking IDs from the public cache key','The same product and language can reuse a page. Keep fields that change the response and keep checkout uncached.'],
    ['Read from the standby','The standby in this deployment is reserved for recovery. It cannot answer the extra queries.']]],
  ['Server stopped','Health checks have removed the server in zone A. The remaining server is running at a maximum of 80 requests/s.',2,
   [['Increase the database limit','Only one web server can receive requests. Database capacity cannot bring the other target back.'],
    ['Shorten DNS caching','Clients already reach the load balancer. DNS does not add a healthy target.'],
    ['Replace the failed EC2 instance','Auto Scaling replaces the unhealthy instance. After startup and health checks, the load balancer can use both zones again.']]],
  ['Slow queries','The database is spending most of its time scanning a growing orders table. A load test shows a new limit of 70 operations/s.',0,
   [['Tune the query and test its index','The measured limit returns to 160 operations/s in this replay. Check write overhead and storage when adding an index.'],
    ['Add more app servers','The existing web tier can already send more work than the database can finish.'],
    ['Cache all checkout responses','Private prices and cart contents can differ by shopper. Sharing them risks exposing another customer’s data.']]]
 ],
 run(rate,f,fix){
  const small=f===4,miss=f===1&&!fix,off=f===2&&!fix,slow=f===3&&!fix
  const hit=miss||small?0:rate*.6,origin=rate-hit,a=off?0:80,b=small?0:80,db=slow?70:160
  const served=hit+Math.min(origin,a+b,db)
  const cause=served===rate?'All requests fit':db<a+b?'Writer saturated':db===a+b?'Both tiers saturated':'Web tier saturated'
  return {route:[0,1,off?3:2,4],trace:'Follow one checkout. A cache hit for a public page would finish at the edge.',
   labels:[hit+' hits/s',origin+' origin/s',a?'80 req/s':'Stopped',b?'80 req/s':'Absent',db+' ops/s',small?'Absent':'In sync'],
   off:[...(small?[3,5]:[]),...(off?[2]:[])],warn:miss?[0]:slow?[4]:[],
   stats:[['Served',served+'/'+rate],['Unserved',rate-served+'/s'],['Cache hits',hit+'/s'],['Plan cost',small?'7 units/h':'13 units/h']],
   ok:served===rate,headline:cause,
   note:`${hit} requests/s finish at the edge. Of the remaining ${origin}, at most ${a+b} fit through EC2 and ${db} through RDS. ${small?'Try 300/s, then switch to Sale ready.':'Checkout requests must reach the web tier.'}`,
   math:'The sale design serves cache hits on 75% of the 80% public share, or 60% of all requests. We count one database operation per origin request. The small shop has one target, a single database and an empty cache.'}
 },
 security:'Use HTTPS, permit web traffic to the servers only from the load balancer and restrict the database to the app. Confirm that a cache hit cannot return a different user’s page.',
 cost:'For one hour, budget 2 units per planned server, 4 per database copy and 1 for the load balancer. The small shop uses the same balancer with one target, so its total is 7 units. Edge and transfer charges are excluded.',
 sources:[138,129,62,100,111],
 questions:[
  ['Public descriptions can be five minutes old. Stock must be checked at purchase. What reduces origin load safely?',1,
   [['Cache complete purchase responses','A cached purchase cannot verify the current buyer or stock.'],['Cache descriptions and check stock at the writer','Public content can be reused. The purchase still checks inventory in the transaction.'],['Move all reads to the standby','A single standby in this RDS deployment cannot serve normal reads.']]],
  ['At 300 requests/s with the sale cache working, one 80/s server fails. How much web capacity is missing?',2,
   [['220/s','That assumes no requests finish at the edge.'],['0/s','The remaining server cannot handle all 120 origin requests/s.'],['40/s','180 finish at the edge. The remaining 120 exceed the surviving server’s 80 by 40.']]]
 ]
 },
 {
 slug:'orders',title:'Serverless order processing',chapter:11,task:'21',
 goal:'Take orders during a rush and recover from retries without charging a customer twice.',
 aim:'Finish valid orders once and isolate any unreadable message.',
 control:'Orders in this batch',values:[1,10,50],unit:'',initial:1,
 nodes:[
  ['API Gateway',0,0,'edge','A signed-in buyer submits a basket and a stable checkout ID. The API uses a service integration to send the order to SQS. It acknowledges acceptance after the queue accepts the message.'],
  ['SQS queue',1,0,'queue','A standard queue holds the work. A received message becomes temporarily invisible. It can return if processing fails, and duplicates are possible.'],
  ['Lambda',2,0,'compute','The event source mapping polls the queue. In this exercise the worker handles one message at a time per invocation. A successful result lets the integration delete that message.'],
  ['Payment API',2,2,'edge','The worker sends an order ID to the payment provider. In this example the provider remembers the result for each ID throughout the retry window.'],
  ['DynamoDB',3,0,'data','After payment, the worker saves the outcome under the order ID using a conditional write. A stored result lets later retries return the original receipt.'],
  ['Failure queue',1,2,'queue','After the receive limit, repeatedly failing jobs move to a dead-letter queue for inspection. Correct the input before replaying it.']
 ],
 edges:[[0,1],[1,2],[2,3],[2,4],[1,5,'alternate']],
 base:'Normal delivery',
 faults:[
  ['Worker crash','One worker stops just after the provider charges a card. No result was saved. Its retry uses a fresh payment key.',2,
   [['Double the visibility timeout','A longer wait postpones this retry. It cannot undo the successful charge.'],
    ['Save a receipt after every payment','The crash happened between the charge and saving the receipt. That gap still exists.'],
    ['Reuse the checkout ID on every payment attempt','The provider recognizes the retry and returns the earlier result. Reconcile any real duplicate charges separately.']]],
  ['Bad message','One malformed order fails validation on each of three receives. It is still blocking useful work in the retry cycle.',0,
   [['Configure a dead-letter queue and alarm','In this replay the failed item is isolated after three attempts. Investigate it before redriving it.'],
    ['Increase worker concurrency','More workers cannot repair missing order fields.'],
    ['Retry every failure forever','The invalid item will consume attempts repeatedly. Separate it so the team can inspect it.']]],
  ['Polling stopped','The queue accepts orders. No Lambda invocations appear and the event source mapping is disabled.',1,
   [['Increase API capacity','More accepts increase the backlog. The queue already has messages.'],
    ['Re-enable the SQS event source mapping','With the worker permissions and function healthy, polling resumes. We show the batch after it drains.'],
    ['Move everything to the failure queue','These messages have never been attempted. Restore the missing consumer.']]]
 ],
 run(n,f,fix){
  const crash=f===1,bad=f===2,pause=f===3&&!fix
  const paid=pause?0:n-Number(bad),charges=paid+Number(crash&&!fix),calls=pause?0:n+Number(crash)+2*Number(bad)
  const failed=bad&&fix?1:0,pending=pause?n:Number(bad&&!fix)
  return {route:pause?[0,1]:bad?[0,1,2,...(failed?[5]:[])]:[0,1,2,3,4],
   trace:pause?'Polling has stopped. The message waits in SQS.':bad?'Follow the invalid order. Validation fails before payment. After each failed attempt the message returns to the queue.':'Follow a valid order. The payment result returns to Lambda before the worker records it in DynamoDB.',
   labels:[n+' accepted',pending+' pending',calls+' runs',charges+' charges',paid+' saved',failed+' isolated'],
   off:pause?[2,3,4]:[],warn:crash&&!fix?[3]:pending?[1]:[],active:failed?[4]:[],
   stats:[['Accepted',n],['Receipts',paid],['Charges',charges],['Isolated',failed]],
   ok:!pending&&paid===charges,headline:pause?'Orders are waiting':pending?'One item keeps failing':failed?'Bad order isolated':paid!==charges?'One duplicate charge':'Each valid order charged once',
   note:pause?'The queue has accepted the batch. No payments have started.':bad?`${n-1} valid orders finish. One invalid order uses three attempts and ${failed?'is set aside for review.':'remains in the source queue.'}`:crash?`There are ${n+1} payment attempts for ${n} orders. ${fix?'The provider returns one previous result.':'The retry is treated as a new purchase.'}`:'The order ID ties together the request, payment and receipt. Acceptance alone is not proof of payment.',
   math:'We follow one finite batch with one message per invocation. The crash causes one retry. The malformed order fails before payment. A repair replays the same inputs from the start.'}
 },
 security:'Give the API permission to send to this queue. Restrict the worker to its queue, order records and payment credentials. Keep card details out of messages and logs.',
 cost:'Compare API calls, queue operations, Lambda duration and database writes. Every extra attempt consumes work. At one item per invocation a malformed message attempted three times adds two runs.',
 sources:[142,143,144,146,119],more:[['Lambda with SQS','lambda/latest/dg/with-sqs.html']],
 questions:[
  ['A buyer receives an acceptance response but no receipt. What should the status page do first?',0,
   [['Look up the saved result using the checkout ID','It can return an existing receipt or show pending status while processing continues.'],['Submit a new order ID','A new ID can authorize a second purchase.'],['Report a completed payment','The API response only established that the queue accepted the order.']]],
  ['A batch contains ten messages. One is invalid. How can a Lambda consumer avoid retrying the nine successes?',2,
   [['Increase the queue retention time','Retention controls how long a message can stay in the queue.'],['Give the whole batch a longer timeout','The invalid message can still fail the entire batch.'],['Enable partial batch responses and report the failed item','The integration can retry just the failed item. Continue to handle possible duplicate deliveries.']]]
 ]
 },
 {
 slug:'recovery',title:'Multi-Region disaster recovery',chapter:13,task:'22',
 goal:'Recover a booking service in a second AWS Region and measure the interruption and potential data loss separately.',
 aim:'Restore bookings in 15 minutes (RTO). Recover data to within 5 minutes of failure (RPO).',
 control:'Replication lag at failure',values:[1,4,9],unit:' min',initial:1,
 nodes:[
  ['Clients',0,1,'edge','Clients remember a DNS answer for a limited time. After a regional outage, clients must reconnect to a working application.'],
  ['Route 53',1,1,'hub','DNS directs clients to the active site. Operators allow the switch only after checking that the secondary can serve writes. DNS does not copy records.'],
  ['App · East',2,0,'compute','The primary application handles bookings in the East Region until the outage at 12 noon.'],
  ['Aurora East',3,0,'data','The original writer accepts the booking transaction. Replication to the second Region is asynchronous, so the latest records can still be in transit.'],
  ['App · West',2,2,'compute','A reduced but running application in the West Region is a warm standby. During recovery the team expands capacity and validates dependencies.'],
  ['Aurora West',3,2,'data','The West copy must be promoted for writes. Fence the previous writer, reconnect the application and reconcile any missing bookings.']
 ],
 edges:[[0,1],[1,2],[2,3],[3,5,'copy'],[1,4,'alternate'],[4,5,'alternate']],
 base:'Normal operation',
 faults:[
  ['Region lost','An outage at noon starts a recovery drill. Operators spend 12 extra minutes finding the right procedure and approvals.',1,
   [['Add another local standby in East','Both copies would depend on the same failed Region.'],
    ['Rehearse and automate the approved recovery steps','A tested procedure removes the 12-minute handoff. Confirm the previous writer is isolated before allowing writes in West.'],
    ['Retain backups for longer','Long retention helps historical recovery. The missing procedure still delays this switch.']]],
  ['Key unavailable','The West application cannot decrypt its settings with the approved regional key. The validation check fails before traffic can move.',2,
   [['Route clients to West immediately','They would reach an application that cannot start correctly.'],
    ['Add more West servers','All copies still require the same decryption access.'],
    ['Test the West role and regional key permissions','Preconfigure the permitted key and grant the West application role the required access. The next drill passes validation.']]],
  ['Stale DNS','The recovery site works but the test client reuses an old address for ten extra minutes.',0,
   [['Shorten DNS cache lifetimes before the drill and test reconnects','The test client now refreshes within the planned two minutes. Existing cached answers cannot be withdrawn instantly.'],
    ['Increase database capacity','The client is still addressing the failed site.'],
    ['Copy the latest backup again','That changes the recovery data, while the client still uses the old address.']]]
 ],
 run(lag,f,fix){
  const down=f>0,locked=f===2&&!fix,extra=fix?0:f===1?12:f===3?10:0
  const time=locked?null:down?2+3+4+2+extra:0,meets=lag<=5
  const stamp='11:'+String(60-lag)
  return {route:locked?[0,1]:down?[0,1,4,5]:[0,1,2,3],trace:locked?'The West application is unavailable. Routing is on hold.':'Follow a new booking after DNS resolution. Background replication runs separately.',
   labels:[locked?'Waiting':down?'12:'+String(time)+' back':'Online',down?(locked?'On hold':'West'):'East',down?'Offline':'Serving',down?'Offline':'Writer',locked?'Key denied':down?'Serving':'Warm',down?'Promoted':stamp+' copy'],
   off:down?[2,3]:[],warn:locked?[4]:!fix&&f===3?[1]:!meets?[5]:[],active:down?[4,5]:[],inactive:down?[1,2,3]:[],
   stats:[['Interruption',locked?'Ongoing':time+' min'],['Latest copy',stamp],['RTO · 15 min',!down?'Untested':locked?'Waiting':time<=15?'Pass':'Miss'],['RPO · 5 min',meets?'Within':'At risk']],
   ok:!locked&&time<=15&&meets,headline:locked?'Recovery blocked':time>15?'Time target missed':!meets?'Data target at risk':down?'Both targets met':'Warm standby ready',
   note:(locked?'The writer has moved. Keep traffic off West until its app can decrypt its configuration.':down?`2 minutes to detect + 3 to promote + 4 to expand and validate + 2 to reconnect${extra?' + '+extra+' extra':''} = ${time} minutes.`:'The drill assumes a noon outage. Check the latest replicated time first.')+` The copy trails by ${lag} minutes. ${meets?'This fits the five-minute loss budget.':'A faster restart cannot recover missing writes. Test a smaller lag separately.'}`,
   math:'RTO is the maximum acceptable interruption. RPO limits how much recent data could be lost. This exercise uses the last replicated timestamp as a conservative recovery point and adds sequential times. Lag is an observation, not a configurable service guarantee.'}
 },
 security:'Validate recovery roles, regional keys and secrets before a drill. Isolate the former writer to avoid conflicting updates. Reconcile transactions before routing any traffic back.',
 cost:'A warm standby keeps reduced compute and a database copy running. Compare that ongoing cost with slower restoration from backup. Include replication transfer and periodic rehearsal time.',
 sources:[106,135,168,171],
 questions:[
  ['The service is restored in 11 minutes, but the last West record is from 11:51. Which target is missed?',1,
   [['Only the time target','Eleven minutes fits the 15-minute interruption budget.'],['Only the data target','Nine minutes of potential loss exceeds the five-minute allowance.'],['Neither target','Meeting the time objective tells you nothing about missing writes.']]],
  ['West can answer reads but has no writable database yet. What must happen before new bookings are routed there?',0,
   [['Isolate the old writer, promote the West copy and verify a write','A confirmed write tests the operation customers actually require.'],['Switch DNS as soon as a read works','A read-only site cannot finish a booking transaction.'],['Wait for the East DNS record to expire','Expiration alone cannot make the West database writable.']]]
 ]
 },
 {
 slug:'hybrid',title:'Hybrid network at a factory',chapter:14,task:'34',
 goal:'Keep a factory connected to a private service when a circuit or a route fails.',
 aim:'Deliver the requested traffic in both directions over an approved private path.',
 control:'Factory demand',values:[100,300,800],unit:' Mbps',initial:1,
 nodes:[
  ['Factory',0,1,'edge','The factory network is 10.10.0.0/16. It reaches a private service at 10.40.1.20. A route is an instruction for where to send packets for a destination.'],
  ['Direct Connect',1,0,'hub','A transit virtual interface and a Direct Connect gateway link the dedicated circuit to Transit Gateway. This example prefers the dedicated path while its route is available.'],
  ['Site-to-Site VPN',1,2,'hub','An independent internet connection carries an encrypted VPN tunnel. Both ends learn a backup route. Allow for convergence time before using it.'],
  ['Transit Gateway',2,1,'hub','The regional router uses the route table associated with the incoming attachment. It needs a route to the service network and a return path toward the factory.'],
  ['Service VPC',3,0,'compute','A virtual private cloud (VPC) holds the application. The service subnet needs a route for 10.10.0.0/16 pointing back to the transit gateway.'],
  ['Private API',3,2,'data','The app accepts HTTPS requests from the approved factory network. A complete test waits for a valid reply, including a working return route.']
 ],
 edges:[[0,1],[1,3],[0,2,'alternate'],[2,3,'alternate'],[3,4],[4,5]],
 base:'Primary link',
 faults:[
  ['Circuit lost','The primary circuit fails. Routes converge onto an independent VPN path measured at 200 Mbps.',2,
   [['Add a larger API server','The link saturates before traffic reaches the API.'],
    ['Use a second tunnel as proof of double bandwidth','Two tunnels can improve availability. Throughput depends on the paths and actual routing.'],
    ['Use a tested independent dedicated circuit','In the revised design the backup circuit carries 1,000 Mbps over a separate location and path. The VPN stays available as a fallback.']]],
  ['Reply missing','A request reaches the API. The subnet has no usable return route for the factory prefix.',0,
   [['Restore the subnet route to Transit Gateway','Responses for 10.10.0.0/16 now reach the gateway, which already has a route toward the factory.'],
    ['Increase the circuit speed','Even a fast link cannot carry a reply that never reaches it.'],
    ['Add a second DNS name','The correct server already received the request. The fault occurs on the way back.']]],
  ['Wrong attachment','A route for 10.40.1.0/24 points to a retired attachment. The correct 10.40.0.0/16 route still exists.',1,
   [['Add a default route to the live service VPC','A default route is less specific than either existing route.'],
    ['Remove the stale /24 entry after validating the /16','The destination matches both ranges. The longer prefix wins until the stale entry is removed.'],
    ['Replace the application certificate','The packet never reaches the application to begin a TLS session.']]]
 ],
 run(rate,f,fix){
  const vpn=f===1&&!fix,reverse=f===2&&!fix,wrong=f===3&&!fix,limit=vpn?200:1000
  const rateOK=reverse||wrong?0:Math.min(rate,limit)
  return {route:[0,vpn?2:1,3,...(wrong?[]:[4,5])],trace:wrong?'The request stops at the gateway.':reverse?'The request reaches the API. The reply stops at the service subnet.':'Trace the outbound request. The response needs a return route through the gateway.',
   labels:[rate+' Mbps',vpn?'Offline':f===1?'Second line':'1,000 Mbps',vpn?'200 Mbps':'Standby',wrong?'Stale /24':'Route /16',reverse?'No return':wrong?'Unreached':'Return set',wrong?'Unreached':reverse?'No reply':'HTTPS ready'],
   off:vpn?[1]:wrong?[4,5]:[],active:vpn?[2,3]:[],inactive:vpn?[0,1]:wrong?[4,5]:[],warn:wrong?[3]:reverse?[4]:[],
   stats:[['Path',vpn?'VPN':f===1?'DX 2':'DX'],['Delivered',rateOK+' Mbps'],['Shortfall',rate-rateOK+' Mbps'],['Return path',reverse?'Missing':wrong?'Untested':'Works']],
   ok:rate===rateOK,headline:wrong?'Wrong route wins':reverse?'One-way connection':rateOK<rate?'Backup link saturated':vpn?'VPN carries the load':'Round trip complete',
   note:reverse?'The forward path works. Start with the subnet that sends the response.':wrong?'10.40.1.20 belongs to both ranges. The /24 sends the traffic away from the working /16 path.':`The ${vpn?'VPN':'dedicated link'} can carry ${limit} Mbps. With ${rate} Mbps offered, ${rateOK} Mbps reaches the service with a working return path.`,
   math:'DX means Direct Connect. These are sample effective rates after routing has converged. The exercise assumes other paths have spare capacity. Failure of either direction makes application throughput zero.'}
 },
 security:'Use TLS for the application. A dedicated Direct Connect path alone does not guarantee encryption. Restrict route propagation and service access to intended networks. Check both directions before broadening permissions.',
 cost:'Compare circuit and provider fees, VPN hours, gateway attachments, processing and transfer. A second diverse circuit costs more. A slower VPN may suffice for critical traffic if bulk copies can wait.',
 sources:[183,185,186,44],more:[['Direct Connect and Transit Gateway','directconnect/latest/UserGuide/direct-connect-transit-gateways.html']],
 questions:[
  ['After a circuit outage, 100 Mbps of control traffic must continue. A 200 Mbps bulk transfer may wait. The VPN sustains 200 Mbps. What is the lowest immediate cost response?',2,
   [['Let all 300 Mbps compete','Uncontrolled contention can affect the critical stream.'],['Buy another dedicated link immediately','Additional bandwidth has a cost and takes time to provision.'],['Pause the bulk transfer and prioritize control traffic','The critical 100 Mbps fits. Schedule the copy once the primary link returns.']]],
  ['The gateway receives packets but sends them to an unexpected VPC. Which evidence matters first?',1,
   [['Only the application logs','The intended app may have received nothing.'],['The incoming attachment’s route table and most specific match','The matching destination and attachment determine the next hop.'],['The size of the database','Database capacity cannot choose a network path.']]]
 ]
 },
 {
 slug:'analytics',title:'Analytics for a delivery fleet',chapter:12,task:'35',
 goal:'Turn live vehicle readings into a daily mileage report. Detect missing records and explain why a small result can still be expensive.',
 aim:'Read every requested day while scanning no more than 10 GB per day.',
 control:'Days requested',values:[1,7,30],unit:'',initial:1,
 nodes:[
  ['Kinesis',0,0,'queue','Vehicle devices publish time-stamped readings into Kinesis Data Streams. The fleet keeps the stream long enough to replay a short delivery interruption.'],
  ['Firehose',1,0,'edge','Amazon Data Firehose reads the stream, buffers records and delivers files into S3. Check the destination, delivery errors and data freshness if files stop arriving.'],
  ['Raw S3',2,0,'data','Keep the original files so a faulty transformation can be run again. One full day of raw files is 100 GB in this exercise.'],
  ['Glue job',2,2,'compute','The transformation removes duplicate readings, normalizes units and writes compressed Parquet files organized by day. Parquet groups values by column.'],
  ['Curated S3',1,2,'data','Each day occupies its own prefix. The Glue Data Catalog describes those partitions. A missing catalog entry can hide files from a query even though they exist in S3.'],
  ['Athena',0,2,'compute','Athena uses the catalog to locate files. Filtering on the day partition and reading only the required columns reduces how much data the query scans.']
 ],
 edges:[[0,1],[1,2],[2,3],[3,4],[4,5]],
 base:'Daily report',
 faults:[
  ['Delivery denied','New readings appear in Kinesis, but Firehose reports an access error and today’s raw file is missing.',0,
   [['Restore the delivery role’s access to the destination prefix','Correct the scoped S3 permission and recover the retained readings. Validate the missing interval and check for duplicates.'],
    ['Run the Glue job twice','Neither run can transform readings that never arrived in raw storage.'],
    ['Increase the Athena scan budget','Paying for a wider query does not recover the missing input.']]],
  ['Missing day','The raw and transformed files for today exist. The table uses explicit partitions and its catalog has no entry for today.',2,
   [['Re-upload all vehicle readings','This risks duplicate data and leaves catalog discovery unresolved.'],
    ['Increase Firehose throughput','The expected files are already in both storage locations.'],
    ['Register today’s partition at its correct S3 location','Update the table metadata, rerun the report and compare its totals with the source. Automate registration for future days.']]],
  ['Scan spike','A new query reads all 30 days of raw text and filters the event timestamps after scanning. Its results are correct but scans have grown.',1,
   [['Filter the result to ten rows','A smaller output alone gives no guarantee that the engine will read fewer source files.'],
    ['Query curated columns with a day partition filter','The engine can skip unrelated dates and read just the columns used for mileage.'],
    ['Replicate the raw text to another bucket','The query still scans a full copy of the raw text.']]]
 ],
 run(days,f,fix){
  const delivery=f===1&&!fix,hidden=f===2&&!fix,raw=f===3&&!fix
  const included=days-Number(delivery||hidden),scan=raw?3000:included*10
  return {route:delivery?[0,1]:raw?[0,1,2,5]:hidden?[0,1,2,3,4]:[0,1,2,3,4,5],
   trace:delivery?'Follow today’s missing reading to the delivery failure.':hidden?'The data reaches curated storage but is missing from the query’s catalog.':'Trace one reading from ingestion to the selected report.',
   labels:['Stream live',delivery?'Access denied':'Delivering',delivery?'Today missing':'100 GB/day',delivery?'No new input':'Parquet',hidden?'Day unlisted':delivery?'Stale':raw?'Bypassed':'By day',scan+' GB scan'],
   off:delivery?[2,3,4]:[],warn:delivery?[1]:hidden?[4]:raw?[5]:[],newEdge:raw?[2,5]:null,inactive:raw?[2,3,4]:[],
   stats:[['Days read',included+'/'+days],['GB scanned',scan],['Scan budget',days*10+' GB'],['Query units',scan/10]],
   ok:included===days&&scan<=days*10,headline:delivery?'Delivery failed':hidden?'Files exist but are undiscoverable':raw?'Reading the raw archive':'Complete report within budget',
   note:raw?'30 days × 100 GB = 3,000 GB. The final date filter narrows the result after the read.':`${included} available days × 10 GB = ${scan} GB. ${included<days?'A cheaper scan here hides an incomplete report. Check the day count.':'The dates and columns limit the scan.'}`,
   math:'The requested range ends today. The raw table has 30 unpartitioned days. The curated query reads 10 GB per selected day after compression and column selection. The faulty delivery is caught before any of today’s data arrives. Earlier days remain queryable.'}
 },
 security:'Limit the delivery role to its raw destination. Let the transformation job read raw data and write its curated prefix. Analysts should only see authorized columns and protected query results.',
 cost:'For comparison, one query unit buys a 10 GB scan in this model. Include stream retention, Firehose delivery, Glue processing and S3 storage in a real estimate.',
 sources:[154,155,159,160,163],more:[['Athena data layout','athena/latest/ug/performance-tuning-data-optimization-techniques.html']],
 questions:[
  ['Dispatch needs alarms within seconds. Finance needs one report per day. Which design supports both?',2,
   [['Wait for the daily Glue job for both','A batch arriving tomorrow misses the dispatch deadline.'],['Read every S3 file every second','Buffered delivery can delay new data even if queries run often.'],['Add a stream consumer for alerts and keep the S3 batch path','Dispatch can react as events arrive while finance uses the curated daily data.']]],
  ['A seven-day query scanned 60 GB and returned six days. All seven curated folders exist. What should you verify first?',0,
   [['Catalog partitions and query dates','The files are present. Check which folders the query can discover and select.'],['Reduce the 70 GB budget','A tighter spending limit cannot restore a missing date.'],['Increase stream retention','Longer retention can aid replay, but the curated records are already present.']]]
 ]
 }
].sort((a,b)=>a.chapter-b.chapter)

// These are independent replays. Keep choices in memory, away from the examination scores.
const architectureRuns=new Map()
const newArchitectureRun=lab=>({value:lab.initial,mode:lab.extra?4:0,repair:-1,step:0,answers:[]})
const architectureLink=lab=>'#services/architecture/'+lab.slug
function architectureList(labs=architectureLabs){
 return labs.map(lab=>`<a class="linkrow ar-link" href="${architectureLink(lab)}"><span class="pill">${pad(architectureLabs.indexOf(lab)+1)}</span><span><b>${safe(lab.title)}</b><small>After Chapter ${lab.chapter} · Task ${fmt(lab.task)}</small></span>${icon('right')}</a>`).join('')
}
function architectureIndex(){
 return `<div class="explain"><a class="textlink row" href="#path">${icon('left')} Learning path</a>
 <h1>Architecture labs</h1><p class="lead">Five companies need your help. Trace a working system, choose a failure and test a repair. Then defend your design when a requirement changes.</p>
 ${architectureLabs.map((lab,i)=>`<a href="${architectureLink(lab)}" class="ar-cover"><span class="mono">${pad(i+1)}</span><div><div class="cap">After Chapter ${lab.chapter} · Task ${fmt(lab.task)}</div><h2>${lab.title}</h2><p>${lab.goal}</p></div>${icon('arrow')}</a>`).join('')}
 <p class="small">Start with the store or pick the case for your current chapter. These are local simulations with illustrative numbers. Choices last until you reload. They do not count toward practice scores.</p></div>`
}
function architectureResult(lab,s){
 const fault=lab.faults[s.mode-1]
 const fixed=!!fault&&fault[2]===s.repair
 const model=lab.run(lab.values[s.value],s.mode,fixed)
 return {...model,fault,fixed}
}
function architectureAction(s,kind,i){
 if(kind==='mode')return {...s,mode:i,repair:-1,step:0}
 if(kind==='value')return {...s,value:i}
 if(kind==='step')return {...s,step:i}
 if(kind==='repair')return {...s,repair:i,step:0}
 if(kind==='answer'){
  const answers=s.answers.slice()
  answers[Math.floor(i/3)]=i%3
  return {...s,answers}
 }
 return s
}

const architectureSymbols={
 edge:['#117a69',portalIcons.dns],compute:['#376fa8',portalIcons.server],
 data:['#8353a4',portalIcons.db],hub:['#0c7787',portalIcons.balance],
 queue:['#a45826','M3 4H21V9H3Z M3 15H21V20H3Z M6 6.5H11 M6 17.5H11']
}
function architectureMap(lab,s,m,phone){
 const id=phone?'ar-phone':'ar-wide',columns=Math.max(...lab.nodes.map(n=>n[1]))+1
 const width=phone?348:860,height=phone?columns*102:240
 const rx=phone?78:87,ry=34
 const points=lab.nodes.map(([,col,row])=>phone?[88+row*86,51+102*col]:[96+668*col/(columns-1),56+64*row])
 const off=i=>m.off?.includes(i),warn=i=>m.warn?.includes(i)
 const edges=[...lab.edges,...(m.newEdge?[m.newEdge]:[])].map(([a,b,type],i)=>{
  const [x,y]=points[a],[endX,endY]=points[b],dx=endX-x,dy=endY-y
  const trim=Math.min((rx+2)/Math.abs(dx),(ry+2)/Math.abs(dy))
  const idle=m.inactive?.includes(i)||type==='alternate'&&!m.active?.includes(i)
  const blocked=off(a)||off(b)||warn(a)
  const color=idle?'idle':blocked?'blocked':type==='copy'?'copy':'live'
  return `<path class="ar-edge ar-${color}" d="M${x+dx*trim} ${y+dy*trim} L${endX-dx*trim} ${endY-dy*trim}" marker-end="url(#${id}-${color})"/>`
 }).join('')
 const nodes=lab.nodes.map(([label,,,type],i)=>{
  const [x,y]=points[i],[color,path]=architectureSymbols[type]
  const issue=warn(i)||off(i)
  return `<g class="ar-node" role="button" tabindex="0" aria-label="${safe(label+' · '+m.labels[i])}" aria-pressed="${s.step===i}" data-act="arch:step:${i}" transform="translate(${x-rx} ${y-ry})">
   <rect class="ar-tile${issue?' ar-error':''}" rx="11" width="${2*rx}" height="68"/>
   <rect x="9" y="18" width="31" height="31" rx="8" fill="${issue?'var(--hot)':color}"/>
   <path d="${path}" transform="translate(13 22) scale(.94)" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" fill="none"/>
   <text x="47" y="30" font-weight="620">${safe(label)}</text>
   <text x="47" y="48" class="ar-data" fill="${issue?'var(--hot)':'var(--sub)'}">${safe(m.labels[i])}</text>
  </g>`
 }).join('')
 return `<svg class="ar-diagram ${id}" role="group" aria-label="Select a service to inspect its role" viewBox="0 0 ${width} ${height}">
 <defs>${['idle','blocked','live','copy'].map(key=>`<marker id="${id}-${key}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path class="ar-${key}" d="M0 0L10 5L0 10Z"/></marker>`).join('')}</defs>
 ${edges}${nodes}</svg>`
}
function architectureButton(kind,i,label,selected,style='btn'){
 return `<button type="button" class="${style}${selected?' sel':''}" data-act="arch:${kind}:${i}"${selected===null?'':' aria-pressed="'+selected+'"'}>${safe(label)}</button>`
}
function architectureOptions(items,kind,offset,selected){
 return items.map(([text],i)=>architectureButton(kind,offset+i,text,selected===i,'option')).join('')
}
function architectureExercise(lab,s,m,prior){
 const changes=m.stats.filter(([,value],i)=>value!==prior.stats[i][1]).map(([name,value])=>{
  const prev=prior.stats.find(([label])=>label===name)
  return safe(name+' · '+prev[1]+' → '+value)
 }).join('<br>')
 const f=m.fault
 if(!f)return `<section class="ar-drill box"><b>${lab.extra&&s.mode===4?'Grow the store':'Try a failure'}</b><p>${lab.extra&&s.mode===4?'Raise traffic to 300 requests/s. Predict which part runs out of capacity first, then select Sale ready to compare the same traffic.':'Choose an incident above. Use the diagram and numbers to find where work stops before trying a repair.'}</p></section>`
 return `<section class="ar-drill"><div class="cap">Troubleshooting</div><h2>What would you change?</h2>
 <p>${safe(f[1])}</p>${architectureOptions(f[3],'repair',0,s.repair)}
 <div role="status">${s.repair<0?'':`<div class="box ${m.fixed?'':'warn'}"><b>${m.fixed?'Repair applied':'Fault still present'}</b><p>${safe(f[3][s.repair][1])}</p>
 ${m.fixed?`<p>${m.ok?'The replay meets this exercise’s target.':'The original fault is fixed. Check the remaining target above.'}</p>${changes?`<p>${changes}</p>`:''}<div class="row wraprow">${architectureButton('diagram',0,'See diagram',null)}${architectureButton('repair',-1,'Undo repair',null)}</div>`:''}</div>`}</div></section>`
}
function architectureQuiz(lab,s){
 return lab.questions.map(([question,right,options],n)=>{
  const picked=s.answers[n]
  return `<section class="ar-question"><div class="cap">Design decision ${n+1} of ${lab.questions.length}</div><h3>${safe(question)}</h3>
  ${architectureOptions(options,'answer',n*3,picked)}
  <div aria-live="polite">${picked===undefined?'':`<div class="box ${right===picked?'':'warn'}"><b>${right===picked?'Correct':'Try again'}</b><p>${safe(options[picked][1])}</p>
  ${right===picked?`<details><summary>Compare the other answers</summary>${options.filter((_,i)=>i!==right).map(([title,text])=>`<p><b>${safe(title)}</b><br>${safe(text)}</p>`).join('')}</details>`:''}</div>`}</div></section>`
 }).join('')
}
function architecturePage(){
 const lab=architectureLabs.find(l=>l.slug===location.hash.split('/')[2])
 if(!lab)return architectureIndex()
 const i=architectureLabs.indexOf(lab),s=architectureRuns.get(lab.slug)||newArchitectureRun(lab)
 const m=architectureResult(lab,s),next=architectureLabs[i+1]
 const modes=[...(lab.extra?[[4,lab.extra]]:[]),[0,lab.base],...lab.faults.map(([label],n)=>[n+1,label])]
 const current=lab.nodes[s.step],position=m.route.indexOf(s.step),following=m.route[position+1]
 const baseline=lab.run(lab.values[s.value],s.mode,false)
 return `<article class="ar-lab" data-lab="${lab.slug}">
 <div class="wide wraprow"><a href="#services/architecture" class="textlink row">${icon('left')} All five labs</a>${architectureButton('reset',0,'Reset lab',null)}</div>
 <div class="cap section">Architecture lab ${i+1} of 5 · After Chapter ${lab.chapter}</div>
 <h1>${lab.title}</h1><p class="lead">${lab.goal}</p>
 <div class="ar-sim">
  <div class="ar-settings">
   <div role="group" aria-label="${lab.control}"><small>${lab.control}</small><div class="row wraprow">${lab.values.map((v,j)=>architectureButton('value',j,v+lab.unit,j===s.value)).join('')}</div></div>
   <label><small>Scenario</small><select id="ar-mode">${modes.map(([n,label])=>`<option value="${n}" ${s.mode===n?'selected':''}>${safe(label)}</option>`).join('')}</select></label>
  </div>
  <div class="ar-canvas">${architectureMap(lab,s,m,false)}${architectureMap(lab,s,m,true)}
   <div class="ar-legend"><span>Active</span><span>Idle</span><span>Check here</span>${lab.edges.some(e=>e[2]==='copy')?'<span>Replication</span>':''}</div>
  </div>
  <div class="ar-stats">${m.stats.map(([label,val],j)=>`<div><small>${label}</small><strong>${safe(val)}</strong>${m.fixed&&val!==baseline.stats[j][1]?`<small>Before · ${safe(baseline.stats[j][1])}</small>`:''}</div>`).join('')}</div>
  <div class="ar-outcome ${m.ok?'':'ar-attention'}" role="status"><b>${m.headline}</b> · ${safe(m.note)}</div>
  <div class="ar-trace">
   <div class="wide wraprow"><b>${position<0?'Inspect':(position+1)+'/'+m.route.length} · ${safe(current[0])}</b><div class="row">${position>0?architectureButton('back',m.route[position-1],'Back',null):''}${architectureButton('next',following??0,position<0?'Start trace':following===undefined?'Restart trace':'Next step →',null)}</div></div>
   <p>${safe(current[4])}</p>
   <small>${position<0?'This component is outside the traced path.':safe(m.trace)}</small>
  </div>
 </div>
 <p class="small">Select a node to inspect it. Choose an incident and scroll down to try a repair. All figures are illustrative.</p>
 <div class="ar-body">
 <p><b>Target</b> · ${safe(lab.aim)}</p>
 ${architectureExercise(lab,s,m,baseline)}
 <details data-keep="math"><summary>Check the calculation</summary><p>${safe(m.math)}</p></details>
 <div class="ar-trade"><section><h3>Protect the system</h3><p>${safe(lab.security)}</p></section><section><h3>What drives cost?</h3><p>${safe(lab.cost)}</p></section></div>
 <h2 class="section">Apply the design</h2>
 <p>These two questions use new requirements. Answers are ungraded and independent of the simulation.</p>
 ${architectureQuiz(lab,s)}
 <details data-keep="refs"><summary>Review lessons and AWS references</summary>
 ${lab.sources.map(id=>`<p><a class="textlink" href="#lesson/${id}">${safe(lessons[id].title)}</a><br>${primaryLink(id)}</p>`).join('')}
 ${(lab.more||[]).map(([label,url])=>sourceLink(referenceURL(url),label)).join('')}
 </details>
 <div class="row wraprow section"><a class="btn" href="#workshop/${lab.task}">Workshop ${fmt(lab.task)}</a>${next?`<a class="btn primary" href="${architectureLink(next)}">Next · ${next.title} →</a>`:'<a class="btn primary" href="#guide/compare">Review service comparisons →</a>'}</div>
 </div></article>`
}
function updateArchitecture(control,kind,i){
 const old=$('.ar-lab')
 if(kind==='diagram'){
  $('#ar-mode').focus({preventScroll:true})
  $('.ar-sim').scrollIntoView({block:'start'})
  return
 }
 const lab=architectureLabs.find(l=>l.slug===old.dataset.lab)
 const s=architectureRuns.get(lab.slug)||newArchitectureRun(lab)
 const saved=[...old.querySelectorAll('[data-keep][open]')].map(d=>d.dataset.keep)
 const top=control.getBoundingClientRect().top
 const target=control.dataset.act
 const mapClass=kind==='step'&&control.closest('svg').classList.contains('ar-phone')?'ar-phone':'ar-wide'
 architectureRuns.set(lab.slug,kind==='reset'?newArchitectureRun(lab):architectureAction(s,['next','back'].includes(kind)?'step':kind,i))
 old.outerHTML=architecturePage()
 if(kind!=='reset')for(const id of saved)$(`[data-keep="${id}"]`).open=true
 let focus=$(`[data-act="${target}"]`)
 if(kind==='mode')focus=$('#ar-mode')
 if(kind==='step')focus=$(`.${mapClass} [data-act="${target}"]`)
 if(kind==='next'||kind==='back')focus=$(`[data-act^="arch:${kind}:"]`)||$('[data-act^="arch:next:"]')
 if(!focus&&kind==='repair')focus=$('.ar-drill .option')
 if(focus){
  focus.focus({preventScroll:true})
  if(kind!=='reset')window.scrollBy(0,focus.getBoundingClientRect().top-top)
  const result=kind==='repair'?$('.ar-drill [role="status"]'):kind==='answer'?focus.closest('section').querySelector('[aria-live]'):['step','next','back'].includes(kind)?$('.ar-trace'):null
  if(result&&result.getBoundingClientRect().bottom>innerHeight-8)result.scrollIntoView({block:'nearest'})
 }
}
