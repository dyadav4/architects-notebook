// Lesson ID, earlier lesson or starter, concept, explanation. Stable IDs keep progress intact.
const bridgeRows=`
0|s5|Failure boundary|Two servers can share one power supply. Losing it takes both offline. Identify what can fail together, then check that the remaining location has both computing capacity and a copy of the saved records.
1|0|Data residency|Residency is a rule about where data is allowed to live. A managed service is one whose operation the provider handles in part. A location must satisfy both the storage rule and the service requirement before distance matters.
2|s2|Guest and host|The host is the physical computer running the virtualization software. The guest is the operating system inside your rented machine. When someone says “patch the server,” ask which layer needs the fix.
3|2|Startup image versus size|An image supplies the starting software, like a lab installation disk. The instance type determines the computing resources available to that software. Two machines can use the same image and have different amounts of memory.
4|3|Baseline and peak|If the portal normally needs two machines but needs ten at registration time, two is the baseline and ten is the peak. Use a measurement such as requests per server to tell when demand changes.
5|4|Stateless worker|A worker is one running copy of the application. If another copy can handle the next request without the first copy’s private memory, the workers can share the load. Throughput is the number of requests completed per second.
6|5|Session identifier|An identifier is like a coat-check ticket. The browser presents a reference and the server looks up the saved items. A sticky session sends that browser back to the same worker, which becomes a problem if that worker fails.
7|0|Independent failures|Two components fail independently if learning that one failed leaves the probability of the other failing unchanged. If both are needed, multiply their chances of working. If either suffices, start with the chance that both fail.
8|7|Copies and history|A replica is another working copy. If a deletion reaches both copies, neither has yesterday’s file. A saved older version lets you recover a previous state.
9|6|Who accepts the request?|A public endpoint is an address clients can contact. A browser can ask that endpoint for a timetable without ever receiving the login details needed to query the database.
10|s4|Production and sandbox|Production handles real enrollments. A sandbox is a place for experiments. A tag is a label such as Environment = Test. It can help group costs, but attaching it alone changes no permissions.
11|10|Quota headroom|Headroom is the unused part of an allowance. If 4 of 48 units are already in use, 44 remain. Check the other limits too, including how many requests can run at the same time.
12|3|Declarative template|A template lists the resources you want. A change set previews what an update would add, replace or remove. Staging is a test environment where you can rehearse that change before it affects students.
13|8|Workload and review lens|A workload is the set of parts that deliver one outcome, such as registration. A lens is a set of review questions for that type of system. A milestone records the answers at one point so you can compare later evidence.
14|s4|Permission inheritance|A policy is a set of access rules. A group lets several existing users share those rules. Federation lets people sign in through an identity system the college already operates.
15|14|Root versus routine access|The root identity can perform exceptional account tasks. A recovery email or phone can help restore access to it. Protect those channels as carefully as the normal login.
16|14|Prefix and wildcard|A prefix is the beginning of an object name. In incoming/* the star can match receipts.pdf or term1/results.csv. A condition can add a requirement such as creating a file only when that name is unused.
17|16|Missing permission versus a prohibition|If a request has no grant, adding a suitable grant can help. If a rule explicitly blocks unencrypted requests, change how the request is sent. HTTPS uses TLS to protect traffic in transit.
18|3|Instance profile|A profile connects a role to a virtual machine. The application uses that role to get temporary proof of identity. If it still uses a manually supplied key, it may be acting as a different identity.
19|17|Trust versus permission|Think of borrowing a staff badge. The trust rule determines who may borrow it. The permissions on the badge determine which rooms the borrower may enter.
20|19|Temporary session|A session is a limited period of access. AWS Security Token Service (STS) issues temporary credentials for it. Being authorized to do a job and still having valid credentials are separate checks.
21|20|Confused deputy|A deputy acts for someone else. A vendor serving several customers must keep each customer’s request tied to the correct destination account. An external ID identifies that relationship.
22|19|Directory and permission set|A directory holds staff identities and group membership. A permission set describes the access a group should receive in an assigned account. One staff login can lead to different permissions in different accounts.
23|10|Organizational unit|An organizational unit (OU) groups AWS accounts. A service control policy (SCP) sets limits for those accounts. Think of a college-wide rule that a department administrator cannot relax by handing out a new badge.
24|17|Intersection of permissions|Imagine two lists, actions the role policy grants and actions the boundary permits. For this identity-policy example, keep only actions on both lists. Check for any explicit denial too.
25|16|Comparing labels|A principal is the caller. If the caller’s project label is Robotics and the server’s label is Biology, the labels differ. A rule that relies on a match also relies on trusted labels.
26|19|Two owners, two decisions|The caller’s organization approves the request and the file owner accepts that caller. An encrypted object may also require permission to use its AWS Key Management Service (KMS) key to make the data readable.
27|23|Landing zone|A landing zone is a prepared environment for multiple accounts. Provisioning creates and sets up an account. Drift means its actual settings have moved away from the expected setup.
28|26|Stored versus readable data|A stored file can be encrypted on disk and still open normally for an authorized person. Ask two separate questions. Who can request the file, and who controls the key used to read it?
29|28|Key policy|A key policy is an access rule attached to an encryption key. A key alias is a convenient name for a key. When two accounts use the same nickname, a full resource identifier removes ambiguity.
30|29|Two jobs for two keys|A data key protects the file contents. A wrapping key protects that data key. The wrapped copy can travel with the encrypted file. Reading the file requires access to the right key as well as the stored bytes.
31|30|Key identity and key material|Think of a key’s name as a stable label. The material used for new encryption can change while the label stays the same. Ask whether the requirement concerns future writes or every existing file.
32|s1|Two separate connections|A certificate helps a browser verify the site it contacted. A listener accepts connections on a port. If a load balancer opens another connection to the app, check how that second connection is protected too.
33|18|The three copies of a password|A password change can affect the value accepted by the database, the value stored for the app and a temporary copy the app keeps in memory. A mismatch at any step can interrupt sign-in.
34|33|Configuration paths|A configuration value tells an app how to run. The names /test/limit and /live/limit distinguish two environments. A feature flag is a setting that turns a feature on or off.
35|32|Web request inspection|An access control list (ACL) here is a collection of rules for web requests. A rate limit counts requests over time. A false positive is an ordinary request that a rule mistakenly flags.
36|35|Distributed denial of service|A distributed denial-of-service attack (DDoS) can overwhelm a service with traffic from many sources. Distinguish the volume a system must absorb from the content of any one request.
37|19|Finding versus event|A recorded event describes a particular action. A finding flags activity worth investigating. CloudTrail records AWS actions that can help you check which identity made a change.
38|28|Sensitive data discovery|A bucket’s settings tell you who might open it. To learn whether its contents include student identifiers, you need to examine the supported files themselves. These checks answer different questions.
39|3|Software packages and images|A package is a bundle of software. A container image bundles an app and its dependencies. A vulnerability is a weakness in that software. A previously built image may contain a flaw discovered only today.
40|37|Coverage before conclusions|Aggregation brings reports into one view. Triage means deciding which reports need attention first. If only two of five accounts send findings, a quiet dashboard tells you little about the other three.
41|22|Sign-in token versus AWS credentials|A student signs in to the portal and receives a token, proof that the portal can check. Uploading directly to AWS is a separate request and needs a supported way to authorize that upload.
42|s1|Reading an address range|CIDR is a way to write a network prefix and its length. In 10.20.0.0/16 the first two numbers are fixed. Every address starting with 10.20 is inside that range, including 10.20.4.7.
43|42|Count the variable bits|Subtract the prefix length from 32. A /26 has six variable bits, giving 2 × 2 × 2 × 2 × 2 × 2 = 64 addresses. Subtract reserved addresses before counting the machines that fit.
44|42|Most specific destination|A route pairs a destination range with the next place to send a packet. Think of an address book with both a general campus entry and a more precise entry for one building. The closer match decides.
45|44|Three checks for reachability|A public IPv4 address identifies the server on the internet. A route tells packets where to go. Traffic rules decide whether the connection is permitted. A program also needs to be listening on the requested port.
46|45|Outbound traffic|Egress means traffic leaving a network. A public network address translation (NAT) gateway lets a private machine start a connection using a public address and directs replies back to it.
47|46|Address families|IPv4 and IPv6 use different address formats. The IPv6 default route is written ::/0. Carrying traffic toward an IPv6 destination and translating between address formats are different jobs.
48|44|Stateful filtering|A stateful rule system remembers an allowed connection. If an app is allowed to start a database connection, the security group recognizes the reply as part of it. A new connection in reverse is a separate decision.
49|48|Temporary reply port|A browser might use local port 51000 to reach a server on 443. The reply goes back to 51000, the temporary or ephemeral port. A stateless subnet access control list checks the reply separately.
50|43|Virtual network card|An elastic network interface (ENI) is a virtual network card in a subnet. It carries IP addresses and a hardware-style identifier called a MAC address. Its subnet determines which zone it belongs to.
51|50|Address lifetime|An allowlist describes accepted source addresses. The partner sees the address used to send traffic out to it. Ask whether that visible address will stay the same when a machine is replaced.
52|46|Service prefix list|A prefix list groups network ranges under one identifier. A route can use that identifier to send traffic for a service such as S3 down a different path from general internet traffic.
53|50|Local destination for a service|An interface endpoint puts private network addresses in your subnets. With private DNS configured, the usual service name can resolve to those addresses. The client can keep using the familiar name.
54|48|Symmetric routing|A stateful firewall matches replies to requests it saw earlier. Draw arrows for both directions. If a reply travels past a different inspection point, that point may have no record of the request.
55|49|Traffic metadata|Metadata describes the exchange, such as source, destination and port. The payload is what the app actually sent. An HTTP 403 response means a web component refused the request after it reached that layer.
56|3|Boot disk|Booting starts the operating system. Its main disk, called the root volume, contains the files needed to start it. A tested Amazon Machine Image (AMI) gives replacement servers a known starting point.
57|s2|Working set|The working set is the data a program needs close at hand while it runs. If a lookup table needs 12 GB of memory and a machine has 8 GB, a faster processor alone cannot make it fit.
58|57|CPU credit balance|Think of an allowance that builds up during quiet periods and gets spent during busy ones. Compare a five-minute burst with several hours of work. The same machine can behave differently once its balance runs down.
59|56|First boot|An image can contain software common to every department. User data supplies startup instructions specific to a machine, such as which department’s settings to download. Initialization finishes only when the app is ready to serve.
60|59|Repeatable launch|A launch template records choices for new machines. A fleet is the set already running. Updating a recipe affects the next batch, so plan how to replace older machines and how to revert if errors rise.
61|5|Target versus current size|An Auto Scaling group manages a collection of machines. If it should have four healthy members and one fails, the target stays four while the current healthy count drops to three.
62|61|Measure work per server|With 120 requests per second divided evenly across four servers, each sees 30. Across six servers, each sees 20. The total stays 120. Choose a measurement that reflects relief when capacity increases.
63|62|Startup lead time|A scheduled action changes capacity at a chosen time. Count backward from when users need service. If setup takes ten minutes and checks take two more, starting ten minutes early is already too late.
64|61|Draining work|A lifecycle hook gives a worker time to finish or save a restart point before a planned shutdown. A heartbeat tells the controller that cleanup is still underway. An unexpected loss may leave no time for cleanup.
65|0|Tightly coupled computation|In high-performance computing (HPC), a simulation may divide work among computers called nodes. If each step waits for all nodes to exchange results, small network delays add up.
66|65|Shared hardware risk|A rack houses several physical machines. A power fault can affect the whole rack. A quorum is the minimum number of members that must agree, such as two out of three. Count how many survive the same fault.
67|66|Replica placement|A placement partition groups machines on a set of racks. A replica is a copy of the data. Separating machines only helps a particular file if its copies actually land in different groups.
68|53|Remote administration|A shell accepts commands on a machine. Secure Shell (SSH) is one way to open a remote shell. A management agent is software running on the host that can instead contact a management service over an outbound connection.
69|64|Queue and scheduler|A queue holds jobs waiting to run. A scheduler selects jobs whose inputs and computing resources are ready. A container packages each job’s code and dependencies. A Lambda invocation is a single time-limited run of a function.
70|16|Name versus folder|In photos/2026/class.jpg the slashes are part of the object’s name. Changing photos/ to archive/ changes every matching name. An app expecting ordinary file operations such as directory renames may need a file system.
71|70|Freshness at the source|A cache keeps a nearby copy for reuse. A content delivery network (CDN) can serve that copy without contacting the bucket. Before investigating a stale result, identify which system actually returned the bytes.
72|71|Name versus version|A key answers “which document?” A version ID answers “which saved edition?” A delete marker can hide the document from an ordinary lookup while earlier editions still have their own IDs.
73|72|Two age clocks|A transition changes how a file is stored. Expiration removes data or changes what a normal lookup sees. If a version is replaced on day ten, its age as an older version starts at zero on day ten.
74|8|Infrequent access|IA means infrequent access. How often you open a file, how quickly you need it and whether you can recreate it are separate questions. A rarely used original and a replaceable thumbnail deserve different treatment.
75|74|Changing access patterns|A tier is a storage option within a class. A video may be popular during one week and quiet for months. Decide whether a later request must start immediately or can wait for the data to be restored.
76|75|Restore versus download|A restore job makes archived data accessible for a period. A download transfers that accessible copy to a client. When comparing deadlines, allow time for both steps.
77|26|Ownership and public access|Ownership identifies the account that controls the object. An S3 access control list (ACL) is an older way to grant access to a bucket or object. A policy can name a specific partner without opening access to everyone.
78|20|Delegated upload|PUT is the request method for writing an object. A presigned link carries permission for the specified operation. Someone who receives a forwarded link may also be able to use it while it remains valid.
79|72|Retention by version|Retention sets how long a particular version must survive. The version that appears under a familiar name can change. Record the protected version’s identifier so an auditor can retrieve that exact copy.
80|72|Live copy versus backfill|Asynchronous copying means a write may finish before the destination receives its copy. Backfill means copying items that already existed before the replication rule began.
81|70|Parts and units|A large upload can be split into numbered pieces. A tebibyte (TiB) contains 1,024 gibibytes, each containing 1,024 mebibytes (MiB). Divide the full size by the part size and round up to count parts.
82|1|Shorter network path|A nearby edge location can accept an upload and forward it toward a distant bucket. The entry point changes. The bucket still lives in its chosen Region.
83|69|Safe retries|An event reports that something happened. A queue holds a request for later work. A processor is idempotent when handling the same event again leaves the intended result unchanged, such as a single thumbnail for one image version.
84|56|Disk and file system|A block device supplies numbered chunks of storage. Formatting a blank disk creates a file system that organizes those chunks into files. Mounting makes an existing file system accessible at a path.
85|84|Scratch space|A computation can temporarily spill data from memory to disk. If the worker disappears, ask whether the original inputs still exist and whether there is enough time to recompute the missing work.
86|84|Capacity, IOPS and throughput|Capacity is how much fits. IOPS counts input and output operations per second. Throughput counts bytes per second. A solid-state drive (SSD) handling 1,024 reads of 4 KiB each second delivers 4 MiB/s.
87|86|Small operations add up|Multiply operations per second by the size of each operation. Divide KiB per second by 1,024 for MiB per second. Also measure tail latency, the wait experienced by the slowest requests.
88|86|Sequential versus random|Reading a whole book in order resembles a sequential scan. Jumping between thousands of scattered entries is random access. A hard disk drive (HDD) spends time moving its read head between distant locations.
89|84|Consistent recovery point|A snapshot records disk blocks at a point in time. To quiesce an application, let pending writes finish and temporarily stop new ones. This helps the saved blocks represent a complete operation.
90|89|Nested storage layers|Picture a disk containing a partition, which contains a file system. Making the outer container larger can leave unused space outside the inner one. Check the size each layer reports.
91|84|Mounting a shared folder|Amazon Elastic File System (EFS) exposes files over Network File System (NFS). A mount target gives computers a network address for reaching the file system. A mount makes its folders appear in a local directory.
92|91|File owner versus network client|POSIX file permissions use numeric user and group identifiers, UID and GID. Two programs that reach the same file server can have different rights to open or modify a particular file.
93|73|Price the reads too|A file can keep the same path while moving to a lower-cost storage tier. If the tier charges for access, include automated reads such as nightly scans when estimating savings.
94|91|File sharing on Windows|Server Message Block (SMB) is a file-sharing protocol. Active Directory supplies user and group identities. Windows file permissions describe which of those identities may open or modify a file.
95|65|Parallel scratch storage|A parallel file system lets many compute nodes work on a large dataset at once. Import brings source data into the working environment. Export saves the results back to lasting storage.
96|94|Block and file protocols|NFS and SMB let a client open named files. With iSCSI the client sees disk blocks over a network and can manage a file system itself. Inventory the interfaces the existing applications actually use.
97|89|Snapshot versus clone|A snapshot captures a point in time. A writable clone starts with that view and lets a developer make changes separately. Two independent views may still depend on the same underlying storage.
98|s3|Relationships and isolation|A join matches rows across tables using a shared field, such as course ID. A constraint enforces a rule. Isolation governs what concurrent transactions can see as they check and update the same row.
99|2|Database engine and schema|The engine is the software that runs database commands, such as PostgreSQL. A schema describes the tables and their rules. A subnet group identifies network locations where the managed database can run.
100|99|Synchronous standby|The writer waits for the standby as part of committing a change. A standby is prepared to take over if the writer fails. Check separately whether the deployment allows normal application reads on that standby.
101|100|Asynchronous copy|A writer can finish a change before a read replica shows it. The delay is replication lag. A student checking the seat just booked has a stricter freshness requirement than a daily reporting job.
102|100|Count the database instances|Draw the writer, then draw each standby. Mark which ones accept reads. In a semi-synchronous cluster a write waits for acknowledgement from at least one reader, while another reader may still be catching up.
103|102|Storage versus compute|Storage keeps the data. A database instance runs the queries. Several durable copies of the data can exist even when only one running instance is available to process queries.
104|103|Connection versus query|A connection is a conversation with one database instance. A query is one question asked during it. A pool keeps connections open for reuse. Count the conversations when checking how work is distributed.
105|57|Lower and upper bounds|The minimum is how far computing capacity can fall. The maximum is how far it can grow. A database can use less processing power overnight while keeping every byte of stored data.
106|101|Switchover versus failover|A planned switchover gives the team a chance to synchronize before moving the writer. During an unexpected failure, the newest changes might still be on the unavailable side.
107|104|Connection sharing|A proxy sits between clients and the database. It can lend an available database connection to different clients in turn. Pinning means a particular client needs to keep its own connection, reducing how much can be shared.
108|89|Replaying the log|A snapshot is a starting point. A transaction log is the ordered record of later changes. Applying changes only up to a chosen time can reconstruct the state just before an error.
109|108|Named recovery point|A backup window for historical recovery moves forward over time. A manual snapshot can preserve a particular milestone, such as the end of a term. Check that a future administrator can also use its encryption key.
110|90|Growth ceiling|Allocated storage is the current disk size. Free space is what remains inside it. The maximum is a limit on future growth. A 100 GiB disk with a 150 GiB ceiling can grow by at most 50 GiB.
111|98|Index and execution plan|A book index helps you find a topic without reading every page. A database index helps locate matching rows. The execution plan describes how the engine intends to find them, including whether it will scan the whole table.
112|98|Two parts of an item key|A partition key groups related records, like a student ID. A sort key orders records within that group, like a date followed by a course ID. The pair must identify one item even when two events share a date.
113|112|Read first, filter second|Imagine opening only one student’s folder versus opening every folder and then discarding other students’ pages. Pagination means returning the result in chunks. A continuation key tells the client where to resume.
114|111|Alternate lookup|A global secondary index (GSI) organizes selected fields under another key. A projected attribute is a field copied into that index. A new lookup path can save reads while adding work whenever indexed data changes.
115|101|Freshness versus a lock|An eventually consistent read may briefly show the previous value. A strong read can show the latest completed write, but someone else can still change the item immediately after that read.
116|86|Rounding per operation|For ordinary writes billed in 1 KB increments, two separate 1.5 KB writes need two units each. Combining the sizes first would give three units and undercount the required four.
117|116|Pay per request or plan a rate|Provisioned capacity sets a planned rate of work. On-demand mode bills for requests. Throttling means some requests are being limited, so check both the traffic peak and where the requests land.
118|112|Hot key|A table may have ample total capacity while one key receives nearly every request. Sharding adds a suffix to split one busy group into several groups. A complete report may then need to read several groups.
119|83|One ID per intended action|A retry of the same order must carry the same operation ID. A genuinely new order needs a different ID. An atomic condition checks and writes as one indivisible step so two requests cannot both win.
120|98|Batch versus transaction|A batch sends several operations together for convenience. A transaction ties their success together. If the seat reservation and enrollment record must agree, decide what happens when just one change fails.
121|20|Logical expiry versus deletion|Time to live (TTL) marks when an item expires. Unix time counts seconds from the beginning of 1970 in UTC. An application can reject an expired session while a cleanup process still has the record waiting for removal.
122|115|Conflicting edits|Convergence means copies eventually agree once updates stop and changes arrive. If two campuses overwrite the same field at once, agreement on one final value can still lose one campus’s edit.
123|115|Two cached results|A cache might hold one course record and a separate list of all open courses. Updating the individual record does not necessarily refresh the list. Check which result the student actually requested.
124|123|Cache stampede|A cache miss sends a caller to the original database. If a popular entry expires, many callers can miss together. Letting one caller reload the entry while others wait reduces duplicate work.
125|112|Graph vocabulary|A vertex is an entity such as a student or device. An edge is a relationship, such as “used this device.” Following one edge is a hop. Finding other students who used the same device takes two hops.
126|32|What the load balancer can see|The host is the site name and the path is the part such as /courses. Application-level routing can inspect these details. Transport-level routing, also called Layer 4, uses connection information such as addresses and ports.
127|126|Transport protocols|TCP provides an ordered stream of bytes. UDP sends separate packets without guaranteeing delivery or order. If an app speaks UDP, a load balancer that only understands web requests cannot carry that conversation.
128|54|Transparent inspection|A network appliance is software that processes traffic, such as a firewall. Encapsulation places the original packet inside another packet for delivery to the appliance. GENEVE is the format used here.
129|59|Alive versus ready|Opening a network connection shows that a process is listening. Completing a small representative application request gives stronger evidence. A threshold tells the load balancer how many consecutive results count as a state change.
130|64|In-flight request|A file export that has started but has yet to finish is in flight. First stop assigning new requests to that machine. Then allow enough time for existing work to finish before stopping the program.
131|s1|Root name and record types|In a hosted zone for example.edu, example.edu itself is the apex and courses.example.edu is a name below it. A records give IPv4 addresses. AAAA records give IPv6 addresses. A CNAME points one name to another.
132|131|Canary release|A canary is a small trial of a new release. One DNS answer can be reused for many requests, so ten people sharing a cached answer may all see the same release.
133|131|Response time versus distance|Latency is the time a message takes to travel or a request takes to complete. Network paths can take detours. A nearby site can respond more slowly than one farther away.
134|133|Location of the lookup|A resolver is a system that looks up names for clients. Its location can differ from the person’s location. A default record handles requests that do not match a more specific location rule.
135|129|How long answers last|A DNS time to live (TTL) tells a resolver how long it may reuse an answer. A client can still use its old address while new lookups point to a replacement site.
136|124|Origin and edge|The origin holds the original content. An edge location can keep a reusable copy near viewers. A versioned file name such as map-v2.png lets a release request a fresh item under a new name.
137|77|Two requests to authorize|A viewer asks CloudFront for a file. CloudFront may then ask S3 for it. Origin access control (OAC) concerns that second request. Check whether the viewer could bypass CloudFront by going directly to S3.
138|136|When are two responses interchangeable?|A cache key is the label used to find a stored response. If two visitors need different languages, sharing a label can return the wrong page. If a label changes on every request, reuse disappears.
139|127|Anycast address|With anycast, several network locations advertise the same IP address. Routing takes clients to an entry point, then traffic continues to the application. An entry point can forward a live connection without caching a file.
140|59|An invocation|An invocation is one run of a function. The runtime is the software that runs your code. The handler is the part called for each event. A warm environment has already finished setup and may be reused.
141|140|Concurrency|Concurrency counts tasks running at the same instant. If ten tasks start every second and each lasts two seconds, roughly two groups overlap, giving about twenty active tasks under steady demand.
142|126|Route and integration|A route matches an action and path such as GET /courses. The integration is the program or service that handles it. An authorizer decides whether the caller may proceed.
143|69|Producer and consumer|A producer adds work to Amazon Simple Queue Service (SQS). A consumer asks for waiting messages, a process called polling. A side effect is something the worker changes outside the queue, such as sending a confirmation.
144|143|Hidden versus finished|A worker gets a receipt handle for this delivery attempt. The message is hidden temporarily while the worker runs. The worker uses the current handle to delete the message after completing its work.
145|144|Ordered groups|FIFO means first in, first out. Picture one line per account. The group ID chooses the line. A deduplication ID helps the queue recognize a repeated send within its deduplication window.
146|144|Isolating failures|A dead-letter queue (DLQ) holds work that has failed repeatedly. Redrive means moving messages to another queue for processing. A receive count measures delivery attempts, even when a worker crashed before finishing.
147|143|Fan-out|A topic is a named channel. A subscription connects a recipient to that channel. Think of sending a notice to each department’s inbox, then letting workers inside each department divide the work.
148|147|Event fields|An event bus receives reports of things that happened. JSON represents these reports as named fields and values. A rule might check both the source “registrar” and the status “confirmed” inside the details.
149|140|Workflow state|A state machine remembers the current step and what can happen next. A callback token identifies a waiting task. Compensation is an explicit business action, such as releasing a seat after an approval fails.
150|69|Image, task and service|A container runs software packaged with its dependencies. An image is the package used to start it. A registry such as Amazon Elastic Container Registry (ECR) stores images. A task runs a copy or group of containers. An Elastic Container Service (ECS) service keeps the desired number of tasks running.
151|150|Kubernetes vocabulary|A pod groups containers scheduled together. A node runs pods. The control plane coordinates the cluster. Helm charts package deployment instructions and operators automate management tasks. Amazon Elastic Kubernetes Service (EKS) runs the managed control plane.
152|150|Who supplies the machines?|The scheduler decides which tasks should run. The compute layer supplies the resources for those tasks. Choosing ECS answers the scheduling question. You still need to decide who manages the underlying servers.
153|143|Messaging compatibility|A broker receives and routes messages for clients. The protocol is the language they speak. RabbitMQ applications may rely on an exchange that uses a routing key to select queues. A new service must support the behavior the clients expect.
154|147|Replay and checkpoints|A stream retains a history of records for a period. A shard carries part of that history. Each reader can save its position, called a checkpoint, and resume or revisit retained records independently.
155|154|Buffering|A buffer holds incoming records until a delivery batch is ready. Like waiting for a bus to fill, this can move more people per trip while making the first person wait. Compare the wait with the alert deadline.
156|154|Offset within a partition|A Kafka topic is a named stream divided into partitions. An offset is a position within one partition. Each consumer group keeps its own reading positions so reporting and auditing can progress independently.
157|154|Two clocks|Event time is when something happened. Processing time is when the program handles it. A watermark estimates how far event time has progressed. A late reading can arrive after a result for its time interval was published.
158|70|Raw and curated data|Raw data preserves the original reading, including its unit. Curated data has been checked and standardized for use. Saving the input lets you repeat a conversion if a report later mixes Celsius and Fahrenheit.
159|158|Catalog versus contents|A catalog is like a library index. It records where a dataset lives and how to interpret its fields. A crawler examines samples to infer the structure, so check inferred types such as dates before relying on them.
160|159|Extract, transform, load|ETL means reading inputs, changing them and writing results. Spark divides processing among workers. Parquet stores values by column. A bookmark records progress through inputs, while the destination is sometimes called the sink.
161|26|Two paths to the same data|An analyst may read a governed table through a query tool or open its source file directly. A column filter on the table can hide email addresses only on paths that apply that filter.
162|159|Scan versus result|SQL is a language for asking questions about tables. SELECT * requests every column. A query asking for one total may still have to read millions of records. The scan is the input read to compute the answer.
163|162|Which files can be skipped?|A predicate is a test such as day = Monday. If Monday’s records have their own partition, the engine can skip other days. Cardinality counts distinct values. One folder per unique event can create too many tiny groups.
164|98|Warehouse and distribution|A warehouse organizes data for analysis. A fact table records events such as enrollments. A join matches them to related rows. Skew means one worker receives a disproportionate share and can delay the entire calculation.
165|164|External table|An external table describes files that remain outside the warehouse. A query can combine today’s local enrollment rows with previous terms stored in S3. The service still has to read the relevant history.
166|160|Cluster lifetime|A cluster is a group of computers working together. The Hadoop Distributed File System (HDFS) stores data across cluster machines. Before releasing those machines, verify which outputs have been saved independently.
167|111|Inverted index|Instead of opening every log entry to search for “timeout,” look up the word in a list that points to matching entries. A mapping describes the fields. A shard holds part of the index and a replica copies it.
168|8|Two recovery clocks|Mark the last recoverable record, the start of the outage and the first successful transaction afterward. Look backward from the outage for the potential data loss. Look forward for the interruption users experienced.
169|168|Total recovery time|If a restore takes 40 minutes, detection takes ten and testing takes fifteen, the interruption already reaches 65 minutes when these steps run in sequence. Include setup and traffic changes too.
170|169|What stays running?|A pilot light keeps the essential core alive, such as a database receiving changes. A template for the rest is only a plan. Count how long it takes to start the remaining parts and connect them.
171|170|Ready versus large enough|A smaller working portal might accept a handful of test bookings immediately. Compare the time needed to handle all students with the recovery target. Check whether the target permits limited service.
172|171|Two live sites|Active-active means both sites handle real work during normal operation. If both can sell the final seat, decide which system has authority to confirm it. Also check whether either site can carry the total load alone.
173|109|Plan, vault and recovery point|The plan says what to copy and when. A vault is a managed container for recovery points. Each recovery point represents data you can restore. Test whether a separate recovery team can actually use one.
174|84|Replication and failback|A replication agent copies changed disk blocks to a staging area. Failback is the later return to the original environment. Account for every change accepted at the recovery site before moving users back.
175|55|Management versus data event|Changing a bucket’s access policy changes the resource’s configuration. Reading an object uses the data inside it. These are different event categories. Check which category was recorded when the action occurred.
176|7|Percentile and dimension|If the 95th percentile (p95) is 400 milliseconds, roughly 95% of requests finished within that time. A dimension is a label such as instance ID that distinguishes one series of measurements from another.
177|176|Inside the guest|An agent runs inside the operating system. It can collect facts such as free space in a mounted file system. Decide whether you need a total for the machine or measurements for one particular program.
178|175|Event versus state|An event tells you someone changed a rule. A configuration record describes the rules that existed at a particular time. A compliance check compares those settings with a requirement.
179|176|Trace and span|A trace follows one request across services. A span measures one part of the work. Passing a shared trace identifier lets you connect the pieces. Sampling records a selection of requests to limit overhead.
180|132|Two releases at once|Blue and green are labels for two running versions of a system. Rollback means sending traffic back to the old one. Test whether the old program can still use the data written by the new one.
181|119|Backoff and jitter|A timeout limits a wait. Backoff increases the delay between attempts, for example one, two and four seconds. Jitter varies those delays across clients so they do not all retry together.
182|44|Direct versus transit traffic|Two networks are peers when they communicate directly. Transit means using one network as a path to a third. Draw the actual source and destination before choosing a link.
183|182|Hub routing|An attachment is a network’s connection to the hub. Association chooses which route table applies to arriving traffic. Propagation adds routes to tables. Check the path from each side separately.
184|53|Provider and consumer|The provider publishes a specific service behind a Network Load Balancer (NLB). The consumer gets an interface endpoint in its own network. Think of opening a service window between buildings that have the same room numbers.
185|44|Tunnel versus physical link|A virtual private network (VPN) tunnel protects traffic over another network using IPsec. Two tunnels can still depend on a single internet service provider (ISP). Trace the equipment underneath both paths.
186|185|Physical connection and logical interface|A virtual interface (VIF) carries a logical network connection over a physical circuit. Ask which networks it should reach. Separately check which part of the path is encrypted.
187|185|User versus site|A remote employee travels with a laptop. A campus network stays behind its router. Decide whether each person signs in individually or whether the connection is established between network gateways.
188|131|Inbound from where?|Name the direction from the AWS resolver’s perspective. A campus question about an AWS name comes in. An AWS question about a campus name goes out. Follow the name lookup before tracing the application request.
189|94|Local copy and cloud copy|A gateway can present a familiar shared folder while transferring changes to object storage in the background. The wide area network (WAN) connects the sites. A local save can finish before the remote upload does.
190|96|Where is the complete disk?|A volume supplies disk blocks. A cache keeps only some of them nearby. To judge how an outage affects the app, ask where it can retrieve a block it has never read before.
191|189|Copy versus continuous access|An initial copy moves the starting contents. Incremental copies transfer later differences. A cutover is the moment users begin working against the destination, so account for changes since the last completed copy.
192|78|Transfer protocol|SSH File Transfer Protocol (SFTP) is the language the partner’s existing client speaks. A home directory controls what that user sees on sign-in. The backing permissions determine which files the user may actually access.
193|101|Change data capture|A full load copies existing rows. Change data capture (CDC) follows the edits made while that copy is running. If ten changes arrive and only eight are applied each second, the backlog grows by two per second.
194|99|Data versus behavior|A homogeneous move keeps the same database engine. A heterogeneous move changes engines. Compare more than row counts. A stored procedure is code inside the database and may behave differently after conversion.
195|56|Rehosting|Rehosting moves an existing server with few application changes. Draw what the old software still calls, including login, file and license services. A successful boot only proves that the server started.
196|11|Price versus capacity|Paying for resources as you use them answers how the bill is calculated. Having a suitable machine available at a particular time and place is a separate capacity question.
197|64|Interruptible work|A checkpoint saves enough progress to resume elsewhere. A capacity pool groups machines that can become unavailable together. Check the cost of repeating lost work as well as the hourly price.
198|196|Hourly commitment|If you commit to five spending units per hour and eligible usage costs two in one hour and eight in the next, three units go unused in the first hour. The second hour still has three units above the commitment.
199|196|Matching the reservation|A Reserved Instance (RI) is a billing arrangement with matching rules. Tenancy describes how the underlying hardware is shared. Check location, operating system and machine attributes before applying a discount.
200|57|Price per completed job|If a machine costs half as much per hour but takes three times as long to finish a job, that job costs 1.5 times as much. Check response time during busy periods as well as average usage.
201|198|Amortized cost|An upfront payment of 120 units spread evenly across twelve months contributes ten units to each month in a simple comparison. The cash payment still happened up front. Decide which view answers the question.
202|201|Actual versus forecast|Actual spending records charges already reported. A forecast estimates where spending will end up. A notification based on either figure leaves a delay between using resources and receiving a warning.
203|25|Tagging for billing|A tag pairs a name with a value such as Project = Library. Label the resources that generate charges, then check whether that tag appears in the billing report. Decide how to split shared costs.
204|162|Granularity|Granularity is the amount of detail in each row. Monthly totals can hide an expensive hour. Choose the time interval, resource identifiers and cost columns needed to reproduce the charge.
205|46|Break-even traffic|Compare only costs that change between designs. Divide the extra monthly fixed cost by the savings per billable gigabyte. The units cancel to give gigabytes per month.
206|136|Count bytes as well as requests|If the cache serves one small icon but misses one large video, it handles half the requests and very little of the data. Sum the bytes served from cache before calculating the share of traffic saved.
207|191|Bits and bytes|A byte contains eight bits. A decimal gigabyte is eight billion bits. A link delivering one billion bits per second needs at least eight seconds for that gigabyte, even before setup and checks.
208|201|Eligible spending|Separate the database instance charge from storage, backups and traffic. If only 60 of 100 units qualify for a 20% discount, the saving is 12 units. Apply percentages only to the matching portion.
209|19|Which account made the request?|When someone assumes a role, the resulting session acts as that role. Identify the account that owns it. The researcher’s employer and the account responsible for the request may differ.
`.trim().split('\n').map(row=>{
 const [id,ref,title,body]=row.split('|')
 const starter=ref.startsWith('s')
 const target=starter?basics[Number(ref.slice(1))]:lessons[Number(ref)]
 const path=starter?'start/'+ref.slice(1):'lesson/'+ref
 return {id:Number(id),title,body,path,review:target.title}
})

