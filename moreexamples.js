// Each mode pairs an explanation with the visible state of the campus system.
const moreExamples={
 iam:{
  name:'AWS IAM',label:'Grant access',chapter:1,lesson:17,
  title:'Why can the portal see a file name but fail to open it?',
  need:'Students can see maths/week1.pdf in the college portal. Opening it produces Access denied. The team wants the app to read course materials without giving it permission to change grades or delete files.',
  intro:'AWS Identity and Access Management (IAM) checks whether an identity may perform an action on a resource. Here the identity is the portal’s role. A role gives the running program temporary credentials. The student signs into the portal separately.',
  steps:[
   ['Name the resource','Amazon S3 holds files called objects in a container called a bucket. Here the bucket is college-materials. The full object name, or key, is maths/week1.pdf. Other course files share the prefix maths/.'],
   ['Separate the two requests','Listing names uses s3:ListBucket on the bucket. Downloading a known file uses s3:GetObject on the object. An app that already knows the key can request the file directly. It may have permission for one operation without the other.'],
   ['Look for a matching rule','A policy is a set of rules. For this same-account request, a matching allow can grant the read. Without a grant the read is denied by default. An applicable explicit deny overrides a matching allow.']
  ],
  experiment:'Change the portal’s permissions',
  setup:'The app knows the full key. Pick its permissions and predict whether both operations succeed. Assume one account, S3-managed encryption, no other grants or restrictions and a working network.',
  modes:[
   ['List only','The app can discover names but has no grant to fetch the PDF. The failed read is an implicit denial.'],
   ['Read only','The portal can fetch the known key directly. A screen that tries to list the bucket first will still fail.'],
   ['List and read','Both requests succeed. No rule in this model grants deletion.'],
   ['Deny this read','Keep both allows and add a bucket policy denying the read of this object. Another allow cannot cancel that denial.']
  ],
  metrics:i=>[['List names',i===1?'Denied':'Allowed',i===1?'loss':'good'],['Read PDF',['No grant','Allowed','Allowed','Explicit deny'][i],i===1||i===2?'good':'loss'],['Delete PDF','Denied']],
  compare:'For a lookup by known key, allow GetObject only on the required objects. If the portal needs a directory view, add ListBucket on the bucket and limit the list to the intended prefix. Keep the student’s enrollment check in the app.',
  secure:'Use an instance role for an app running on a virtual server. Keep long-lived keys out of the project. Test the permitted read and also verify that a request for a different department’s private material fails.',
  cost:'Core IAM roles and policies have no additional charge. Accessing S3 can incur request, storage and transfer costs. Listing every file before each known download adds avoidable requests.',
  test:'The portal already knows the full key. Which permission lets it download the current PDF with the least access in this example?',
  choices:[['ListBucket on college-materials','Listing returns names. The portal needs the contents.'],['GetObject on the exact PDF','This grants the read on the one object. There is no need to list the bucket or write files.'],['All S3 actions on the bucket and its objects','This would also allow destructive operations that a reader does not need.']],right:1,
  links:[['Policy evaluation','IAM/latest/UserGuide/reference_policies_evaluation-logic.html'],['S3 actions','AmazonS3/latest/userguide/using-with-s3-policy-actions.html'],['Application roles','IAM/latest/UserGuide/id_roles_use_switch-role-ec2.html'],['IAM costs','IAM/latest/UserGuide/introduction.html']]
 },
 vpc:{
  name:'Amazon VPC',label:'Trace a request',chapter:3,lesson:44,
  title:'Can a private server reach S3 without internet access?',
  need:'The registration server downloads course files from S3 and updates from a public software repository. It has no public address. The college wants the files to stay on an AWS network path.',
  intro:'A Virtual Private Cloud (VPC) is your network in an AWS Region. A subnet holds a range of addresses. Its route table tells the network where to send traffic for a destination. A route supplies a path. The service still checks permission.',
  steps:[
   ['Start from the private subnet','A local route connects addresses within the VPC. An external IPv4 address needs another matching route. A common default route, 0.0.0.0/0, covers all IPv4 destinations that have no more specific match.'],
   ['Give each destination a path','A public network address translation (NAT) gateway can carry outbound requests through an internet gateway. An S3 gateway endpoint adds a route for the Region’s S3 addresses. Its more specific match takes priority over the default route.'],
   ['Check the return trip','A security group remembers allowed connections and permits their replies. A network access control list checks each direction separately. Check both directions, then check the endpoint policy and the app’s S3 permissions.']
  ],
  experiment:'Choose the routes',
  setup:'The private server uses IPv4 and downloads 100 GB from same-Region S3 plus 5 GB from a public repository. Assume working DNS, permissive controls and correctly configured gateways. Count only the download payload.',
  modes:[
   ['Local only','Neither destination is inside the VPC. There is no matching external route, so neither download succeeds.'],
   ['NAT only','Both downloads use the default route to the public NAT gateway. This works, but S3 traffic adds to NAT processing.'],
   ['S3 endpoint only','S3 now works privately. The endpoint covers S3 addresses, so the public software repository still has no path.'],
   ['Both routes','The specific S3 route wins for course files. Only the 5 GB software download uses NAT.']
  ],
  metrics:i=>[['Course files',['No route','NAT','Endpoint','Endpoint'][i],i?'good':'loss'],['Updates',i%2?'NAT':'No route',i%2?'good':'loss'],['Via NAT',[0,105,0,5][i]+' GB']],
  compare:'Choose an S3 gateway endpoint for this same-Region S3 path. Keep a separate outbound path if the app still needs public updates. If policy forbids internet access, mirror approved packages to a reachable private location.',
  secure:'Restrict allowed buckets with endpoint and IAM policies. A public NAT gateway lets private clients initiate connections. It does not publish the portal to incoming student traffic.',
  cost:'Gateway endpoints for S3 carry no additional endpoint charge. Public NAT gateways have time and processing charges. Sending 100 GB through the endpoint avoids that NAT processing, while keeping the gateway for updates still incurs its time charge.',
  test:'Both routes are present. The software download works, but S3 returns an explicit AccessDenied response. What should you check first?',
  choices:[['The role, bucket and endpoint policies','A response arrived. Identify which policy applies to the failed action and resource. Check any required encryption key permissions too.'],['The size of the NAT gateway','The S3 endpoint route takes precedence. More NAT capacity cannot grant an object read.'],['The number of servers','Adding another server with the same permissions leaves the denied request unchanged.']],right:0,
  links:[['Gateway endpoints','vpc/latest/privatelink/gateway-endpoints.html'],['NAT gateways','vpc/latest/userguide/vpc-nat-gateway.html'],['Network access lists','vpc/latest/userguide/vpc-network-acls.html'],['Security groups','vpc/latest/userguide/vpc-security-groups.html'],['VPC pricing','https://aws.amazon.com/vpc/pricing/']]
 },
 alb:{
  name:'Load balancing',label:'Route students',chapter:9,lesson:126,
  title:'Which server receives a registration request?',
  need:'The catalog and enrollment apps share a web address. The college wants each request to reach the right app even when one enrollment server fails.',
  intro:'An Application Load Balancer (ALB) receives web requests and can inspect the requested path. A listener accepts a connection on a configured port. Its rules select a target group, a pool of servers running one application.',
  steps:[
   ['Accept a secure request','Students open the HTTPS site. A listener on port 443 uses a certificate for the site. If the app also requires encryption on the next connection, configure HTTPS to the targets.'],
   ['Evaluate rules in order','Rule 10 forwards /enroll/* to the enrollment group. Rule 20 forwards /catalog/* to the catalog group. Lower numbers are checked first. An unmatched request uses the default action, which returns a fixed 404 in our design.'],
   ['Check the selected group','The balancer periodically checks each target for readiness. Once a failing server crosses the unhealthy threshold, new requests normally go to healthy peers. The balancer does not rewrite a request into a different business operation.']
  ],
  experiment:'Follow a request',
  setup:'Enrollment has servers A and B. Catalog has server C. Assume health checks have settled, default health routing thresholds and no other forwarding rules. Pick a request or a failure.',
  modes:[
   ['View course','Rule 20 chooses the catalog group. The enrollment servers never see this request.'],
   ['Enroll','Rule 10 picks the enrollment group. Either healthy server can receive the request.'],
   ['A fails','The path still matches rule 10. B carries the enrollment work, so check whether it has enough capacity.'],
   ['Both fail','With only unhealthy registered targets in the selected group across enabled zones, the ALB can fail open. It sends traffic to unhealthy targets, so requests can fail. The catalog group does not take over.']
  ],
  metrics:i=>[['Path',i?'/enroll/4':'/catalog/4'],['Group',i?'Enrollment':'Catalog'],['Healthy',String([1,2,1,0][i])],['May receive',['C','A or B','B','A or B'][i],i===3?'loss':'good']],
  compare:'An ALB fits routing by web path or hostname. A Network Load Balancer works at the transport layer and can serve traffic such as UDP. A class streaming application that requires UDP needs a different listener design from the web portal.',
  secure:'Allow the application port and health checks from the ALB security group. The app must still verify that the student is allowed to enroll. Passing a health check does not authenticate a student.',
  cost:'Plan for load balancer hours and usage. The ALB measures dimensions such as connections, bytes processed and rules evaluated. A large file download and many short API calls can affect different dimensions.',
  test:'The college adds a broad /* rule at priority 5 forwarding to the catalog. Why does /enroll/4 now open the catalog?',
  choices:[['Server B has failed','Health checks affect the selected group. The earlier rule has already selected the catalog.'],['The default action ran first','The default action is used after other rules fail to match.'],['The broad rule matched first','Rule 5 matches before rule 10. Move the broad rule after the specific rules or make it the default action.']],right:2,
  links:[['Listener rules','elasticloadbalancing/latest/application/listener-rules.html'],['Health checks and fail-open behavior','elasticloadbalancing/latest/application/target-group-health-checks.html'],['Network Load Balancer','elasticloadbalancing/latest/network/introduction.html'],['Security groups','elasticloadbalancing/latest/application/load-balancer-update-security-groups.html'],['Pricing','https://aws.amazon.com/elasticloadbalancing/pricing/']]
 },
 scaling:{
  name:'EC2 Auto Scaling',label:'Prepare for demand',chapter:4,lesson:61,
  title:'When should the extra servers start?',
  need:'At 9 am, course registration jumps from 40 to 180 requests per second. A new server takes eight minutes to become ready. The team can predict the start of registration but cannot predict every later spike.',
  intro:'An Auto Scaling group manages a fleet of EC2 instances. Its minimum and maximum bound the size. Desired capacity is the size the group tries to maintain. A server that has been requested may still be starting up.',
  steps:[
   ['Measure capacity first','Tests show that one instance can handle 40 requests per second at acceptable response times. Divide 180 by 40 and round up to five. If one machine may fail, six ready machines leave five survivors.'],
   ['Schedule the predictable rush','Use a scheduled action to raise the desired capacity and, if necessary, the minimum before opening. Allow time for startup, registration, checks and variation. Schedule a later reduction of the temporary minimum.'],
   ['React to later changes','Target tracking adjusts capacity to keep a chosen measurement near a target. Requests per target can fall when you add servers at the same demand. Total incoming requests stay the same. Check warmup settings before interpreting a delayed response.']
  ],
  experiment:'Choose a launch time',
  setup:'Two servers are already ready. The maximum is six. Assume eight minutes from each launch to readiness, no failures, no other scaling actions and no database bottleneck. Compare capacity at 9 am.',
  modes:[
   ['Wait until 9:00','Four new instances are starting. The original two can finish 80 requests per second. Even an immediate scaling decision leaves a gap.'],
   ['Start at 8:55','Five minutes have passed. Three more minutes are needed before the new servers can help.'],
   ['Start at 8:50','All six are ready by 8:58 in this model. Losing one would leave 200 requests per second of capacity.'],
   ['Cap at four','The schedule runs at 8:50 with a maximum and desired count of four. Starting early fixes timing, but four servers still fall short.']
  ],
  metrics:i=>{
   const elapsed=[0,5,10,10][i],desired=i===3?4:6
   const ready=elapsed>=8?desired:2,diff=ready*40-180
   return [['Desired',desired],['Ready at 9',ready],['Capacity',ready*40+' / sec'],[diff<0?'Shortfall':'Spare',Math.abs(diff)+' / sec',diff<0?'loss':'good']]
  },
  compare:'Use a schedule for a known opening time and dynamic policies for changes afterward. A load balancer distributes traffic to ready servers. The scaling group changes the number of servers. Replacing an unhealthy instance and adding new capacity solve separate problems.',
  secure:'Launch from a tested template with the intended application role and network rules. Avoid putting reusable credentials into startup scripts. Check that a replacement works without anyone signing into it.',
  cost:'Four extra instances running ten minutes early add 40 instance-minutes in this example. Compare that cost with the impact of failed registrations. A high minimum left in place overnight can prevent the group from shrinking.',
  test:'Traffic is now quiet. Desired capacity is six and a scheduled minimum of six is still active. Why can target tracking fail to shrink the group to two?',
  choices:[['The minimum still requires six','Lower the temporary minimum when the peak ends. The group can then scale in if policy conditions allow it.'],['The load balancer keeps six running','The balancer chooses where requests go. The scaling group enforces the minimum.'],['The launch template sets the fleet size','A template defines the instances to launch. The group sets the fleet limits.']],right:0,
  links:[['Group capacity','autoscaling/ec2/userguide/auto-scaling-groups.html'],['Scheduled scaling','autoscaling/ec2/userguide/ec2-auto-scaling-scheduled-scaling.html'],['Target tracking','autoscaling/ec2/userguide/as-scaling-target-tracking.html'],['Pricing','https://aws.amazon.com/ec2/autoscaling/pricing/']]
 },
 ebs:{
  name:'Amazon EBS',label:'Recover a disk',chapter:6,lesson:84,
  title:'Can a replacement server use the original disk?',
  need:'A lab application writes a large index to a disk. Its server fails at 10 am. A consistent snapshot taken at 9:45 is available. The team can launch a replacement in either of two zones.',
  intro:'Amazon Elastic Block Store (EBS) gives a virtual server a volume that behaves like a disk. The operating system organizes its blocks into a file system. A volume belongs to one Availability Zone. It can outlive the server if it was retained.',
  steps:[
   ['Separate the server from the disk','Check the volume’s deletion setting before relying on it for recovery. If a retained disk is healthy, available and detached, a compatible replacement in the same zone can attach it. Mount the existing file system without formatting it.'],
   ['Capture a recovery point','A snapshot preserves the disk’s state at a point in time. Coordinate writes with the app when consistency matters. An app may still have changes in memory that were never written to disk.'],
   ['Recover in a different zone','Create a new volume from the snapshot in the replacement server’s zone. Attach it, mount the file system and verify the index. Changes made after the snapshot must be replayed or rebuilt.']
  ],
  experiment:'Choose the recovery path',
  setup:'The original disk in zone A was retained and detached. It holds every saved change through 10 am. Assume the snapshot is complete, the Region is unchanged and the original disk is available unless otherwise stated.',
  modes:[
   ['Reuse in A','Attach the retained disk to a replacement in A. Check the file system and application state before accepting traffic.'],
   ['Attach in B','The original disk belongs to A. A server in B cannot attach it, even though both zones are in the same Region.'],
   ['Restore in B','If A is unavailable, restore the 9:45 snapshot into a new volume in B. The missing 15 minutes describe the age of the data, not the time needed to restore it.']
  ],
  metrics:i=>[['Server',i?'Zone B':'Zone A'],['Disk',i===2?'New in B':'Original in A'],['Attach',i===1?'Blocked':'Possible',i===1?'loss':'good'],['Data through',['10:00','Unavailable','9:45'][i]]],
  compare:'A server that needs its own disk fits EBS. For a shared folder across Linux servers in different zones, consider EFS. EBS Multi-Attach has special volume and same-zone requirements. Multiple writers also need software that coordinates access.',
  secure:'Enable encryption and restrict access to snapshots and the encryption key. Test the recovery role’s permissions before an outage. A usable backup needs both a snapshot and a supported way to decrypt it.',
  cost:'Estimate provisioned disk size, any separately provisioned performance and stored snapshot data. A retained disk can keep incurring charges after its server is gone. Check which disk the application uses before retiring old resources.',
  test:'The only available backup is the 9:45 snapshot. The college allows at most five minutes of lost work at 10 am. Would a faster replacement server meet that goal?',
  choices:[['Yes, if it starts in five minutes','Startup speed affects downtime. The snapshot would still be 15 minutes old.'],['No, a more recent recovery point or replay is needed','The latest acceptable point is 9:55. Recover later changes from a separate durable record or use a design that captures them more frequently.'],['Yes, by attaching the original disk across zones','A volume in A cannot attach directly to an instance in B.']],right:1,
  links:[['Attaching a volume','ebs/latest/userguide/ebs-attaching-volume.html'],['Snapshot recovery','ebs/latest/userguide/ebs-restoring-volume.html'],['Multi-Attach','ebs/latest/userguide/ebs-volumes-multi.html'],['Encryption','ebs/latest/userguide/ebs-encryption.html'],['Pricing','https://aws.amazon.com/ebs/pricing/']]
 },
 efs:{
  name:'Amazon EFS',label:'Share lab files',chapter:6,lesson:91,
  title:'Why does a saved project disappear on another server?',
  need:'A student saves a project on lab server A. After reconnecting, the portal sends the student to server B in another zone. The application expects the same Linux directory to be present on both machines.',
  intro:'Amazon Elastic File System (EFS) is shared storage that compatible clients can mount as a directory. Mounting connects a local path such as /projects to the remote file system. Both machines can then open files by the same names.',
  steps:[
   ['Create one shared file system','A Regional EFS file system stores data across multiple Availability Zones. Create a mount target, a network entry point, in each zone where the lab runs. The targets lead to the same files.'],
   ['Connect both clients','Use Network File System (NFS), the protocol for accessing files over the network. Allow TCP port 2049 from the lab servers to the mount targets. Mount the same file system and project directory on both machines.'],
   ['Verify permissions and visibility','Have the student save and close a file on A. Reopen it on B with the appropriate user identity. Test that an unrelated student cannot read it. If two programs can edit the same file simultaneously, plan how they coordinate writes.']
  ],
  experiment:'Move the student to server B',
  setup:'A has saved and closed project.txt. B starts a fresh session. Assume matching file permissions unless the choice changes them. Never treat a failed mount as an empty project directory.',
  modes:[
   ['Separate disks','The path is spelled identically, but each disk contains different data. B sees its own directory. The original still exists on A.'],
   ['Shared EFS','Both clients open the same directory on one Regional file system. B can reopen the saved project through its local mount target.'],
   ['Block NFS','A new mount on B fails when the network blocks TCP 2049. Check connectivity before changing file permissions.'],
   ['Wrong user','B can reach the file system, but the current user lacks permission to open the project. Fix the application’s identity mapping and authorized directory permissions.']
  ],
  metrics:i=>[['B uses',i?'EFS':'Own disk'],['Network',['Local','Reachable','Blocked','Reachable'][i]],['Result',['File missing','File opens','Mount fails','Access denied'][i],i===1?'good':'loss']],
  compare:'Use EFS when multiple Linux clients need a common directory. EBS fits software expecting a disk. S3 fits whole objects that the app can fetch by key. A load balancer that keeps a student on one server can hide the problem until that server fails.',
  secure:'Restrict mount target traffic to the lab clients. An EFS access point can enforce a root directory and a user identity. Use file system policies to require the intended access point, and protect network traffic with encryption in transit.',
  cost:'Consider stored data, the storage class, throughput mode and retrieval charges for less frequently accessed files. A mount target in each client zone helps avoid unnecessary cross-zone data transfer. Regional storage still needs a backup plan for mistakes.',
  test:'The network and mounts work. Two students can open each other’s projects. Which change directly addresses that problem?',
  choices:[['Add a mount target','Mount targets provide connectivity. The users already have it.'],['Buy more throughput','Faster access does not separate student identities.'],['Enforce the intended user and directory permissions','Check identity mapping, directory ownership and file permissions. Use restricted access points and policies where each project needs an enforced entry point.']],right:2,
  links:[['Regional file systems','efs/latest/ug/features.html'],['Mounting EFS','efs/latest/ug/how-it-works.html'],['NFS network rules','efs/latest/ug/network-access.html'],['Access points','efs/latest/ug/efs-access-points.html'],['Pricing','https://aws.amazon.com/efs/pricing/']]
 }
}
