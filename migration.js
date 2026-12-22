// Scenario values are illustrative. Route diagrams show the selected logical path.
const migrationExamples={
 peering:{
  name:'VPC peering',label:'Link two networks',chapter:13,lesson:182,
  title:'Can the portal reach the library through a third network?',
  need:'On campus, routers carried messages between departments. In AWS, the portal needs a private conversation with the library system in another network. Both are already connected to the labs.',
  intro:'A Virtual Private Cloud (VPC) is a network you define in AWS. Peering is like a direct footbridge between two buildings. It lets their resources communicate using private addresses. A peered VPC cannot pass the traffic on to another peer.',
  steps:[
   ['Check addresses','A network prefix describes a range of addresses. Portal A uses 10.1.0.0/16, Labs B uses 10.2.0.0/16 and Library C uses 10.3.0.0/16. Their ranges are distinct. Overlapping ranges prevent peering.'],
   ['Connect the pair','Request a connection between A and C and have the other owner accept. In the portal subnet’s route table, send traffic for 10.3.0.0/16 to that connection.'],
   ['Plan the reply','The library subnet needs a route for 10.1.0.0/16 through the same connection. Check the traffic rules on both sides. Try a real library lookup to verify a reply.']
  ],
  experiment:'Trace a library lookup',
  setup:'A and B are peers. B and C are peers. Start with no A–C connection. Assume both apps are healthy and the traffic rules allow the request and response.',
  modes:[
   ['Through B','B cannot forward A’s packet to its other peer. A never reaches C through this path.'],
   ['Accept A–C','The new connection is active, but the portal still has no route for the library.'],
   ['Add A’s route','The library receives the request. The reply cannot get back to the portal.'],
   ['Route both ways','The portal and library use the direct connection in both directions. B is outside the path.']
  ],
  flow:i=>['Portal A',i===0?'B cannot relay':i===1?'No route':'A–C link',i<2?'C unreachable':i===2?'No reply':'C replies'],
  metrics:i=>[['A–C link',i?'Active':'None'],['Direct routes',Math.max(i-1,0)],['Lookup',i===3?'Works':'Fails',i===3?'good':'loss']],
  compare:'Use peering for a few direct relationships. Six VPCs that all need direct connections require 6 × 5 ÷ 2 = 15 pairs. A Transit Gateway can centralize routing as the number grows.',
  secure:'Allow only the portal’s required traffic to the library service. A route selects a path. Security groups control which connections are allowed at an interface.',
  cost:'Check which Availability Zones and Regions the traffic crosses. Multiply billable transfer volume in each direction by the applicable rates. Include replies when estimating traffic.',
  trap:'An active peering connection proves that the owners agreed to connect. It says nothing about whether both subnets have usable routes.',
  test:'A and C now use identical address ranges. Only the library lookup service needs to be shared. Which design avoids renumbering?',
  choices:[['Create another A–C peering connection','Overlapping address ranges still prevent peering.'],['Publish the lookup through AWS PrivateLink','The portal can connect to an endpoint in its own network for the published service.'],['Add a more specific route through B','A more specific route cannot turn a peer into a transit router.']],right:1,
  recap:'Draw the direct pair, check distinct ranges and trace the reply.',
  links:[['Peering limits','vpc/latest/peering/vpc-peering-basics.html'],['Routes','vpc/latest/peering/vpc-peering-routing.html'],['Pricing','https://aws.amazon.com/vpc/pricing/']]
 },
 transit:{
  name:'AWS Transit Gateway',label:'Route many networks',chapter:13,lesson:183,
  title:'Can labs use shared tools without reaching production?',
  need:'The college once managed routes on a central campus router. It now has separate networks for labs, production and shared tools. Both teams need the shared tools, but labs must stay isolated from production.',
  intro:'Transit Gateway is a managed routing hub. Each network connects through an attachment. Think of a station where the platform you enter determines which onward routes you can take.',
  steps:[
   ['Send traffic to the hub','Create a VPC attachment in the required Availability Zones. A route in the lab subnet sends traffic for the shared tools network to the gateway.'],
   ['Choose the lookup table','An association chooses the gateway route table used for packets arriving from an attachment. Associate Labs with a restricted table. Propagation adds an attachment’s network ranges to selected tables. Static routes can also be entered directly.'],
   ['Check each direction','Give the Labs table a route to Tools. Give the Tools table a return route to Labs. Keep production destinations out of the Labs table, including broad routes that would reach them.']
  ],
  experiment:'Change what the lab can reach',
  setup:'All three networks are attached. Assume the VPC routes and traffic rules permit the tests. Only gateway routes change. There are no alternate routes. Production can already reply to Labs.',
  modes:[
   ['Shared table','Every destination is reachable. The Tools test passes but the isolation requirement fails.'],
   ['Empty lab table','Traffic entering from Labs has no onward route. The tools are unreachable too.'],
   ['Tools route only','The request reaches Tools, but its table lacks the return route to Labs.'],
   ['Add return route','The Tools reply gets back. The Labs table still has no path to production.']
  ],
  flow:i=>['Lab VPC',i===1?'No onward route':'Tools route', ['Tools reply','Blocked','Reply lost','Tools reply'][i]],
  metrics:i=>[['Tools reply',i===0||i===3?'Yes':'No'],['Production reachable',i?'No':'Yes'],['Meets both',i===3?'Yes':'No',i===3?'good':'loss']],
  compare:'For dozens of networks, a hub reduces the number of direct links to manage. Check route and throughput quotas as you grow. For two VPCs with simple connectivity, evaluate peering first.',
  secure:'Keep separate route tables for different trust levels. Audit automatically propagated routes and restrict each application with its own security rules.',
  cost:'Budget for billed attachment hours and data processing. Three billable attachments running for ten hours contribute 30 attachment-hours before traffic charges.',
  trap:'Association picks the table used on arrival. Propagation controls where network routes appear. Changing one does not automatically supply the other.',
  test:'Labs can send a request to Tools. The reply reaches the gateway from Tools and stops there. Which gateway table should you inspect first?',
  choices:[['The table associated with Tools','The reply enters from Tools. Look there for a route to Labs.'],['The table associated with Labs','That lookup already sent the original request to Tools.'],['The table associated with production','Neither direction of this conversation enters through production.']],right:0,
  recap:'For each direction, start at the incoming attachment and look up the destination in its associated table.',
  links:[['How routing works','vpc/latest/tgw/how-transit-gateways-work.html'],['Gateway route tables','vpc/latest/tgw/tgw-route-tables.html'],['Architecture example','whitepapers/latest/aws-vpc-connectivity-options/aws-transit-gateway-vpn.html'],['Pricing','https://aws.amazon.com/transit-gateway/pricing/']]
 },
 privatelink:{
  name:'AWS PrivateLink',label:'Share one service',chapter:13,lesson:184,
  title:'How can two colleges with identical addresses share one API?',
  need:'A partner college needs to check course eligibility. Both colleges use the same private address range. Previously the partner called a public web address. Now the connection must stay private.',
  intro:'PrivateLink lets a consumer use a published service through a private endpoint in its own VPC. Think of a service window at the registrar’s office. You can submit a request through the window without entering the other rooms.',
  steps:[
   ['Publish the API','The provider places healthy eligibility servers behind a Network Load Balancer (NLB), which distributes connections. It creates an endpoint service and authorizes the partner’s AWS identity to request a connection.'],
   ['Create the endpoint','The partner creates an interface endpoint in selected subnets. Each selected subnet gets a network interface with a private address. In this example the provider must also accept the request.'],
   ['Test the application','The partner uses the endpoint’s DNS name. That name resolves to local endpoint addresses. The service still authenticates the caller and checks permission for each record.']
  ],
  experiment:'Separate connection approval from API access',
  setup:'Both networks use 10.0.0.0/16. Endpoint creation is authorized. Manual acceptance is enabled. Assume working DNS, permitted network traffic and healthy targets. Only the eligibility API is published.',
  modes:[
   ['Pending approval','The provider has yet to accept this endpoint connection. The API cannot be reached through it.'],
   ['No API credentials','The connection works. The application rejects a caller that cannot prove its identity.'],
   ['Authorized lookup','The partner reaches the eligibility API through its own endpoint and receives the permitted result.'],
   ['Try another service','An accepted eligibility endpoint does not provide a network path to a separate private payroll service.']
  ],
  flow:i=>['Partner',i?'Endpoint ready':'Pending',['No connection','API rejects','API replies','Outside service'][i]],
  metrics:i=>[['Endpoint',i?'Accepted':'Pending'],['Requested service',i===3?'Payroll':'Eligibility'],['Result',['Waiting','Denied','Allowed','No path'][i],i===2?'good':'loss']],
  compare:'PrivateLink suits a specific published service, including between overlapping networks. Peering suits broader communication between non-overlapping VPCs. For resilience, use multiple supported zones and test the loss of a zone.',
  secure:'Limit which principals may request connections. Restrict the endpoint’s security group to intended callers. Use encrypted application traffic and verify the caller before disclosing student data.',
  cost:'Count interface endpoint hours in each zone and data processed. Two zones used for 24 hours contribute 48 endpoint zone-hours. Include the provider’s load balancer costs separately.',
  trap:'Authorizing a partner to connect to an endpoint service and authorizing that partner to read a particular record are separate decisions.',
  test:'The endpoint is available. A valid request reaches the API, which returns “permission denied” for a particular transcript. Where should you look first?',
  choices:[['Routes between the overlapping networks','The application has already received the request.'],['The number of endpoint subnets','More subnets can improve resilience. They do not change access to a transcript.'],['The caller’s application permissions','Check the identity and the record-level rule that the API enforced.']],right:2,
  recap:'The consumer reaches one published service through a local address. The application decides what the caller can do.',
  links:[['Sharing services','vpc/latest/privatelink/privatelink-share-your-services.html'],['Service permissions','vpc/latest/privatelink/configure-endpoint-service.html'],['AWS FAQ','https://aws.amazon.com/privatelink/faqs/'],['Pricing','https://aws.amazon.com/privatelink/pricing/']]
 },
 vpn:{
  name:'AWS Site-to-Site VPN',label:'Connect campus',chapter:13,lesson:185,
  title:'Why did both tunnels fail together?',
  need:'Staff used to reach the records system over campus cables. The database is moving to AWS this term. The college needs a quick encrypted connection using its existing internet service.',
  intro:'A virtual private network (VPN) carries traffic inside an encrypted tunnel. Think of sealing the contents of a letter before handing it to a delivery service. Site-to-Site VPN connects networks through gateways. This example uses IPsec, a set of protocols that protects network traffic.',
  steps:[
   ['Identify both ends','The campus router is the customer gateway device. An AWS customer gateway resource describes that device. A virtual private gateway attaches to the records VPC at the AWS end.'],
   ['Configure both tunnels','One VPN connection includes two tunnels with separate AWS endpoints. Configure both on the router and provide routes in both directions. With dynamic routing, Border Gateway Protocol (BGP) lets routers exchange which networks they can reach.'],
   ['Test the shared equipment','Both tunnels can share the same local router and internet circuit. Test losing a tunnel, then losing the whole device. For independent failover, add a second connection through another router and provider.']
  ],
  experiment:'Remove one dependency',
  setup:'Initially both tunnels use router A. In the final case router A stays down and router B has a separate internet provider and VPN connection. Check the path after routes settle. Each remaining path can handle the test traffic.',
  modes:[
   ['Normal','Two tunnels are ready. The campus currently uses the preferred tunnel.'],
   ['One tunnel fails','The second tunnel carries traffic after routing adjusts. Some requests may need a retry during the change.'],
   ['Router A fails','Both original tunnels depend on router A. Neither can carry traffic.'],
   ['Independent backup','Router B and its separate circuit keep the backup VPN available. An outage affecting both routers would still need a recovery plan.']
  ],
  flow:i=>['Campus',['A · tunnel 1','A · tunnel 2','A offline','B · backup'][i],i===2?'No path':'Records VPC'],
  metrics:i=>[['Working tunnels',[2,1,0,2][i]],['Active router',['A','A','None','B'][i]],['Reachable',i===2?'No':'Yes',i===2?'loss':'good']],
  compare:'Choose Site-to-Site VPN to connect networks. Client VPN serves individual users on devices such as laptops. For sustained high-volume traffic, measure actual VPN throughput and compare it with Direct Connect.',
  secure:'Protect the tunnel credentials, agree on supported IPsec settings at both ends and allow only the campus traffic the database needs.',
  cost:'Compare connection hours, applicable data transfer and gateway fees. Two VPN connections running for 24 hours contribute 48 connection-hours. Each includes its own two tunnels.',
  trap:'Two tunnels protect against some path failures. List the components both tunnels still share.',
  test:'A tunnel failover test passes. The college must also survive the failure of its only internet provider. Which change meets that goal?',
  choices:[['Increase the speed of the existing circuit','Both tunnels still use the same provider.'],['Add a VPN through an independent provider and router','Configure the backup routes and test loss of the original connection under load.'],['Add another tunnel on the same circuit','A provider outage would still interrupt that circuit.']],right:1,
  recap:'Trace the physical dependencies underneath each logical tunnel.',
  links:[['VPN components','vpn/latest/s2svpn/VPC_VPN.html'],['Redundant connections','vpn/latest/s2svpn/vpn-redundant-connection.html'],['Well-Architected guidance','wellarchitected/latest/reliability-pillar/rel_planning_network_topology_ha_conn_private_networks.html'],['Pricing','https://aws.amazon.com/vpn/pricing/']]
 },
 directconnect:{
  name:'AWS Direct Connect',label:'Size the backup',chapter:13,lesson:186,
  title:'The backup link is up. Why is registration slow?',
  need:'The college used its internet link for both student traffic and overnight file copies. It now wants predictable capacity for steady transfers and a way to keep registration running during a circuit outage.',
  intro:'Direct Connect provides a dedicated network path into AWS through a connection location. Picture a private road with a limited number of lanes. A separate road can keep traffic moving during repairs, but it may carry fewer vehicles.',
  steps:[
   ['Arrange connectivity','Work with a provider to reach a Direct Connect location. A virtual interface is a logical connection over the physical link. Here a private virtual interface reaches a virtual private gateway for one VPC.'],
   ['Exchange routes','Routers exchange network destinations using BGP. Configure routing preferences in both directions and test which path carries traffic. A backup VPN uses a separate internet circuit in this design.'],
   ['Measure the fallback','Compare demand with measured usable capacity after failover. Defer optional transfers if the backup cannot carry everything. For stronger resilience, consider independent connections at different Direct Connect locations.']
  ],
  experiment:'Protect registration during a circuit failure',
  setup:'Registration needs 80 megabits per second (Mbps). Optional file copies need another 220. The primary path delivers 500 Mbps and the VPN delivers 120 Mbps in this exercise. These are measured examples, separate from AWS service limits.',
  modes:[
   ['Private circuit','The primary carries the combined 300 Mbps with 200 Mbps spare.'],
   ['Circuit outage','The backup route works, but demand exceeds capacity by 180 Mbps. Registration traffic competes with file copies.'],
   ['Pause copies','Keep only the 80 Mbps of registration traffic on the VPN. File migration must wait.'],
   ['Limit copies','Allow 30 Mbps for copies. The combined demand fits and leaves 10 Mbps spare in this model.']
  ],
  flow:i=>['Campus',i?'VPN backup':'Direct Connect',i===1?'Congestion':'Demand fits'],
  metrics:i=>{
   const load=[300,300,80,110][i],cap=i?120:500
   return [['Load',load+' Mbps'],['Capacity',cap+' Mbps'],[load>cap?'Shortfall':'Spare',Math.abs(load-cap)+' Mbps',load>cap?'loss':'good']]
  },
  compare:'A VPN over an existing internet circuit may be quicker to establish. Direct Connect requires provisioning and provider coordination. A private path alone cannot guarantee that backup capacity or recovery time will meet a target.',
  secure:'Direct Connect traffic is unencrypted by default. Protect application sessions with TLS. Evaluate IPsec for network encryption or MACsec on supported connections for link encryption. Check exactly where encryption starts and ends.',
  cost:'Include port hours, applicable outbound transfer, provider circuits and backup capacity. A continuously provisioned port can cost money even when there are no file copies.',
  trap:'A reachable backup can still be overloaded. Compare its usable throughput with the work that must continue.',
  test:'Registration rises to 105 Mbps. Keep 10 Mbps spare on the 120 Mbps backup. How much can file copies use?',
  choices:[['5 Mbps','120 minus 105 minus 10 leaves 5 Mbps.'],['15 Mbps','That consumes all remaining capacity and leaves no spare.'],['30 Mbps','The combined load would be 135 Mbps.']],right:0,
  recap:'Check physical diversity, encryption and usable capacity independently.',
  links:[['Virtual interfaces','directconnect/latest/UserGuide/Welcome.html'],['Encryption','directconnect/latest/UserGuide/encryption-in-transit.html'],['Resilience testing','directconnect/latest/UserGuide/resiliency_toolkit.html'],['AWS FAQ','https://aws.amazon.com/directconnect/faqs/'],['Pricing','https://aws.amazon.com/directconnect/pricing/']]
 },
 datasync:{
  name:'AWS DataSync',label:'Copy course files',chapter:13,lesson:191,
  title:'Why is the newest syllabus missing from S3?',
  need:'Lecturers still edit files on a campus network share. Staff once copied folders manually. A first bulk copy to Amazon S3 finished yesterday, but twelve files have changed since then.',
  intro:'DataSync transfers data between supported storage locations. Think of moving a library while books are still arriving. You can move most books early, then check what changed before directing readers to the new building.',
  steps:[
   ['Connect the locations','Network File System (NFS) lets computers open files over a network. Deploy a DataSync agent that can reach the campus NFS share. Define the source folder and the destination S3 bucket and prefix.'],
   ['Run the transfer task','A task specifies the locations, filters and transfer settings. Run an initial copy. With changed-data mode, subsequent runs compare the locations and transfer differences. Account for scanning time even on a small update.'],
   ['Verify a stable copy','Pause edits for the final run. Review task errors, verify transferred content and compare the expected file list with the destination. Test that the new app can retrieve the files before changing the portal.']
  ],
  experiment:'Move 100 course files',
  setup:'Every file is 10 MB. Twelve complete files are replaced after the initial copy. None are added or deleted. Ignore metadata and network overhead. The model counts file contents sent on each run.',
  modes:[
   ['Initial copy','All 100 files match at the end of this transfer. Lecturers are still allowed to make changes.'],
   ['Twelve edits','The destination still contains 100 files. Twelve are now older than the campus versions.'],
   ['Copy changes','Pause edits, replace twelve files and verify them. The run moves 120 MB.'],
   ['Copy everything','Starting from the same twelve edits, pause edits and transfer all files again. The result matches but this run sends 880 MB more.']
  ],
  flow:i=>['Campus NFS',['Full copy','Edits pending','Changes only','Repeat full'][i],i===1?'S3 behind':'S3 matches'],
  metrics:i=>[['Files sent',[100,0,12,100][i]],['MB sent',[1000,0,120,1000][i]],['Stale files',i===1?12:0,i===1?'loss':'good']],
  compare:'DataSync suits repeated transfers and migrations. For a continuing file share backed by S3, evaluate S3 File Gateway. If the new app still requires file system operations, test compatible file storage before choosing S3.',
  secure:'Give the agent access only to the required share. Scope the S3 access role to the necessary operations and locations. Review overwrite and deletion settings before running the task.',
  cost:'Use transferred volume and the selected task mode to estimate DataSync charges. Include requests, storage and applicable network charges. Many small files can add scanning time and requests.',
  trap:'A completed task describes a run. Later changes on campus require another transfer or a different design.',
  test:'Both locations contain 100 files. What provides stronger evidence for switching the portal?',
  choices:[['Only compare the file counts','An old and a new version can have the same name and size.'],['Schedule another run tomorrow','Users may see stale copies until then.'],['Pause edits, transfer changes and verify the expected contents','This checks the last edits against a stable source. Test a download with the portal identity too.']],right:2,
  recap:'Move the bulk early. Account for the final edits, verification time and how the app will open the files.',
  links:[['NFS location','datasync/latest/userguide/create-nfs-location.html'],['Changed data','datasync/latest/userguide/configure-metadata.html'],['Verification','datasync/latest/userguide/configure-data-verification-options.html'],['Pricing','https://aws.amazon.com/datasync/pricing/']]
 },
 dms:{
  name:'AWS Database Migration Service',label:'Move live records',chapter:13,lesson:193,
  title:'Is the new database ready for the next enrollment?',
  need:'A weekend export used to require closing registration for hours. Now students must keep registering during the bulk move. The registrar allows a short pause for the final switch.',
  intro:'AWS Database Migration Service (DMS) moves records between supported databases. Imagine copying a class register while an assistant records every later edit in order. Change data capture (CDC) uses the source database’s change history to carry later changes to the target.',
  steps:[
   ['Prepare the target','Check engine compatibility, permissions, network paths and how long source logs are retained. Prepare the schema, meaning tables, columns and rules. Test application code, indexes and procedures separately.'],
   ['Copy and catch up','A full load plus CDC task copies existing rows while capturing ongoing changes. Changes can wait before reaching the target. Watch replication delay, table errors and the rate at which changes arrive and are applied.'],
   ['Switch the writer','Cutover means directing live work to the new system. Briefly pause all source writes, finish pending transactions, verify the final changes and test the target. Keep the old system protected from new writes. Reconcile new changes before any return to the old database.']
  ],
  experiment:'Track six late registrations',
  setup:'The original 100 records have been copied. Six more unique enrollments arrive. Each adds one row. There are no updates or cancellations in this simplified model. Pending means committed source rows still missing at the target.',
  modes:[
   ['Full load done','Both databases contain the initial 100. Students are still registering, so this agreement can change.'],
   ['Six more enroll','The campus database accepts six new registrations. Switching immediately would leave those confirmations out.'],
   ['Pause and drain','New writes are paused. Four of the six changes have reached the target. Two remain.'],
   ['Verify and switch','The last two arrive. The team verifies IDs and values, checks for task errors and tests the app. It makes the target the only writer and reopens registration.']
  ],
  flow:i=>[i===3?'Source locked':'Campus DB',['Initial load','6 pending','2 pending','Validated'][i],i===3?'AWS writes':'AWS copy'],
  metrics:i=>{
   const source=i?106:100,pending=[0,6,2,0][i]
   return [['Source',source],['Target',source-pending],['Pending',pending,pending?'loss':'good'],['App writes',['Campus','Campus','Paused','AWS'][i]]]
  },
  compare:'Use DMS to capture changes for supported database migrations. A native export and import may be simpler when a long pause is acceptable. If incoming changes consistently exceed the apply rate, investigate target capacity and bottlenecks before scheduling the switch.',
  secure:'Restrict database accounts to the operations needed for loading and capture. Protect connection credentials and configure supported encrypted connections. Keep test data separate from live enrollment writes.',
  cost:'Estimate replication compute, storage, network usage and the time both databases run together. A slow catch-up extends that period. Include rehearsals and validation work.',
  trap:'Equal row counts can hide different values. An empty backlog alone cannot prove that the application, permissions and schema will work.',
  test:'The team changes database engines. All rows match but the registration procedure fails. What should happen next?',
  choices:[['Increase the copy rate','The data already matches. More throughput will not repair incompatible code.'],['Check schema conversion and test the procedure before switching','Review the functions and application queries for compatibility. Keep the old system authoritative while fixing the issue.'],['Send writes to both systems immediately','Independent writers can create conflicting seat assignments. Resolve the failed test before switching.']],right:1,
  recap:'Keep one authoritative writer, catch up, validate both data and behavior, then switch.',
  links:[['Full load and CDC','dms/latest/userguide/CHAP_Task.CDC.html'],['Data validation','dms/latest/userguide/CHAP_Validating.html'],['Best practices','dms/latest/userguide/CHAP_BestPractices.html'],['AWS FAQ','https://aws.amazon.com/dms/faqs/'],['Pricing','https://aws.amazon.com/dms/pricing/']]
 }
}

