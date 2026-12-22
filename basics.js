// A single example connects the optional introduction to the 15 exam chapters.
const basics = [
 {
  title:'Where does a website run?', short:'Cloud computing',
  lead:'Imagine your college asks you to build a course registration portal. At 9 am, a thousand students will open it. What has to be running before they arrive?',
  flow:[['device','Student','Opens the portal'],['server','Server','Runs the app'],['db','Database','Keeps the list']],
  copy:[
   'Your browser is a <b>client</b>. It asks for something, such as a list of courses. A <b>server</b> is a computer or program that answers requests. The <b>application</b> is the software that decides which courses to show. It gets the list from a <b>database</b>, an organized collection of records.',
   'The college could buy a computer and keep it running on campus. With <b>cloud computing</b>, it can rent computing power and storage when needed. Amazon Web Services (AWS) is one provider. The college still writes the registration rules and pays for the resources it uses.'
  ],
  question:'Your laptop is the only server. You shut it down after a demo. Can a classmate fetch a fresh course list?',
  options:['Yes, the web address still exists.','No, the program that answers is offline.'], correct:1,
  why:'A web address helps people find the program. A computer still has to run it. If the app and its data run in the cloud, closing your laptop leaves them running.',
  source:['Cloud computing','https://aws.amazon.com/what-is-cloud-computing/']
 },
 {
  title:'How does a click reach the portal?', short:'Networks',
  lead:'You type courses.example.edu into your browser. The browser needs a destination before it can ask for the timetable.',
  flow:[['device','Browser','Looks up name'],['map','DNS','Returns address'],['server','Portal','Receives request']],
  copy:[
   'The <b>Domain Name System (DNS)</b> lets your browser look up an <b>Internet Protocol (IP) address</b> for a name. Think of looking up the street address of a college. Once you have the address, you can travel there directly.',
   'Your browser connects to that destination. A <b>port</b> identifies which service to contact there. HTTPS, the encrypted way to exchange web messages, usually uses port 443. The browser sends a <b>request</b> for the timetable. The portal sends back a <b>response</b> with the data.'
  ],
  question:'The browser finds the right IP address, but the web server is offline. Which part worked?',
  options:['Finding the destination','Serving the timetable'], correct:0,
  why:'DNS did its job. The browser still needs a working connection and a running application to get a response.',
  source:['How DNS works','https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/welcome-dns-service.html']
 },
 {
  title:'What does a virtual server do?', short:'Compute',
  lead:'Two students want the last seat in a lab. The portal needs a running program to check their requests.',
  flow:[['device','Request','Join Lab 4'],['server','App','Checks rules'],['db','Database','Records seat']],
  copy:[
   'Running instructions takes <b>compute</b>. The processor (CPU) executes instructions, memory (RAM) holds work in progress, and persistent storage keeps information after a restart. A <b>virtual machine</b> is a software-defined computer with its own operating system. Software called a hypervisor shares a physical computer’s resources among virtual machines.',
   'Amazon Elastic Compute Cloud (<b>EC2</b>) lets you rent a virtual server called an <b>instance</b>. You can run the registration app on it. An <b>API</b>, or application programming interface, defines how another program can ask it to do something, such as “enroll me in Lab 4.”'
  ],
  question:'The app keeps a waiting list only in RAM. What happens if you restart the machine?',
  options:['The list reloads from the CPU.','The list disappears unless it was saved elsewhere.'], correct:1,
  why:'RAM holds temporary working data. The portal should save important records in persistent storage, such as a database. Let’s see how that also helps with the last seat.',
  source:['Amazon EC2','https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html']
 },
 {
  title:'Who gets the last seat?', short:'Data',
  lead:'Both students saw “1 seat left.” The app has to decide which enrollment to confirm, even if the requests arrive together.',
  flow:[['device','Two requests','Same lab'],['db','Database','One seat left'],['check','Result','One confirmed']],
  copy:[
   'A <b>relational database</b> stores related information in tables. One row might hold the lab number and seats left. Another table records which students enrolled. Looking up a row is a <b>read</b>. Changing it is a <b>write</b>.',
   'Ask the database to subtract one only if a seat remains. If that succeeds, record the enrollment in the same <b>transaction</b>, a group of changes saved together or undone together. The next attempt must check the remaining seats again. If there are zero, offer the waiting list.'
  ],
  question:'Why is it risky to check the seat count in the browser and then save each enrollment without checking again?',
  options:['The database would count a read as an enrollment.','Both students could act on the same old count.'], correct:1,
  why:'A read only checks the count. Both screens can show one seat. The database must enforce the rule as it updates the record so that only one request can claim that seat.',
  source:['Databases','https://aws.amazon.com/what-is/database/']
 },
 {
  title:'Who is allowed to change a grade?', short:'Permissions',
  lead:'You sign in and see your marks. The lecturer signs in to the same portal and can edit them.',
  flow:[['device','Sign in','Who are you?'],['key','Permission','Can you edit?'],['check','Decision','Allow or deny']],
  copy:[
   '<b>Authentication</b> verifies who you are. <b>Authorization</b> checks whether you may take a particular action on a particular record. The portal should check every grade change on the server. Hiding an Edit button leaves the underlying request possible.',
   'The portal itself also needs permission to use AWS resources. AWS Identity and Access Management (<b>IAM</b>) controls that access. For example, give the app a <b>role</b>, an identity it can use temporarily, with permission to read course files. The app still enforces the college’s rules for individual students.'
  ],
  question:'The portal recognizes a student and refuses their request to edit a mark. Which check blocked the change?',
  options:['Authorization','Authentication'], correct:0,
  why:'The portal already knows who the student is. It then checks whether that student can edit this mark. Give each person or program only the access it needs. This is called least privilege.',
  source:['IAM','https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html']
 },
 {
  title:'What if a server goes offline?', short:'Reliability',
  lead:'Registration opens. The app receives 100 requests every second. Two servers can each handle 70. Now one loses power.',
  flow:[['device','Students','100 per second'],['map','Load balancer','Picks a server'],['server','One left','70 per second']],
  copy:[
   'A <b>load balancer</b> distributes requests across servers. It periodically checks whether each server can respond. When one fails its checks and another is healthy, the balancer can send new requests to the healthy server. Here, demand exceeds the remaining capacity by 30 requests each second. Some requests may wait or fail.',
   'An AWS <b>Region</b> is a geographic area. It contains separate locations called <b>Availability Zones (AZs)</b>, each with one or more data centers. Placing servers in different zones helps them survive a local outage. The surviving zone needs enough capacity and access to the enrollment records.'
  ],
  question:'Each of two zones must handle all 100 requests per second if the other fails. Each server handles 70. How many servers do you need in each zone?',
  options:['One in each zone','Two in each zone'], correct:1,
  why:'Two servers in the surviving zone can handle 140 requests per second. A single server can handle only 70. In the first course simulation, try losing a zone and explain where its traffic goes.',
  source:['Regions and zones','https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html']
 }
]