// Sources for specific concepts checked in this review, separate from the exam objectives.
const conceptSources={
 27:'controltower/latest/userguide/what-is-control-tower.html',
 65:'AWSEC2/latest/UserGuide/placement-strategies.html',
 96:'fsx/latest/ONTAPGuide/what-is-fsx-ontap.html',
 97:'fsx/latest/OpenZFSGuide/creating-volumes.html',
 117:'amazondynamodb/latest/developerguide/on-demand-capacity-mode.html',
 145:'AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html',
 153:'amazon-mq/latest/developer-guide/welcome.html',
 156:'msk/latest/developerguide/what-is-msk.html',
 178:'config/latest/developerguide/evaluate-config.html',
 202:'cost-management/latest/userguide/budgets-managing-costs.html',
 208:'AmazonRDS/latest/UserGuide/USER_WorkingWithReservedDBInstances.html',
 16:'IAM/latest/UserGuide/reference_policies_evaluation-logic.html',
 17:'IAM/latest/UserGuide/reference_policies_evaluation-logic.html',
 18:'IAM/latest/UserGuide/id_roles_use_switch-role-ec2_instance-profiles.html',
 21:'IAM/latest/UserGuide/id_roles_common-scenarios_third-party.html',
 29:'kms/latest/developerguide/concepts.html',
 30:'kms/latest/developerguide/concepts.html',
 41:'cognito/latest/developerguide/what-is-amazon-cognito.html',
 43:'vpc/latest/userguide/subnet-sizing.html',
 44:'vpc/latest/userguide/route-tables-priority.html',
 48:'vpc/latest/userguide/vpc-security-groups.html',
 49:'vpc/latest/userguide/vpc-network-acls.html',
 55:'vpc/latest/userguide/flow-logs.html',
 56:'AWSEC2/latest/UserGuide/AMIs.html',
 70:'AmazonS3/latest/userguide/Welcome.html',
 81:'AmazonS3/latest/userguide/qfacts.html',
 91:'efs/latest/ug/accessing-fs.html',
 102:'AmazonRDS/latest/UserGuide/multi-az-db-clusters-concepts.html',
 116:'amazondynamodb/latest/developerguide/HowItWorks.ReadWriteCapacityMode.html',
 132:'Route53/latest/DeveloperGuide/routing-policy-weighted.html',
 141:'lambda/latest/dg/lambda-concurrency.html',
 144:'AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html',
 157:'https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/operators/windows/',
 169:'wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html',
 176:'AmazonCloudWatch/latest/monitoring/Statistics-definitions.html',
 198:'savingsplans/latest/userguide/what-is-savings-plans.html',
 209:'AmazonS3/latest/userguide/RequesterPaysBuckets.html'
}
function conceptURL(id){
 const url=conceptSources[id]
 return !url?'':url.startsWith('https://')?url:'https://docs.aws.amazon.com/'+url
}
function conceptNote(l){
 const b=bridgeRows[l.id],url=workedScenarios[l.id]?'':conceptURL(l.id)
 return `<section class="concept-note explain">
 <h2>${b.title}</h2><p>${b.body}</p>
 <div class="row wraprow small"><a class="textlink" href="#${b.path}/back/${l.id}">${icon('left')} Review · ${b.review}</a>
 ${url?`<a class="textlink" href="${url}" target="_blank" rel="noreferrer">${l.id===157?'Flink':'AWS'} reference ↗</a>`:''}</div>
 </section>`
}
function lessonMatches(l,terms){
 const b=bridgeRows[l.id],ex=examples[l.id]
 const s=workedScenarios[l.id]
 const fields=[...(decisionNotes[l.id]||[]).slice(0,2),s?.title,s?.setup,...(s?.choices.flat()||[]),l.title,l.need,l.choice,l.reason,l.trap,ex.question,ex.answer,b.title,b.body,...(foundations[l.id]||[]).slice(0,2),fmt(l.task),chapters[l.c].title].join(' ').toLowerCase()
 return terms.every(term=>fields.includes(term))
}