function migrationFlow(labels){
 return `<div class="migration-flow">${labels.map(label=>`<span>${label}</span>`).join(icon('arrow'))}</div>`
}
const migrationStages=[
 {
  name:'Copy while open',route:['Campus app','Copy in progress','AWS test app'],
  facts:['Campus',12,6],prompt:'Registration is open. Twelve files have changed and six enrollments are waiting to reach AWS. The private circuit fails. What should continue?',
  options:[['Switch the portal to AWS now','The new portal would show old syllabuses and omit six confirmations. Keep the campus database authoritative.'],['Keep campus writes and limit file traffic','The backup carries 120 Mbps. Reserve 80 for essential traffic, including database replication. Cap copies at 30 and leave 10 spare. Recheck the backlog.']],right:1
 },
 {
  name:'Check the last changes',route:['Campus paused','2 pending','AWS test app'],
  facts:['Paused',0,2],prompt:'The planned pause has started. All file edits have stopped and the final copy is verified. Two confirmed IDs are missing from the new database. What should you do?',
  options:[['Wait for replication and compare both databases','Check the final IDs and values, task errors and the application’s behavior. If the pause limit is reached before any new AWS writes, keep AWS read-only and reopen the verified campus system.'],['Switch because the files match','The files and database travel separately. A successful file copy tells you nothing about those two confirmations.']],right:0
 },
 {
  name:'Open in AWS',route:['Students','AWS portal','AWS database'],
  facts:['AWS',0,0],prompt:'All checks passed. The team switched the portal and verified a test booking. Three students have since enrolled in AWS. A bug now affects the new app. Can you immediately reopen the old database for writes?',
  options:[['Yes, the old copy matched at cutover','The old database is now missing three bookings. Reopening it could allocate those seats a second time.'],['Keep a single writer and account for the new bookings','If possible, restore the tested app version against the current database. If the database must move back, pause writes, reconcile changes and validate the old destination before switching.']],right:1
 }
]
function migrationStage(){
 const i=Number(location.hash.split('/')[2])
 return Number.isInteger(i)&&migrationStages[i]?i:0
}
function migrationPage(){
 const i=migrationStage(),s=migrationStages[i]
 return `<div class="explain">
 <a class="textlink row" href="#services">${icon('left')} Interactive examples</a>
 <div class="cap accent section">Chapter 14 · Migration rehearsal</div>
 <h1>Move registration to AWS</h1>
 <p class="lead">Students need to enroll while the team copies course files and records. The college allows a brief pause for the final switch. Protect every confirmed seat.</p>
 <details><summary>Compare the old and new systems</summary>
 <p>Today the campus app reads a network folder and updates a local database. The new app runs on EC2 behind a load balancer. It reads S3 objects and uses an Amazon RDS database. The team has tested file access, sign-in and the last-seat rule with test data.</p>
 <p>A private circuit connects campus and AWS, with a separate VPN as backup. DataSync copies the files. DMS loads the records and captures changes. Before switching live traffic, pause all writers, check both copies and test the new app. Keep the old database read-only after the switch. Watch errors and response times as users arrive.</p></details>
 <div role="navigation" class="migration-stages" aria-label="Migration stages">${migrationStages.map((stage,n)=>`<a class="btn" href="#services/migration/${n}" ${i===n?'aria-current="step"':''}>${n+1} · ${stage.name}</a>`).join('')}</div>
 <section class="panel"><div class="cap">Decision ${i+1} of 3 · Ungraded</div>
 ${migrationFlow(s.route)}
 <div class="service-model" data-count="3">${['App writes','Stale AWS files','Pending to AWS'].map((label,n)=>`<div><small>${label}</small><strong>${s.facts[n]}</strong></div>`).join('')}</div>
 <h3>${s.prompt}</h3>
 <div class="service-actions">${s.options.map(([label],j)=>`<button class="option" data-act="migration:${j}" aria-pressed="false">${label}</button>`).join('')}</div>
 <div role="status" id="migration-feedback"></div>
 <div class="row wraprow">${i?`<a class="btn" href="#services/migration/${i-1}">Previous stage</a>`:''}${i<2?`<a class="btn primary" href="#services/migration/${i+1}">Next stage →</a>`:'<a class="btn primary" href="#cases/13">Chapter 14 cases →</a>'}</div></section>
 <h2 class="section">Review the design</h2>
 <p>Start with the campus links and data transfers. The last three examples compare ways to connect additional networks or share one service. Choose only the connections your design needs.</p>
 ${['vpn','directconnect','datasync','dms','peering','transit','privatelink'].map(k=>serviceCard(k,{stage:i})).join('')}
 <a class="textlink" href="#path">Learning path →</a></div>`
}
function answerMigration(button,i){
 const s=migrationStages[migrationStage()]
 for(const el of button.parentElement.children)el.setAttribute('aria-pressed',String(el===button))
 $('#migration-feedback').innerHTML=serviceResponse({right:s.right,choices:s.options},i)
}
