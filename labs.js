// Chapter demonstrations. Each control changes the model and its explanation.
const labData=`
Zone failover|Customers|Load balancer|AZ A|AZ B|Simulate AZ outage|Restore zone|Both zones serve 50 requests/s each.|After health checks, zone B takes all 100 requests/s. It must have enough capacity to handle twice its usual load.
Policy evaluation|IAM role|Policy check|Read object|Access denied|Add explicit deny|Remove deny|An identity policy allows the read. No applicable deny blocks it.|A bucket policy denies this request. The existing allow can no longer authorize it.
Key permissions|Reader|S3 + KMS|Plaintext|Access denied|Revoke Decrypt|Grant Decrypt|The reader can fetch the object and use its key.|The object grant still exists, but KMS refuses to decrypt the data key.
Route selection|Private host|Route table|S3 endpoint|NAT gateway|Remove endpoint|Add endpoint|The S3 prefix list wins over the default route. NAT processes 0 GB.|100 GB of S3 traffic now follows the default route and incurs NAT processing charges.
Fleet capacity|120 req/s|Load balancer|4 instances|2 instances|Scale in|Scale out|Each worker serves 30 requests/s against capacity of 40. The fleet has 40 requests/s spare.|Two workers can handle only 80 requests/s. The backlog grows by 40 requests every second.
Version history|GET report|Current key|Version 2|Delete marker|Delete object|Remove marker|The current version is readable. Version 1 remains available by ID.|An ordinary GET now returns 404. Both old versions remain stored and billable.
Shared files|Two clients|Write file|Regional EFS|Local disks|Split storage|Share storage|After close and reopen, both NFS clients can see the saved file.|Each host sees its own disk. A retry on another host cannot find the first host’s file.
Replica lag|Read order|SQL client|Writer|Read replica|Read from replica|Read from writer|The order just committed on the writer. The customer immediately sees it.|At 1 second after commit with 3 seconds of lag, the replica still shows the old state.
Cache lookup|Product page|Cache check|Database|Cache hit|Repeat request|Expire entry|A miss queries the database and fills the cache. Model latency is 2 + 20 ms.|An identical read returns from memory in 2 ms. A change in the database may be invisible until invalidation.
Edge delivery|Viewer|CloudFront|Edge cache|Origin fetch|Change cache key|Reuse key|A matching fresh cache entry avoids an origin request.|A new key causes a miss. The edge fetches from the origin and stores the response if cacheable.
Queue pressure|60 jobs/s|SQS queue|8 workers|4 workers|Stop 4 workers|Restart workers|At 10 jobs/s per worker, capacity is 80 jobs/s. A backlog drains at 20 jobs/s.|Only 40 jobs/s finish. One minute at this rate adds 1,200 messages.
Partition pruning|SQL query|Athena|One date|Entire month|Remove date filter|Filter one day|One matching partition scans 2 GB in this example.|Thirty daily partitions of 2 GB each require a 60 GB scan. Compare bytes scanned before optimizing compute.
Recovery budget|Outage|60 min RTO|Warm standby|Cold restore|Restore backup|Use standby|Detection 5 min + promotion 10 min + validation 10 min = 25 min. Recovery meets the objective.|Detection 5 min + rebuild 35 min + restore 40 min + validation 10 min = 90 min. Recovery misses the objective.
Private connectivity|Branch|Network edge|Direct Connect|VPN backup|Lose circuit|Restore circuit|The preferred route follows the private circuit. Both VPN tunnels are already configured.|After routing converges the VPN carries traffic. Test whether its bandwidth meets critical demand.
NAT cost model|Private app|Route table|Local NAT|Shared NAT|Centralize NAT|Use local NAT|An extra gateway costs 32 units/month in this model. Local routing avoids cross-zone fees.|At 2,000 GB × 0.02 units per GB, the shared design adds 40 units. It costs 8 more than a second gateway at this volume.
`.trim().split('\n').map(x=>x.split('|'))
function rack(x,y,palette,off=false){
 const [light,mid,deep]=off?['#bdc8cb','#8e9b9f','#647679']:palette
 return `<g transform="translate(${x} ${y})"><ellipse cy="27" rx="53" ry="14" fill="#103636" opacity=".08"/>
 <path d="M-58 14 0-11 58 14V21L0 47-58 21Z" fill="${deep}" opacity=".36"/>
 <path d="M-58 14 0-12 58 14 0 40Z" fill="${light}" stroke="${mid}"/>
 ${[0,-16,-32].map(d=>`<g transform="translate(0 ${d})" stroke="${deep}" stroke-width="1.2" stroke-linejoin="round">
 <path d="M-36 0 0 16 36 0V13L0 29-36 13Z" fill="${mid}"/>
 <path d="M0 16 36 0V13L0 29Z" fill="${deep}"/>
 <path d="M-36 0 0-16 36 0 0 16Z" fill="${light}"/>
 <path d="M-28 9l13 5.8" stroke="${deep}" stroke-width="2.6"/>
 <circle cx="25" cy="11" r="2" stroke="none" fill="${off?'#ff9374':'#cdffb3'}"/></g>`).join('')}</g>`
}
function lab(c,alt=false){
 const [heading,origin,hub,a,b,go,back,normal,change]=labData[c]
 const tee=['#abf5db','#4cc9ab','#147568'],blue=['#d4dcff','#93a5f2','#5263b2']
 const path=(d,on)=>`<path d="${d}" fill="none" stroke="var(--line)" stroke-width="3"/>${on?`<path class="routes" d="${d}" stroke="var(--accent)"/>`:''}`
 const zone=(x,label,i,on)=>`<g transform="translate(${x},0)">
 <rect x="-91" y="62" width="182" height="208" rx="13" fill="${i?'#8497f5':'#36c69e'}" fill-opacity="${on?.09:.02}" stroke="${on?(i?'#919dda':'#4eb79e'):'var(--line)'}" stroke-dasharray="6 4"/>
 <text y="90">${c?label:'Availability Zone '+(i?'B':'A')}</text>
 <text class="tag" y="111">${c?(on?'selected':'inactive'):'us-east-1'+(i?'b':'a')}</text>
 ${rack(0,179,i?blue:tee,!on)}
 <text y="250" style="fill:${on?'var(--accent)':c?'var(--faint)':'var(--hot)'};font-size:14px">${c?(on?'Active':'Idle'):on?(alt?'100':'50')+' req/s':'Offline'}</text></g>`
 return `<div class="simhead">${icon('layers')}${heading}<span class="pill live push ${alt?'notice':''}">${alt?(c?'Changed':'AZ A offline'):(c?'Baseline':'All healthy')}</span></div>
 <div class="stage"><svg class="compact" role="img" aria-label="${heading}. ${alt?change:normal}" viewBox="0 0 380 264" text-anchor="middle">
 <rect x="12" y="9" width="356" height="245" rx="14" fill="var(--bg)" fill-opacity=".4" stroke="var(--line)" />
 <text x="190" y="35" style="font-size:14px">${c?chapters[c].title:'AWS Region · us-east-1'}</text>
 <text x="86" y="75" style="font-size:14px">${origin}</text>
 ${path('M144 70H192',true)}
 <rect x="192" y="51" width="152" height="38" rx="9" fill="var(--soft)" stroke="var(--accent)"/>
 <text x="268" y="75" style="font-size:14px">${hub}</text>
 ${path('M268 89V105H101V138',!alt)}
 ${path('M268 89V105H279V138',alt||!c)}
 ${[101,279].map((x,i)=>{
 const on=i?(alt||!c):!alt
 return rack(x,164,i?blue:tee,!on)+'<text x="'+x+'" y="217" style="font-size:14px">'+(c?(i?b:a):(i?'Zone B':'Zone A'))+'</text><text x="'+x+'" y="239" style="font-size:13px;fill:'+(on?'var(--accent)':'var(--faint)')+'">'+(c?(on?'Selected':'Idle'):on?(alt?'100':'50')+' req/s':'Offline')+'</text>'
 }).join('')}</svg><svg class="desktop" role="img" aria-label="${heading}. ${alt?change:normal}" viewBox="0 0 850 302" text-anchor="middle">
 <rect x="197" y="10" width="638" height="281" rx="18" stroke="var(--faint)" stroke-opacity=".62" stroke-dasharray="6 5" fill="var(--bg)" fill-opacity=".38"/>
 <g transform="translate(218,24)" stroke="var(--sub)" stroke-width="1.6" fill="none"><circle cx="10" cy="10" r="9"/><ellipse cx="10" cy="10" rx="4" ry="9"/><path d="M1 10h18"/></g>
 <text x="249" y="39" text-anchor="start" style="font-size:14px">${c?'Chapter '+(c+1)+'  /  '+chapters[c].title:'AWS Region  ·  us-east-1'}</text>
 ${path('M121 153H272',true)}
 ${path('M344 153H417Q433 153 433 169V179H479',!alt)}
 ${path('M344 153H386Q398 153 398 165V271Q398 280 410 280H630Q642 280 642 268V191Q642 179 654 179H688',alt||!c)}
 <g transform="translate(81,151)" stroke="var(--sub)" stroke-width="2.1" fill="var(--bg)">
 ${[-19,19,0].map(dx=>`<g transform="translate(${dx},${dx?1:8})"><circle cy="-15" r="9"/><path d="M-15 12v-5a15 12 0 0 1 30 0v5Z"/></g>`).join('')}</g>
 <text x="81" y="216">${origin}</text>
 <g transform="translate(308 153)"><path d="M0-42 37-21V21L0 42-37 21V-21Z" fill="#f9e5bf" stroke="#c48732" stroke-width="1.7"/>
 <g stroke="#985817" stroke-width="2.4" fill="none"><path d="M-15 0H0V-13H15M0 0V13H15"/><g fill="#fff4d8"><circle cx="-15" r="5"/><circle cx="15" cy="-13" r="5"/><circle cx="15" cy="13" r="5"/></g></g></g>
 <text x="308" y="222">${hub}</text>
 ${zone(529,a,0,!alt)}${zone(738,b,1,alt||!c)}</svg></div>
 <div class="controls"><button class="btn ${alt?'primary':''}" data-act="toggle">${icon(alt?'reset':'bolt')}${alt?back:go}</button><span style="flex:1;min-width:190px" aria-live="polite">${alt?change:normal}</span><button class="square" data-act="pause" aria-label="Pause or resume animation">${icon('pause')}</button></div>`
}
