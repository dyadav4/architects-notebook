// Keys are stable course lesson IDs. Each choice contains a label, three observations and the reasoning.
const workedScenarios={
 19:{
  title:"Can a visiting auditor open the report?",
  setup:"A staff member in the college account wants to read a file through the finance account’s Audit role. Their own policy allows them to request this role. Assume no other grants, restrictions or encryption keys are involved.",
  labels:["Finance trusts staff","Role session","Report"],
  choices:[
   ["No trust","No","Denied","Unreachable","The request stops before the auditor gets a badge. The finance role must trust the intended caller. Adding file access to an unusable role would leave the first problem in place."],
   ["Trust only","Yes","Issued","Denied","The auditor can now enter as the Audit role. The role still lacks permission to read the report. Check the action the session tried to perform."],
   ["Allow this report","Yes","Issued","Readable","Grant the role permission to read just the required file. The caller can now assume the role and use it for the approved action. Permission to delete the file remains outside this grant."]
  ],
  source:"IAM/latest/UserGuide/tutorial_cross-account-with-roles.html"
 },
 21:{
  title:"Which college is the vendor acting for?",
  setup:"One trusted reporting vendor serves North and South. Each college has its own role. North expects the vendor’s North identifier. The vendor selects the identifier from the signed-in customer’s account.",
  labels:["Customer","ID sent to North","North role"],
  choices:[
   ["North request","North","North ID","Accepted","North trusts the vendor and the identifier matches. The vendor can request a session. The role’s permissions still determine what reports it can read."],
   ["South request","South","South ID","Denied","If a South job accidentally names North’s role, North’s trust check catches the mismatched identifier. A unique role name alone would leave the vendor responsible for spotting the mix-up."],
   ["Remove ID check","South","South ID","Accepted","The same vendor is trusted by both customers. With only that identity check, North cannot distinguish which customer the vendor represents. Restore the customer-specific condition."]
  ],
  source:"IAM/latest/UserGuide/id_roles_common-scenarios_third-party.html"
 },
 22:{
  title:"How many separate staff logins are needed?",
  setup:"Four tutors already use the college directory. Each needs the same read-only access in three AWS accounts. Compare how the college can manage the twelve tutor-to-account relationships.",
  labels:["Directory group","Account assignments","Home for changes"],
  choices:[
   ["Individual IAM users","None","12 users","Each account","Four separate users in each of three accounts means twelve records to manage, in addition to the college directory. A departure requires checking each account."],
   ["Group in one account","Tutors","1 of 3","Directory","Assigning the Tutors group and permission set to one account covers four people there. It does not extend that access to the other two accounts."],
   ["Group in all three","Tutors","3 of 3","Directory","Assign the same permission set to the group for each required account. The tutors use their existing login. On departure, remove group membership and consider any sessions already in progress."]
  ],
  source:"singlesignon/latest/userguide/permissionsetsconcept.html"
 },
 25:{
  title:"Should the researcher be allowed to edit this server?",
  setup:"The only rule allows an edit when a researcher’s trusted Project tag matches the resource’s Project tag. The action supports these conditions. A project administrator controls the resource labels.",
  labels:["Researcher","Server","Edit"],
  choices:[
   ["Matching tags","Library","Library","Allowed","Both labels identify the same project. A new Library server can use the existing rule without adding its individual identifier to a policy."],
   ["Different project","Library","Physics","Denied","The comparison fails. The researcher still has the same identity, but the requested resource belongs to another team."],
   ["Missing label","Library","Missing","Denied","The required equality test has no matching resource value. Have the authorized administrator classify the server. Letting a researcher assign arbitrary project labels would undermine this boundary."]
  ],
  source:"IAM/latest/UserGuide/introduction_attribute-based-access-control.html"
 },
 30:{
  title:"What must survive beside an encrypted transcript?",
  setup:"The portal encrypts each transcript locally with a data key. AWS KMS protects a stored copy of that data key. After saving the encrypted file the app discards its temporary readable key. Keep all other required metadata unchanged.",
  labels:["Encrypted file","Wrapped data key","Read later"],
  choices:[
   ["Keep only the file","Saved","Missing","Blocked","The file contains protected content. The application has lost its copy of the key needed to read that content. A newly generated key would be different."],
   ["Keep both, deny key use","Saved","Saved","Blocked","Storage is complete, but this reader lacks permission to ask KMS to recover the data key. Check the authorized reader’s key access separately from its file access."],
   ["Keep both, allow key use","Saved","Saved","Readable","An authorized program sends the small wrapped key to KMS. It uses the returned data key briefly to read the file locally. The large transcript stays in the application’s data path."]
  ],
  source:"kms/latest/developerguide/concepts.html"
 },
 31:{
  title:"What happens to last year’s encrypted diplomas?",
  setup:"Diplomas were protected with eligible KMS key A. An auditor asks whether the key ID on old files will change. Compare a rotation with a separately planned rewrite. Assume all required key permissions remain available.",
  labels:["Old diplomas","New diplomas","Old files rewritten"],
  choices:[
   ["Before rotation","Key A","Key A","No","A identifies a logical key. The application stores information about which key protected each document so an authorized reader can retrieve it later."],
   ["Rotate A","Key A","Key A","No","KMS uses new material for future encryption and keeps earlier material available for older data. The logical key identity stays the same. Old files remain where they were."],
   ["Migrate to B","Key B","Key B","Yes","In this separate plan the team changes new writes and copies each current diploma under B. Verify reads and account for historical versions and backups that may still require A."]
  ],
  source:"kms/latest/developerguide/rotate-keys.html"
 },
 34:{
  title:"Which setting belongs in which place?",
  setup:"The portal has a room limit, a database password and a feature that must roll out gradually. A named setting, a credential and a monitored release create different operational jobs.",
  labels:["Value","Mechanism","Owner of change"],
  choices:[
   ["Room limit","40 seats","Parameter Store","Portal team","Use a descriptive path such as /prod/labs/limit. Keep test and production settings separate. Check who can read a parent path before placing sensitive child values there."],
   ["Rotating password","Secret","Secrets Manager","Rotation process","An encrypted parameter can store sensitive text. Changing a password also requires updating the database and refreshing clients. Use managed rotation where supported when that work must happen automatically."],
   ["Gradual release","Feature flag","AppConfig","Rollout policy","A feature flag enables a change for selected users. A staged deployment with checks and rollback addresses release risk. A plain value in a hierarchy supplies no rollout plan by itself."]
  ],
  source:"systems-manager/latest/userguide/sysman-paramstore-hierarchies.html"
 },
 47:{
  title:"Can the lab download updates without accepting new connections?",
  setup:"A private lab server uses a globally routable IPv6 address. Its software repository also supports IPv6. Assume address and traffic rules would allow either direction. Compare just the gateway behavior for the default IPv6 route.",
  labels:["Gateway","Server starts","Internet starts"],
  choices:[
   ["No default route","None","No path","No path","The address identifies the server, but the subnet lacks a path to the internet. Naming the destination with DNS cannot supply that path."],
   ["Ordinary gateway","Internet","Possible","Possible","An ordinary internet gateway can support connections initiated from either direction. Other traffic controls can still impose restrictions."],
   ["Egress only","Egress-only","Possible","Blocked","The gateway recognizes replies to connections opened from inside and blocks new connections from outside. Reaching an IPv4-only repository would be a separate translation problem."]
  ],
  source:"vpc/latest/userguide/egress-only-internet-gateway.html"
 },
 52:{
  title:"Where do the 80 GB of course files travel?",
  setup:"An app in a private subnet reads 80 GB from same-Region S3. Its default route uses a NAT gateway. A new S3 gateway endpoint exists. Assume the bucket permits the requested reads and all 80 GB are file payload.",
  labels:["Subnet route","Read outcome","Payload through NAT"],
  choices:[
   ["Associate wrong table","Default","Succeeds","80 GB","The new route belongs to another subnet’s table. This app continues to use its original internet path and still incurs NAT processing for this transfer."],
   ["Associate app table","S3 endpoint","Succeeds","0 GB","The S3 destination matches the service route more specifically than the default. The 80 GB still moves, but the app avoids sending that payload through NAT."],
   ["Restrict endpoint","S3 endpoint","Denied","0 GB","Now the endpoint policy excludes the bucket. The chosen route still leads to the endpoint. A denied request does not fall back to NAT. Verify the policy and the route independently."]
  ],
  source:"vpc/latest/privatelink/vpc-endpoints-s3.html"
 },
 6:{
  title:"Will Maya’s draft survive a server failure?",
  setup:"Maya saves two course choices through server A. The next request goes to server B because A has failed. Both servers can authenticate Maya. Compare three ways of remembering the draft.",
  labels:["Saved at","Next server","Courses found"],
  choices:[
   ["Local memory","A only","B","0 of 2","B has its own memory. The application still loads, but the two selections were stored only on the failed machine. A working replacement cannot reconstruct them."],
   ["Prefer server A","A only","B","0 of 2","Sending a returning browser to the same machine is called a sticky session. It masks this problem while A works. After A fails the replacement still lacks the choices."],
   ["Shared database","Shared store","B","2 of 2","The browser sends a session identifier. B checks that Maya owns the session and fetches its saved choices. The shared store also needs a recovery plan."]
  ],
  source:"wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_stateless.html"
 },
 9:{
  title:"Which layer checks the last seat?",
  setup:"A student sends a booking request. The page shows one seat, but another student may already have taken it. Decide where to check the rule and where to save the result.",
  labels:["Student reaches","Rule checked by","Possible result"],
  choices:[
   ["Browser decides","Web page","Old screen","Stale decision","The screen can help students choose, but it only shows the last value it received. A second browser may be acting on the same value."],
   ["Browser writes directly","Database","Client code","Excess access","Giving the browser direct write access exposes the data layer and relies on client behavior. A public app endpoint can accept a narrower request such as “book this lab.”"],
   ["App and database","App endpoint","App and DB","One winner","The app verifies the student. The database reduces the seat count only if a seat remains and records the booking in the same transaction. If either change fails, neither is kept."]
  ],
  source:"https://aws.amazon.com/blogs/architecture/building-a-three-tier-architecture-on-a-budget/"
 },
 11:{
  title:"Can all 15 lab machines start?",
  setup:"The class needs 15 machines with four virtual CPUs each. The relevant regional quota is 64 virtual CPUs and eight are already in use. Ignore other limits to isolate quota arithmetic.",
  labels:["Quota","Free virtual CPUs","New machines allowed"],
  choices:[
   ["Keep quota","64","56","14","Subtract eight before dividing by four. The new machines need 60 virtual CPUs. The request exceeds the remaining allowance by four even though 60 is below 64."],
   ["Release old lab","64","64","16","If the old lab has finished and its eight units are released, the class fits with four virtual CPUs to spare. Verify that the old workloads really can stop."],
   ["Raise quota to 68","68","60","15","With eight still in use, exactly 60 remain. Quota approval permits the request. If launch timing is critical, check actual capacity in the required zone separately."]
  ],
  source:"AWSEC2/latest/UserGuide/ec2-on-demand-instances.html"
 },
 64:{
  title:"Will the last submitted assignment finish?",
  setup:"A worker needs 75 seconds to finish saving an assignment. At time zero its group starts a planned shutdown. The app stops taking new work. Assume no hardware failure, no extra retries and no saved checkpoint.",
  labels:["Wait allowed","Time needed","Work saved"],
  choices:[
   ["Stop immediately","0 s","75 s","No","A termination request does not imply that the application has finished. The unfinished upload needs a way to resume or be safely retried."],
   ["Wait 60 seconds","60 s","75 s","No","The hook reaches its configured timeout with 15 seconds of work left. A hook should have an explicit timeout plan for jobs that run longer than expected."],
   ["Wait up to 120 seconds","120 s","75 s","Yes","The worker saves the result and signals completion at 75 seconds. It can exit before the timeout. A durable checkpoint still matters if the host fails abruptly."]
  ],
  source:"autoscaling/ec2/userguide/lifecycle-hooks.html"
 },
 66:{
  title:"What can three voting servers survive?",
  setup:"A service needs two of three votes. Compare three possible placements and the specified failure. Assume each surviving server can communicate with the others. Distinct racks in one building may still share a zone.",
  labels:["Placement","Failure","Votes left"],
  choices:[
   ["Same rack","1 rack","That rack","0 of 3","This hypothetical placement lets one rack fault remove every voter. Counting servers alone overstates resilience when they share the same equipment."],
   ["Separate racks","3 racks, 1 zone","One rack","2 of 3","Rack-level spread keeps the other two voters available. The service retains its majority after the modeled rack failure."],
   ["Lose the zone","3 racks, 1 zone","Whole zone","0 of 3","Rack separation cannot protect against losing the entire zone. To tolerate that event, consider one voter in each of three zones and test the resulting latency."]
  ],
  source:"AWSEC2/latest/UserGuide/placement-strategies.html"
 },
 67:{
  title:"Can the archive rebuild a missing block?",
  setup:"A database runs on three placement partitions with separate sets of racks. It stores three copies of a particular block. Partition A becomes unavailable. Each letter below represents where one copy lives.",
  labels:["Copy locations","Copies lost","Readable copies"],
  choices:[
   ["All on A","A · A · A","3","0","The infrastructure supplied three isolated partitions, but the database selected only A for this block. Spreading other blocks cannot recover this one."],
   ["Two on A","A · A · B","2","1","B still has the block. There is little margin until another replica is built. A readable copy alone may be insufficient for a database that needs a voting majority."],
   ["One in each","A · B · C","1","2","The software used the placement information when assigning replicas. Two copies survive the modeled failure. Check zone placement separately if an entire zone can fail."]
  ],
  source:"AWSEC2/latest/UserGuide/placement-strategies.html"
 },
 71:{
  title:"Why does the student still see the old logo?",
  setup:"The college replaces blue.png at the same S3 key with a green image. S3 reports success. There are no later writes. A browser and an edge cache both hold an unexpired blue copy.",
  labels:["Read from","Bucket contacted","Color"],
  choices:[
   ["Original bucket","Current key","Yes","Green","A direct read of the current key from the source bucket after the completed overwrite sees the new data. Verify the bucket and key before drawing conclusions."],
   ["Browser cache","Local copy","No","Blue","The browser reuses the earlier response. S3 never received this request. A fresh direct read helps separate local caching from storage behavior."],
   ["Edge cache","Nearby copy","No","Blue","Even a new browser may receive the old image from a shared cache. Use a new asset name for a release or arrange invalidation when the name must stay fixed."]
  ],
  source:"AmazonS3/latest/userguide/Welcome.html"
 },
 79:{
  title:"Can an archived transcript disappear from a normal lookup?",
  setup:"The college protected version V1 with an active compliance retention period. Versioning stays enabled. Start each experiment from V1 alone. Assume the caller otherwise has the requested S3 permissions.",
  labels:["Action","Current lookup","V1"],
  choices:[
   ["Delete V1 by ID","Delete version","V1","Protected","The service rejects permanent deletion of that protected version before retention ends. The object remains current in this experiment."],
   ["Delete by name","Add marker","Hidden","Protected","An ordinary delete can place a marker over a retained version. A lookup by name now appears empty. An authorized reader can still retrieve V1 by version ID."],
   ["Upload revision","Create V2","V2","Protected","The current name points at V2 while V1 remains unchanged. Verify retention on each required version and retain the permissions and keys needed to read it."]
  ],
  source:"AmazonS3/latest/userguide/object-lock.html"
 },
 83:{
  title:"Why did one photo trigger repeated work?",
  setup:"The portal stores originals under incoming/ and writes thumbnails under thumbs/. Two notifications arrive for the same uploaded version. Predict the number of rendering runs under each rule. Assume sequential delivery for the two attempts.",
  labels:["Watched path","Repeat handling","Renders"],
  choices:[
   ["Watch all uploads","Both paths","None","Can repeat","A thumbnail upload can trigger the very process that created it. Additional writes can create yet more events. Limit the trigger to original images before testing repeats."],
   ["Filter originals","incoming/","None","2","The filter stops the output loop. Both notifications for the original still qualify. A second render can waste compute even if it overwrites the same thumbnail."],
   ["Remember versions","incoming/","Stored outcome","1","Use bucket, key and version ID as the work identifier. An atomic claim coordinates workers. Store the finished result, handle interrupted claims and recognize later successful retries."]
  ],
  source:"AmazonS3/latest/userguide/EventNotifications.html"
 },
 86:{
  title:"Which disk limit stops the import?",
  setup:"The database needs 6,000 operations per second, each transferring 32 KiB. That requires 187.5 MiB per second. Assume a supported gp3 configuration and sufficient instance bandwidth. Compare the two volume limits independently.",
  labels:["Operations per second","Throughput limit","Workload fits"],
  choices:[
   ["Lower operation limit","3,000","250 MiB/s","No","The transfer rate looks sufficient, but the volume can handle only half the required operations. Buying more throughput alone leaves that limit unchanged."],
   ["Lower byte limit","6,000","125 MiB/s","No","Each operation moves 32 KiB. Multiply 6,000 by 32 and divide by 1,024. The 187.5 MiB/s requirement exceeds the byte limit even though the operation count fits."],
   ["Raise both","7,000","250 MiB/s","On paper","Both modeled limits exceed demand. Verify the machine’s own EBS limits and measure actual latency under peak load before committing to the configuration."]
  ],
  source:"ebs/latest/userguide/general-purpose.html"
 },
 90:{
  title:"Why does Linux still show a full disk?",
  setup:"The college increases a 200 GiB EBS disk to 500 GiB. The existing partition contains one file system. Nothing grows automatically in this example. Compare what the application can use after each step.",
  labels:["Disk","Partition","File system"],
  choices:[
   ["Resize disk","500 GiB","200 GiB","200 GiB","The operating system can see the larger disk, but the application writes inside the original file system. The extra 300 GiB is still outside the partition."],
   ["Extend partition","500 GiB","500 GiB","200 GiB","The partition now covers the additional space. The file system has its own size and still reports the previous limit."],
   ["Grow file system","500 GiB","500 GiB","500 GiB","After protecting the data with a backup and using the correct resize method for this layout, the file system can use the extra space. Formatting an existing disk would destroy its contents."]
  ],
  source:"ebs/latest/userguide/recognize-expanded-volume-linux.html"
 },
 92:{
  title:"Who owns the uploaded lab report?",
  setup:"A mounted EFS directory belongs to numeric user 2001. Only its owner may write. The application normally runs as user 1000. Assume network and IAM checks pass and no other restrictions apply.",
  labels:["Access point","Effective user","Save"],
  choices:[
   ["No enforced identity","None","1000","Denied","The client reached the shared file system. The directory still checks the numeric identity used for the write. An open network path alone cannot make that identity the owner."],
   ["Set directory only","Lab root","1000","Denied","Starting in the correct directory controls the path the client sees. It does not change who the file system considers to be writing."],
   ["Enforce lab identity","Lab root","2001","Allowed","EFS applies the configured identity to operations through this access point. If the isolation depends on this behavior, restrict clients to the approved access point and check other mount paths."]
  ],
  source:"efs/latest/ug/efs-access-points.html"
 },
 102:{
  title:"Where can the registrar send reports?",
  setup:"The portal needs automatic recovery if the writer fails. A nightly report can tolerate slightly older data. Compare three RDS deployments for a supported engine. Count only the extra instances that accept application reads.",
  labels:["Deployment","Extra readers","Automatic standby"],
  choices:[
   ["Single instance","One writer","0","None","Reports and enrollment updates compete on the same machine. A backup can support a later restore, but it is not a running standby."],
   ["Multi-AZ instance","Writer + standby","0","Yes","The standby receives changes synchronously and can take over after a failure. Ordinary reports cannot use that standby. The reporting load remains on the writer."],
   ["Multi-AZ cluster","Writer + 2 readers","2","Yes","Direct new reporting connections to the reader endpoint. A reader can take over if the writer fails. Keep immediate booking confirmations on the writer when a delayed result would cause confusion."]
  ],
  source:"AmazonRDS/latest/UserGuide/multi-az-db-clusters-concepts.html"
 },
 106:{
  title:"Will every confirmed seat reach the recovery Region?",
  setup:"An Aurora global database accepts one booking each second. At 10:00:00 the secondary contains every booking through 09:59:56. Four later confirmations exist only in the primary. Assume no other writes.",
  labels:["Primary","Secondary","Bookings at risk"],
  choices:[
   ["Fail over now","Unavailable","4 behind","4","The other Region is usable, but it did not receive the final four confirmations. Check which booking IDs are missing before accepting conflicting seat requests."],
   ["Planned switchover","Healthy","Caught up","0 here","When both sides work, coordinate the switch and synchronize the planned change. With all four records verified at the destination, the modeled gap is closed. Redirect writer connections."],
   ["Add local readers","Unavailable","4 behind","4","Additional readers in the secondary can serve more queries. They share the data that arrived there. They cannot reconstruct changes that never reached their Region."]
  ],
  source:"AmazonRDS/latest/AuroraUserGuide/aurora-global-database-disaster-recovery.html"
 },
 110:{
  title:"Will an overnight import fit?",
  setup:"The database has 100 GiB allocated and uses 90 GiB. An import adds 55 GiB of rows plus 15 GiB for indexes and working space. Peak usage will be 160 GiB. Compare three storage plans.",
  labels:["Starting allocation","Growth ceiling","Peak margin"],
  choices:[
   ["Ceiling of 150","100 GiB","150 GiB","10 GiB short","Even instant growth to the limit leaves a shortfall. Count indexes and temporary work as well as the imported rows."],
   ["Raise ceiling to 200","100 GiB","200 GiB","40 GiB possible","The limit allows enough eventual space. Only 10 GiB is free now. A fast import could exhaust that space before an automatic increase completes."],
   ["Allocate 180 first","180 GiB","200 GiB","20 GiB ready","Wait for the planned change to finish and verify actual free space before loading. This buys headroom at the cost of paying for a larger disk after the import too."]
  ],
  source:"AmazonRDS/latest/UserGuide/USER_PIOPS.Autoscaling.html"
 },
 111:{
  title:"Why does a ten-row result take so long?",
  setup:"The registrar wants Maya’s ten newest bookings. One million rows include 200 for Maya. Compare illustrative execution plans for a PostgreSQL table with no other filters. Count candidate records, ignoring index navigation and physical disk reads.",
  labels:["Lookup path","Candidates","Sort required"],
  choices:[
   ["Scan all","Table","1,000,000","Yes","The engine checks every row to identify Maya’s 200 bookings, then selects the newest ten. A short answer can still require a large search."],
   ["Index student ID","Student","200","Yes","The index narrows the search to the right student. The matching entries in this plan are unordered by date, so the engine still needs the newest ten from those 200."],
   ["Index ID and time","Student + time","10","No","A matching ordered index lets this plan start at Maya’s newest entry and stop after ten. Check the real execution plan and the extra cost of maintaining the index on every write."]
  ],
  source:"https://www.postgresql.org/docs/current/indexes-multicolumn.html"
 },
 117:{
  title:"Why can a serverless table still slow down?",
  setup:"A DynamoDB on-demand table sees a registration rush. All writes are small. Assume the account has adequate quota. Compare a table limit, an uneven key design and a tested traffic pattern.",
  labels:["Key distribution","Table limit","First check"],
  choices:[
   ["One busy item","Concentrated","No custom cap","Hot key","Every worker updates the same course counter. Check for concentrated traffic before buying more capacity. If you distribute the updates, plan how to keep the final seat count correct."],
   ["Custom maximum","Even","Below demand","Configured cap","Traffic spreads across many keys, but the chosen maximum is below sustained demand. Review throttling metrics and the budget before raising it. A billing mode change alone misses this constraint."],
   ["Tested ramp","Even","Above demand","Peak readiness","The team rehearses the expected increase and checks the table’s warm throughput, meaning the rate it can handle immediately. Monitor retries and latency even after a successful rehearsal."]
  ],
  source:"amazondynamodb/latest/developerguide/on-demand-capacity-mode.html"
 },
 120:{
  title:"What if a booking fails halfway through?",
  setup:"An enrollment needs one seat deduction and one student record. The student record fails a condition because it already exists. Compare the database state after this attempt. Treat sending a confirmation as a separate external action.",
  labels:["Seat deduction","New record","Email"],
  choices:[
   ["Separate writes","Saved","Rejected","None","The first write committed before the second failed. Now the counter is wrong. Repair requires identifying which attempted booking caused the extra deduction."],
   ["Transaction","Reversed","Rejected","None","The condition fails and the group of changes does not commit. The previous seat count survives. Check the existing booking before deciding what response to give the student."],
   ["New valid booking","Saved","Saved","Queued later","Now use a new ID and include a pending email record in the same transaction. After it commits, a worker sends the email using that ID to recognize retries. Email delivery is a separate operation."]
  ],
  source:"amazondynamodb/latest/developerguide/transaction-apis.html"
 },
 121:{
  title:"When should the portal sign Maya out?",
  setup:"A session expires at noon. DynamoDB time to live is enabled. Assume the item remains in the table until 14:00. The portal verifies the stored expiration against its clock on every request.",
  labels:["Request time","Record present","Session valid"],
  choices:[
   ["Before noon","11:59","Yes","Yes","The session is present and has time remaining. The portal can continue checking what Maya may do. Store the expiration timestamp in seconds using the required numeric format."],
   ["After expiry","12:01","Yes","No","The record can be read, but the timestamp has passed. Reject the session now. Treating the mere presence of the item as authorization would extend access unintentionally."],
   ["After cleanup","14:01","No","No","The storage cleanup has finally happened in this example. The access decision was already enforced at noon. The illustrated deletion time is not a service deadline."]
  ],
  source:"amazondynamodb/latest/developerguide/TTL.html"
 },
 123:{
  title:"Why does a new course disappear from the list?",
  setup:"An application uses DynamoDB Accelerator (DAX). A query cached the list of two physics courses. A third course is then saved through DAX. The list entry is still within its cache lifetime. Assume no other writes.",
  labels:["Read path","Result","Freshness"],
  choices:[
   ["Repeat the list","Query cache","2 courses","Older list","The cached result belongs to a query, separate from entries for individual courses. Writing a new item does not automatically rebuild every cached list that could include it."],
   ["Confirm by ID","Strong table read","New course","Current item","Ask for the saved course by its key using a strongly consistent table read. DAX passes that read through to DynamoDB. This confirms one course without relying on a cached list."],
   ["After list expiry","New query","3 courses","Refreshed","Assume the new item is visible to the underlying query by now. Once the query entry expires, a fresh lookup can repopulate the list. Choose a lifetime that suits the delay users can tolerate."]
  ],
  source:"amazondynamodb/latest/developerguide/DAX.consistency.html"
 },
 129:{
  title:"Which portal server should receive the next request?",
  setup:"An Application Load Balancer has two registered targets. One can accept connections but cannot load courses. Assume the selected health test has run enough times to reach its threshold and default fail-open behavior applies.",
  labels:["Test","Healthy targets","Routing"],
  choices:[
   ["Static welcome page","Always answers","2","Both","Both servers can return the static page. The check misses the broken application handler, so some students still reach a failing server."],
   ["Course readiness","Essential work","1","Healthy one","The test checks the minimum work needed to serve the portal. Only one target passes. Verify that it has enough capacity to handle the registration load alone."],
   ["Optional news feed","Both fail","0","Both possible","A shared optional feed fails on both targets. When all registered targets are unhealthy the load balancer can fail open. A fragile check can therefore send requests back to unhealthy targets."]
  ],
  source:"elasticloadbalancing/latest/application/target-group-health-checks.html"
 },
 130:{
  title:"Can a lecturer finish downloading a report?",
  setup:"A healthy target starts draining with 80 seconds left on an active download. No new requests go to it. Compare the load balancer’s wait with the time the app stays alive. Assume no other timeouts.",
  labels:["Drain window","App stays up","Download"],
  choices:[
   ["Stop app first","120 s","10 s","Interrupted","The target closes the connection after ten seconds. A longer load balancer delay cannot keep an application process running."],
   ["Short drain","30 s","120 s","At risk","The application is ready to continue, but the protected wait ends before the transfer is expected to finish. Align both timers with the longest request you intend to support."],
   ["Coordinate both","120 s","120 s","Completes","The 80-second transfer fits inside both limits. A much longer export may be better as a background job that produces a downloadable file."]
  ],
  source:"elasticloadbalancing/latest/application/edit-target-group-attributes.html"
 },
 137:{
  title:"Can a student bypass the course website?",
  setup:"The college serves a private PDF through CloudFront from a regular S3 bucket. An authorized viewer reaches the distribution. Assume a cache miss and no other object grants. Compare the request to S3 with a separate anonymous direct read.",
  labels:["CloudFront request","Direct S3 read","Goal met"],
  choices:[
   ["Public bucket","Allowed","Allowed","No","The file is visible through the website and directly. Even a well-designed sign-in page cannot control an independent public download path."],
   ["Block public reads only","Denied","Denied","No","The file is private, but the distribution lacks permission to fetch it. The viewer can be authorized by the website and still see an origin error."],
   ["OAC and scoped policy","Allowed","Denied","Yes","Origin access control signs CloudFront’s request. A bucket policy permits the intended distribution. The college must still enforce which viewers may use that distribution."]
  ],
  source:"AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html"
 },
 138:{
  title:"Why did a French visitor get an English timetable?",
  setup:"Two visitors request the same public page. The first requests English, the second French. The origin respects the language header. Assume a cold cache and a valid lifetime for both requests. Then a third visitor requests French.",
  labels:["Key includes","Second visitor","Third visitor"],
  choices:[
   ["Path only","Page path","English","English","The first English response occupies the shared entry. The second request never reaches the origin. Forwarding language on misses cannot distinguish two hits with the same key."],
   ["Path and language","Language","French","French hit","The French request gets its own entry. The next French visitor reuses it. Normalize equivalent language values if they produce the same page."],
   ["Unique request ID","Request ID","French","French miss","Each request gets a different key. The origin supplies the right page every time, but there is no reuse. Keep tracing IDs out of the key when they do not change the content."]
  ],
  source:"AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html"
 },
 141:{
  title:"How many database queries could run at once?",
  setup:"The database can handle 80 simultaneous operations. Other apps need 20 of those slots. Each Lambda invocation can issue two queries in parallel. Assume enough demand to use every available invocation at once.",
  labels:["Concurrent runs","Query slots needed","Slots left for others"],
  choices:[
   ["Reserve 60","60","120","40 over total","Multiplying 60 by two gives 120. The functions alone can exceed the entire database limit. One running function is not necessarily one database operation."],
   ["Reserve 30","30","60","20","Subtract the 20 protected slots from 80, then divide by two. A reserved concurrency limit of 30 fits the model exactly. Leave margin for variation and monitor any waiting work."],
   ["Prewarm 30 only","Can exceed 30","Can exceed 60","Uncertain","Provisioned concurrency prepares execution environments for faster starts. Without a separate cap, additional executions may use available capacity. Prewarming alone cannot protect this database budget."]
  ],
  source:"lambda/latest/dg/lambda-concurrency.html"
 },
 157:{
  title:"Which total includes a late card payment?",
  setup:"A payment happens at 11:57 and reaches the processor at 12:01. Five-minute windows start every five minutes. The first window includes 11:55 up to but excluding noon. Compare how the program handles this delay.",
  labels:["Clock","Assigned window","Outcome"],
  choices:[
   ["Arrival time","12:01","12:00–12:05","Next total","Using processing time is simple, but network delay changes which period receives the payment. That may be fine for monitoring arrival volume."],
   ["Event time, still open","11:57","11:55–12:00","Earlier total","The payment belongs to the period when it happened. If the program still holds the window open for late events, it can count it there. Waiting longer increases reporting delay."],
   ["Event time, finalized","11:57","11:55–12:00","Correction needed","A watermark estimates progress through event time. If the allowed delay has passed, the event still belongs to the old period. Our policy sends it for reconciliation instead of silently dropping it."]
  ],
  source:"https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/operators/windows/"
 },
 163:{
  title:"Which filter saves the most scanning?",
  setup:"Thirty daily folders contain 1,000 MB each. The catalog partitions them by day. A report needs one day and two columns. In our Parquet files those columns total 120 MB per day. Ignore other optimizations.",
  labels:["Days scanned","MB per day","Total read"],
  choices:[
   ["Timestamp only","30","1,000","30,000 MB","The text records contain timestamps, but this layout uses a separate day partition field. Without a condition on that field the model opens every day and tests the records."],
   ["Day and timestamp","1","1,000","1,000 MB","The day condition skips 29 folders. The timestamp still checks the exact interval within the selected day. Reading the text file requires all its bytes in this example."],
   ["Day plus Parquet","1","120","120 MB","The partition condition skips dates and the columnar layout skips irrelevant fields. Compare the same report result as well as the bytes scanned to confirm the optimization."]
  ],
  source:"athena/latest/ug/partitions.html"
 },
 169:{
  title:"Can the portal reopen within one hour?",
  setup:"Registration fails at 10 am. The college allows 60 minutes of interruption and at most 15 minutes of lost records. Detection, setup and validation take 25 minutes combined. All steps run in sequence.",
  labels:["Restore step","Total downtime","Data gap"],
  choices:[
   ["Recent backup","45 min","70 min","10 min","The recovered data is recent enough, but 25 minutes of other work plus a 45-minute restore misses the time limit by ten minutes. Faster detection or a tested faster restore could help."],
   ["Fast restore","25 min","50 min","40 min","Students return within the hour, but the latest recoverable record is from 9:20. Restoring faster cannot bring back those missing 40 minutes of work."],
   ["Meet both targets","30 min","55 min","10 min","A copy through 9:50 and a measured 30-minute restore satisfy both limits. Repeat the drill with a realistic data volume, available permissions and the actual application."]
  ],
  source:"wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html"
 },
 170:{
  title:"What must start after a regional outage?",
  setup:"A second Region already has replicated records. The portal can be offline for 25 minutes. Assume detection takes five minutes and account for everything else below, including checks and routing.",
  labels:["Detection","Remaining work","Students wait"],
  choices:[
   ["Build on demand","5 min","32 min","37 min","The database is ready but the team spends 22 minutes preparing the app and ten testing and redirecting it. The database alone cannot serve students."],
   ["Rehearsed pilot light","5 min","17 min","22 min","Prepared images and templates cut app startup to seven minutes. Ten minutes remain for verification and routing. Verify the needed machines can actually launch in the recovery Region."],
   ["Small app already live","5 min","10 min","15 min","Now a reduced app is running before the incident. This is warm standby. The shorter path costs more during normal operation and may still need scaling under peak load."]
  ],
  source:"wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html"
 },
 171:{
  title:"How much registration traffic can the standby handle?",
  setup:"Demand is 600 requests per second. Each ready server handles 100. Additional servers need four minutes to become ready. The data layer is healthy and can handle the full load. Compare the first four minutes.",
  labels:["Ready servers","Immediate capacity","Shortfall per second"],
  choices:[
   ["One server","1","100/s","500","The app is functional but cannot immediately carry the registration rush. In 240 seconds, as many as 120,000 requests exceed immediate capacity if demand stays steady. Some may wait or fail."],
   ["Four servers","4","400/s","200","A larger standby reduces the shortfall. If only 350 requests per second are essential, temporarily deferring optional work could protect that portion until scaling completes."],
   ["Six servers","6","600/s","0","The spare site can carry today’s full demand immediately under these assumptions. This costs more and leaves no margin for another failure. Decide what level of service the recovery agreement requires."]
  ],
  source:"wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html"
 },
 172:{
  title:"Can both Regions promise the final seat?",
  setup:"Two live sites each see one seat remaining. The link between them fails and two students submit at once. A successful response promises a real seat. Compare how write ownership changes the outcome.",
  labels:["East","West","Confirmed"],
  choices:[
   ["Independent writes","Accepts","Accepts","2 for 1 seat","Each local check passes before either sees the other change. Choosing one database value later cannot undo the two promises already made to students."],
   ["One owner per class","Accepts","Defers","1 for 1 seat","East owns this class. West must reach East before confirming it. West can continue serving other classes but must delay this request while the link is down."],
   ["Preassigned inventory","1 seat","0 seats","1 for 1 seat","The college assigns non-overlapping seat allotments before the outage. Each Region enforces its own allotment locally. Moving unused seats between Regions requires coordination."]
  ],
  source:"wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html"
 },
 174:{
  title:"Does a booted recovery server prove registration works?",
  setup:"AWS Elastic Disaster Recovery has copied the campus server’s disk blocks. The team launches an isolated recovery drill. The goal is to complete one test enrollment without affecting real students.",
  labels:["Server","Dependencies","Evidence"],
  choices:[
   ["Boot test","Running","Unknown","Startup only","The operating system starts from the replicated disk. The portal may still depend on campus login services, private names or database connections. Test each required dependency next."],
   ["Login test","Running","Directory missing","Sign-in fails","The drill machine cannot locate its identity directory. Replicating a disk cannot supply an external directory. Prepare a safe recovery path for that dependency and test name resolution."],
   ["Full rehearsal","Running","Available","Test saved","Use test identities, verify a saved record and suppress real notifications. Measure time and data loss. Before a real return to campus, account for changes made while AWS served users."]
  ],
  source:"drs/latest/userguide/what-is-drs.html"
 },
 180:{
  title:"Can the old portal take traffic back?",
  setup:"Blue is today’s release and reads a column called name. Green introduces full_name. Both releases share a database. A problem appears shortly after users move to green.",
  labels:["Database change","Blue can read","Rollback"],
  choices:[
   ["Drop name now","Old column gone","No","Blocked","Changing traffic back cannot restore a column the old code requires. Recover compatible data before promising a working rollback."],
   ["Add column only","Both columns","Old rows","Risky","Existing rows still have name, but green writes only full_name for new students. Blue may run while displaying blank or outdated records. Test new writes as well as older data."],
   ["Keep both current","Both populated","All tested rows","Available","Keep both fields synchronized, populate historical rows and validate both versions. Retire the old column only after the rollback period ends and no remaining reader needs it."]
  ],
  source:"whitepapers/latest/blue-green-deployments/best-practices-for-managing-data-synchronization-and-schema-changes.html"
 },
 181:{
  title:"How many calls can one click generate?",
  setup:"Browser, portal and worker each contact the next layer. The final dependency is unavailable. Every attempt reaches the next layer and fails. Compare the maximum number of calls made to that final dependency.",
  labels:["Attempts per layer","Final calls","Timing"],
  choices:[
   ["Three attempts each","3 × 3 × 3","27","Together","The browser tries three times. For each try the portal makes three attempts, and each of those makes the worker try three times. A small local retry count multiplies across layers."],
   ["Add jitter only","3 × 3 × 3","27","Spread out","Randomized delays help clients avoid retrying at the same instant. The maximum number of calls is unchanged. Set a total time budget too."],
   ["One retry owner","1 × 1 × 3","3","Spread out","Only the worker retries with a limit and varying delays. Retry temporary failures only when repeating the operation is safe. A permanent rejection should usually stop immediately."]
  ],
  source:"https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
 },
 187:{
  title:"Why can a signed-in lecturer still miss the dashboard?",
  setup:"A lecturer connects to AWS Client VPN from a laptop. The private dashboard name resolves correctly. Assume the dashboard’s traffic rules and return path are ready. Change the destination route and group authorization.",
  labels:["Login","Destination route","Dashboard"],
  choices:[
   ["No route","Accepted","Missing","Unreachable","The lecturer has permission for this destination but packets cannot reach it. Check the VPN endpoint route and the route available on the laptop."],
   ["Route only","Accepted","Present","Denied","The route exists, but the lecturer’s group lacks a matching authorization rule. A successful login identifies the person. Destination access is a separate decision."],
   ["Route and approval","Accepted","Present","Reachable","A rule permits the lecturer’s group to reach the required network and packets have a path. The web app must still check who may view each student record."]
  ],
  source:"vpn/latest/clientvpn-admin/client-authorization.html"
 },
 189:{
  title:"When does the cloud see a saved file?",
  setup:"A lecturer replaces a syllabus through an S3 File Gateway share. The campus connection drops while the new file is in the local cache. An AWS process reads the corresponding object directly from S3.",
  labels:["Campus copy","Upload","S3 copy"],
  choices:[
   ["Link down","New","Pending","Old","The gateway accepted the local write in this example. Until it uploads the change, a separate cloud reader still sees the earlier object. Monitor space for pending writes during an outage."],
   ["Link restored","New","In progress","Old","Network connectivity is back, but other files may be waiting too. Starting the downstream process merely because the link recovered could publish yesterday’s syllabus."],
   ["Upload verified","New","Complete","New","Check upload completion and the expected object before publishing. If the consumer needs a whole group of files together, verify every required member of the group."]
  ],
  source:"filegateway/latest/files3/monitoring-file-gateway.html"
 },
 190:{
  title:"Can the lab open yesterday’s cold data offline?",
  setup:"A legacy program expects a disk over iSCSI. The working dataset is 2 TB. During a campus internet outage the gateway and local storage still work. Compare the location of the requested blocks.",
  labels:["Volume type","Block location","During outage"],
  choices:[
   ["Cached, recent block","Cached","Local cache","Local copy","A frequently read block is present locally in this example. One successful read says little about whether the entire 2 TB is available. Check the full working set."],
   ["Cached, cold block","Cached","AWS only","Cannot fetch","The required block is outside the cache. Increasing the cache may improve typical reads but cannot guarantee a particular uncached block during a disconnection."],
   ["Stored volume","Stored","Full local data","Local copy","Plan local capacity for the complete dataset. Cloud backups can lag while disconnected, so test the backup recovery point separately from local availability."]
  ],
  source:"storagegateway/latest/vgw/WhatIsStorageGateway.html"
 },
 207:{
  title:"Can an 8 TB archive move in one day?",
  setup:"The deadline is 24 hours. Use decimal units. Eight terabytes equal 64 trillion bits. Divide by usable bits per second, then divide by 3,600 for hours. These transfer times exclude verification and any late edits.",
  labels:["Link speed","Usable rate","Transfer time"],
  choices:[
   ["1 Gbps ideal","1 Gbps","1 Gbps","17.8 h","At full speed the copy takes 64,000 seconds. This is a lower bound if the source and destination can keep up. A plan based only on the link label has little evidence behind it."],
   ["1 Gbps at 70%","1 Gbps","0.7 Gbps","25.4 h","Divide 64,000 seconds by 0.7 to get about 91,429 seconds. The transfer alone now misses the deadline. Check whether the network or the storage system limits the measured rate."],
   ["2 Gbps at 70%","2 Gbps","1.4 Gbps","12.7 h","The usable rate doubles, so the time halves. About 11.3 hours remain for verification and changed data if storage can sustain this rate. Measure a representative sample before scheduling."]
  ],
  source:"datasync/latest/userguide/datasync-large-migration-timelines.html"
 },
 208:{
  title:"Will the database commitment save money?",
  setup:"In this example On-Demand compute costs 100 units per active month. A matching reservation costs 840 units for the whole year. Storage costs 20 per month for all twelve months either way. Assume no other eligible usage. These are fictional rates.",
  labels:["Eligible months","On-Demand total","Reserved total"],
  choices:[
   ["Twelve months","12","1,440","1,080","Compute costs 1,200 on demand or 840 reserved. Both add 240 for storage. The commitment saves 360 units. Storage gets no discount in this model."],
   ["Nine months","9","1,140","1,080","Nine eligible months cost 900 on demand. The annual commitment still costs 840. The break-even point is 840 divided by 100, or 8.4 months. The remaining saving is 60."],
   ["Six months","6","840","1,080","Moving away after six months leaves the commitment underused. The team would spend 240 more than on demand. Include any replacement database separately when comparing the full project."]
  ],
  source:"AmazonRDS/latest/UserGuide/USER_WorkingWithReservedDBInstances.html"
 },
 209:{
  title:"Which account receives the download charge?",
  setup:"A research group downloads a dataset from a Requester Pays bucket. Both signed examples have permission and acknowledge requester charges. The storage account always pays for keeping the objects. Assume an ordinary successful download.",
  labels:["Request identity","Request and download","Storage"],
  choices:[
   ["Partner’s own role","Partner","Partner","Owner","The signed request uses a role owned by the partner account. That account bears the applicable request and download charges. Check the account in the identity used to make the request."],
   ["Role in owner account","Owner","Owner","Owner","The researcher works for the partner but assumes a role in the owner’s account. That role’s account is the requester for billing. The owner therefore still receives the applicable charges."],
   ["Anonymous request","None","Rejected","Owner","An anonymous request cannot identify a billable requester. The researcher needs an authorized identity and must acknowledge the requester charges. A public link alone cannot provide that billing relationship."]
  ],
  source:"AmazonS3/latest/userguide/RequesterPaysBuckets.html"
 },
}
function scenarioReference(s){
 return s.source.startsWith('https://')?s.source:'https://docs.aws.amazon.com/'+s.source
}
function scenarioIndex(){
 return `<div class="explain"><a class="textlink row" href="#services">${icon('left')} Interactive examples</a>
 <h1>Worked examples by chapter</h1>
 <p class="lead">Each example opens inside its lesson. Predict what each choice will change, reveal the results, then explain the difference in your own words. The figures are illustrative and the exercises are ungraded.</p>
 ${chapters.map((ch,c)=>`<section class="section"><h2>${pad(c+1)} · ${ch.title}</h2>
 ${ch.items.filter(l=>workedScenarios[l.id]).map(l=>`<a class="linkrow" href="#lesson/${l.id}/compare"><span><small class="accent">${l.title}</small><br>${workedScenarios[l.id].title}</span><span class="push">${icon('arrow')}</span></a>`).join('')}</section>`).join('')}
 <a class="textlink row line" href="#path">Learning path →</a></div>`
}
function scenarioSection(id){
 const s=workedScenarios[id]
 if(!s)return ''
 const source=id===111?'PostgreSQL':id===157?'Apache Flink':'AWS'
 return `<section class="panel section worked" id="worked" aria-labelledby="worked-title">
 <div class="wide wraprow"><span class="cap accent">Worked example · Ungraded</span><button type="button" data-act="scenario-reset" class="textlink small" hidden>${icon('reset')} Reset</button></div>
 <h2 id="worked-title">${s.title}</h2><p>${s.setup}</p>
 <p class="small">Predict the result, then try each option. Compare the three results at the end.</p>
 <div role="group" class="service-actions row wraprow" aria-label="Choose a setup">${s.choices.map(([label],i)=>`<button type="button" class="btn" aria-pressed="false" data-act="scenario:${i}">${label}</button>`).join('')}</div>
 <div class="worked-result" role="status" aria-atomic="true"></div>
 <div class="wide wraprow line small"><a class="textlink" href="#services/scenarios">All worked examples</a><a class="textlink" rel="noreferrer" target="_blank" href="${scenarioReference(s)}">${source} reference ↗</a></div>
 </section>`
}
function scenarioOutput(s,i,seen){
 const choice=s.choices[i]
 const row=option=>`<dl>${s.labels.map((label,n)=>`<div><dt>${label}</dt><dd>${option[n+1]}</dd></div>`).join('')}</dl>`
 const done=seen.length===s.choices.length
 return `<div class="worked-answer"><div class="wide wraprow"><strong>${choice[0]}</strong><small>${seen.length} of ${s.choices.length} tried</small></div>
 ${done?'':row(choice)}<p>${choice[4]}</p></div>
 ${done?`<div class="cap">Compare all three</div>${s.choices.map((o,j)=>`<div class="worked-row ${i===j?'current':''}"><b>${o[0]}</b>${row(o)}</div>`).join('')}`:''}`
}
function showScenario(button,i){
 const panel=button.closest('.worked'),options=[...panel.querySelectorAll('[data-act^="scenario:"]')]
 const reset=panel.querySelector('[data-act="scenario-reset"]'),clear=button===reset
 for(const el of options){
  el.setAttribute('aria-pressed',String(el===button))
  if(clear)delete el.dataset.tried
  else if(el===button)el.dataset.tried='yes'
 }
 const seen=options.filter(el=>el.dataset.tried)
 reset.hidden=clear
 panel.querySelector('.worked-result').innerHTML=clear?'':scenarioOutput(workedScenarios[here.id],i,seen)
 if(clear)options[0].focus()
}