// Chapter example, related starter step, then searchable terms.
const campus = [
 ['Keep registration open','If a building loses power, another location must be able to serve the students and reach their records. In the simulation, watch how many requests each location handles before and after the outage.',5,
  ['AZ · Availability Zone','An isolated location within an AWS Region. A Region contains multiple zones.'],['Load balancer','A service that distributes incoming traffic among servers.'],['Health check','A repeated test to see whether a server can respond.'],['Failover','Switching work to a working replacement after something fails.'],['Latency','How long one request takes. Throughput is how many requests finish per unit of time.'],
  ['Region', 'A geographic area where AWS operates several separate Availability Zones.'], ['SLA · Service Level Agreement', 'A provider’s documented commitment to a level of service. Check what is measured and which exclusions apply.']],
 ['Give the portal permission','The portal can read course outlines. It has no reason to delete them. Identify the program asking, the action it wants and the file involved.',4,
  ['IAM · Identity and Access Management','AWS controls for who can do what with AWS resources.'],['Principal','The person, service or other identity making a request.'],['Role','An identity that can be assumed to get temporary permissions.'],['Policy','A set of rules that allows or denies actions. An applicable explicit denial takes priority.'],['ARN · Amazon Resource Name','An identifier used to name an AWS resource.'],
  ['MFA · Multi-factor authentication', 'Sign-in using different kinds of proof, such as a password and a registered device.'], ['SDK · Software Development Kit', 'A library that helps a program call service APIs.'], ['IMDSv2 · Instance Metadata Service version 2', 'An EC2 service that uses a session token when programs request instance information, including temporary credentials for an attached role.']],
 ['Protect a transcript','A transcript can be exposed while traveling across a network or while saved on disk. Think about who can read it at each point.',4,
  ['Plaintext','The original readable information. Encryption turns it into scrambled data called ciphertext.'],['TLS · Transport Layer Security','A protocol that protects data traveling between two endpoints.'],['KMS · Key Management Service','An AWS service for managing encryption keys and controlling their use.'],['Decrypt','Use the right key to turn encrypted data back into readable information.'],
  ['ACM · AWS Certificate Manager', 'A service for obtaining, importing and managing certificates.'], ['SSE · Server-side encryption', 'The storage service encrypts the data as it stores it.']],
 ['Connect the right computers','Students need a route to the portal. Only the app needs a route and permission to contact the enrollment database. Check both the path and the access rules.',1,
  ['VPC · Virtual Private Cloud','A network you define in an AWS Region.'],['Subnet','A range of network addresses in one Availability Zone within a VPC.'],['Route table','Rules that tell traffic where to go based on its destination address.'],['NAT · Network Address Translation','Rewrites network addresses. A public NAT gateway lets private servers initiate outbound internet connections.'],['VPC endpoint','A private connection from a VPC to a supported service.'],
  ['CIDR · Classless Inter-Domain Routing', 'A way of writing address ranges. The number after the slash gives the length of the fixed network prefix.'], ['TCP · Transmission Control Protocol', 'A transport protocol that carries an ordered stream of bytes between endpoints.']],
 ['Handle the registration rush','If one copy of the app is too busy, run more copies. Predict how much work all copies together can finish in one second.',2,
  ['EC2 · Elastic Compute Cloud','An AWS service for renting virtual computers called instances.'],['Fleet','The group of instances running your application.'],['Scale out / scale in','Add or remove instances. Scaling up or down changes the size of each instance.'],['Backlog','Requests or jobs still waiting to be processed.'],
  ['AMI · Amazon Machine Image', 'The starting software and disk configuration for a new EC2 instance.'], ['Warm-up', 'The time needed for a new machine to become ready for normal work and measurement.']],
 ['Keep course outlines','Each syllabus PDF has a name. Upload a new copy under the same name and use version history to recover the previous one.',3,
  ['S3 · Simple Storage Service','AWS storage for individual items called objects.'],['Bucket','A container for objects in S3.'],['Object key','The name identifying an object within a bucket.'],['GET','A request to retrieve data. A 404 response means the requested item could not be found.'],['Delete marker','In a versioned bucket, a marker that hides an object from ordinary reads while older versions may still exist.'],
  ['PUT', 'An operation that can upload an object to a specified key.'], ['CDN · Content delivery network', 'A network of locations that can serve content closer to viewers.']],
 ['Share a project folder','A student saves a file through one lab computer and opens it on another. Both need access to the same files if edits are to carry across.',2,
  ['Block storage','Storage presented as a disk. The operating system can organize it into files.'],['EBS · Elastic Block Store','AWS storage volumes used like disks with EC2.'],['EFS · Elastic File System','A managed shared file system for compatible clients.'],['NFS · Network File System','A protocol that lets one computer access files over a network.'],
  ['IOPS', 'Input/output operations per second. Multiply by the average operation size to estimate bytes per second.'], ['MiB and MB', 'A mebibyte is 1,048,576 bytes. A decimal megabyte is 1,000,000 bytes.']],
 ['Confirm an enrollment','A student gets a seat, then immediately refreshes. A second copy of the database may still show the previous timetable.',3,
  ['SQL · Structured Query Language','A language for reading and changing data in tables.'],['Writer','The database instance that accepts changes.'],['Commit','Make a transaction final.'],['Read replica','A separate copy that can serve read requests.'],['Replica lag','The delay before a change reaches the copy.'],
  ['Connection pool', 'A group of open database connections that compatible requests can reuse.'], ['Transaction', 'A group of operations that commit together or roll back together.']],
 ['Speed up the course catalog','Thousands of students request the same course description. Keep a temporary copy nearby, but check the current seat count before confirming a place.',3,
  ['NoSQL','A family of databases using models such as key-value pairs and documents.'],['DynamoDB','An AWS database that stores items identified by keys.'],['Cache','A fast temporary store for data that may be requested again.'],['Cache hit / miss','A hit finds a usable copy. A miss requires a lookup elsewhere.'],['Invalidation','Telling a cache that a stored copy should no longer be used.'],
  ['GSI · Global secondary index', 'A second way to look up DynamoDB items using a different key.'], ['TTL · Time to live', 'A lifetime or expiry time. DynamoDB can delete expired items later, so hide expired data in the application if necessary.']],
 ['Deliver a lecture video','A student abroad can download the same video from a nearby location. Decide when a saved copy is safe to reuse.',1,
  ['DNS · Domain Name System','Looks up information such as an IP address for a name.'],['CloudFront','An AWS service that delivers content through a network of locations close to viewers.'],['Edge location','A site near users that can serve a copy of content.'],['Origin','The source from which content is fetched.'],['Cache key','The parts of a request used to identify a reusable response.'],
  ['ALB · Application Load Balancer', 'Routes web requests by rules such as the hostname or path.'], ['NLB · Network Load Balancer', 'Distributes transport connections or flows, including UDP traffic.']],
 ['Send confirmations later','Save the seat first. Put a request to send a confirmation email on a waiting list so the student can continue while another program sends it.',2,
  ['Queue','A place for messages to wait until a program can handle them.'],['SQS · Simple Queue Service','A managed message queue on AWS.'],['Worker','A program that takes a job and performs it.'],['Serverless','A model where the provider runs the underlying servers for you.'],['Lambda','An AWS service that runs your code in response to an event or request.'],
  ['Container', 'An isolated running copy of packaged software and its dependencies.'], ['Idempotent operation', 'Repeating the same operation has the same intended effect as doing it once.']],
 ['Count registrations by day','To count yesterday’s signups, open only yesterday’s records. Organizing data by date can reduce the amount a report must read.',3,
  ['Ingestion','Bringing data into a system for storage or analysis.'],['Query','A question expressed as instructions a database or analysis tool can run.'],['Athena','An AWS service that can run SQL queries against data in S3.'],['Partition','A group of records organized by a value such as date. Pruning skips irrelevant groups.'],
  ['ETL · Extract, transform, load', 'Read source data, reshape it and write the result to a destination.'], ['Columnar file', 'A format that groups values by column, allowing a query to read just the columns it needs.']],
 ['Recover after an outage','The portal is back after 20 minutes, but the latest backup is from 5 minutes before the outage. How long did students wait, and how much work might be missing?',5,
  ['RTO · Recovery Time Objective','The target maximum time to restore service after disruption.'],['RPO · Recovery Point Objective','How far back in time you can afford to lose recent data.'],['Backup','A saved copy from which data can be restored.'],['Warm standby','A smaller working version of a system that can grow during recovery.'],
  ['Immutable infrastructure', 'A deployment model in which updates replace machines with new versions.'], ['Jitter', 'A random change in retry timing that helps spread requests out.']],
 ['Move off campus','The portal moves to AWS while an older records system stays on campus. The two networks need a reliable connection during the move.',1,
  ['Hybrid','Using on-site infrastructure and cloud resources together.'],['Direct Connect','A dedicated network connection to AWS.'],['VPN · Virtual Private Network','An encrypted connection across another network, often the internet.'],['Cutover','The point when live users or traffic switch to the new system.'],
  ['CDC · Change data capture', 'A method for tracking changes after the initial data copy begins.'], ['VIF · Virtual interface', 'A logical connection on a Direct Connect link that determines which networks can be reached.']],
 ['Compare the whole bill','One shared network gateway looks cheaper than two. Check whether traffic crossing zones costs more than the gateway you removed.',5,
  ['Fixed cost','An amount paid over a period regardless of how much work is done.'],['Usage cost','An amount that changes with resources used, such as bytes transferred.'],['NAT gateway','A service that translates network addresses for outgoing connections and their replies.'],['Break-even point','The usage level at which two designs cost the same.'],
  ['RI · Reserved Instance', 'A billing discount for matching usage under a commitment. Capacity guarantees depend on the offering and scope.'], ['CUR · Cost and Usage Report', 'A detailed record of usage and charges for cost analysis.']]
]

const basicsIcons={
 device:'M3 4H21V17H3ZM1 20H23M9 14H15',
 server:'M3 3H21V10H3ZM3 14H21V21H3ZM6 6.5H7M6 17.5H7M12 6.5H17M12 17.5H17',
 db:'M3 6a9 3.5 0 1 0 18 0a9 3.5 0 1 0 -18 0M3 6V18a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
 map:'M2 9H8V15H2ZM16 2H22V8H16ZM16 16H22V22H16ZM8 12H12V5H16M12 12V19H16',
 key:'M11 10a5 5 0 1 1 -10 0a5 5 0 1 1 10 0M11 10H22V15M18 10V13'
}
function startIndex(value){
 return Number.isInteger(+value)&&basics[+value]?+value:0
}
function startPage(i){
 const s=basics[i],last=i===basics.length-1
 return `${reviewReturn()}<div class="wide wraprow"><div class="cap accent">Start here · Step ${i+1} of ${basics.length}</div><a class="textlink small" href="#path">Learning path →</a></div>
 <div class="steps">${basics.map((t,j)=>`<a href="#start/${j}" ${i===j?'aria-current="step"':''}><span>${j+1}</span> ${t.short}</a>`).join('')}</div>
 <h1>${s.title}</h1><p class="lead">${s.lead}</p>
 <section class="sim"><div class="simhead">${icon('layers')} College registration portal</div>
 <div class="stage route-demo">${s.flow.map(([k,t,d])=>`<div>${icon(k)}<b>${t}</b><small>${d}</small></div>`).join(icon('arrow'))}</div></section>
 <div class="explain">${s.copy.map(p=>'<p>'+p+'</p>').join('')}
 ${starterExample(i)}
 <div class="section cap">Check your understanding</div><h3>${s.question}</h3>
 <div id="intro-choices">${s.options.map((o,j)=>`<button class="option" data-act="predict:${j}" aria-pressed="false"><span class="letter">${'AB'[j]}</span>${o}</button>`).join('')}</div>
 <div id="prediction" role="status"></div>
 <div class="line wide wraprow">${i?`<a class="btn" href="#start/${i-1}">${icon('left')} Back</a>`:'<small>No AWS account needed</small>'}
 <a class="btn primary" href="${last?'#lesson/0':'#start/'+(i+1)}">${last?'Start chapter 1':basics[i+1].short} ${icon('arrow')}</a></div>
 <p class="small"><a class="textlink" href="#lesson/${state.last}">Go to course</a> · Further reading · <a class="textlink" target="_blank" rel="noreferrer" href="${s.source[1]}">AWS on ${s.source[0]} ↗</a>${last?' · <a class="textlink" target="_blank" rel="noreferrer" href="https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html">Elastic Load Balancing ↗</a>':''}</p></div>`
}
function explainPrediction(s,j){
 return `<div class="tip"><strong>${j===s.correct?'Correct':'Take another look'}</strong><p>${s.why}</p></div>`
}
function campusExample(l){
 const [title,story,step,...terms]=campus[l.c]
 return `<details class="campus" ${l.n?'':'open'}><summary>In plain English · ${title}</summary><p>${story}</p>${!l.n?`<p>${intros[l.c]}</p>`:''}
 <a class="textlink small" href="#start/${step}">Review the basics · ${basics[step].short} →</a>
 <details><summary>Chapter vocabulary</summary><dl>${terms.map(([t,d])=>'<dt>'+t+'</dt><dd>'+d+'</dd>').join('')}</dl></details></details>`
}
function basicsSearch(words){
 const matches=str=>words.every(w=>str.toLowerCase().includes(w))
 return basics.map((s,i)=>matches([s.title,s.short,...s.copy,...starterPractice[i].slice(0,4)].join(' '))?`<a class="linkrow" href="#start/${i}"><span class="cap">Start here</span>${s.title}</a>`:'').join('')+
 campus.flatMap(([,,, ...terms],i)=>terms.filter(pair=>matches(pair.join(' '))).map(([t,d])=>`<p><a class="textlink" href="#lesson/${i*14}"><b>${t}</b></a><br>${d}</p>`)).join('')
}

// A second problem lets learners trace one concrete example before the quiz.
const starterPractice=[
 ['From the server room to the cloud','A physical computer runs an operating system such as Linux. The operating system manages files, memory and running programs. The portal is one such program. Even if the computer is on, the portal can stop answering when its program crashes.','The college rents a virtual computer and installs the same portal. Who fixes a bug that admits students to a full class?','The college still owns the enrollment logic. Renting computer capacity changes who maintains the physical hardware. It leaves that rule in the application.','https://aws.amazon.com/what-is/virtualization/'],
 ['Trace the return trip','Computers break network traffic into small pieces called packets. A router uses the destination address to choose where to send each packet next. The server sends reply packets addressed back toward the browser.','The request reached the portal. A router on the way back has no route to the student. What does the student see?','The student may wait until the browser gives up. A timeout tells you that no usable reply arrived in time. The server may already have processed the request.','https://aws.amazon.com/what-is/computer-networking/'],
 ['Read an API request','Think of an API as a list of operations a program offers. GET /courses asks for a course list. POST /enrollments sends a request to create a record. The browser supplies a course ID. The app checks the signed-in student and the seat limit.','The student closes the page while waiting for a reply. Is it safe to assume that the enrollment failed?','No. The program can finish saving the record after the connection closes. Look up the enrollment before trying again. Later you will design retries that recognize the original request.','https://aws.amazon.com/what-is/api/'],
 ['Read a database table','A table called Courses has columns for course ID, title and seats left. A key identifies a row. The title might repeat, so the college uses a unique ID. SQL is a language for asking a database to read or change rows.','Two courses share the title “Statistics”. How do you make sure you change the Tuesday class?','Use the unique ID of the Tuesday class. Check the seat count for that row while saving the change. A title alone could select both classes.','https://aws.amazon.com/what-is/sql/'],
 ['Follow two identities','Maya asks the portal for a grade. The portal verifies Maya’s login and checks which record she may see. The program then uses its own AWS identity to fetch the record.','The program can read all grades. Does that mean Maya can request any grade by changing the student number?','The application must check the requested record against Maya’s permissions every time. AWS can allow the program to read a file while the portal still has to decide what Maya can see.','https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html'],
 ['Find the shared dependency','A dependency is something a program needs to do its job. Two app servers can run in separate locations and still depend on one database in the first location.','The first location loses power. Can the second app confirm a new seat?','Only if it can reach a working database that accepts changes. Draw the path all the way to the saved enrollment before claiming the portal survives an outage.','https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html']
]
function starterExample(i){
 const [title,example,question,answer,url]=starterPractice[i]
 return `<h2>${title}</h2><p>${example}</p><b>${question}</b><details><summary>See the worked answer</summary><p>${answer}</p><a class="textlink" href="${url}" target="_blank" rel="noreferrer">AWS reference ↗</a></details>`
}
