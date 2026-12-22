// The lab models one read per request. All rates, costs and time steps are illustrative.
const portalDesigns=[
 ['One server','Start with a single point of failure','A student opens her timetable. One EC2 virtual server reads her records from an Amazon RDS database. Both sit in zone A, a single isolated location within an AWS Region.',5,'Stop the server. Which part of the system is still working?'],
 ['Two zones','Give the app a second route','An Application Load Balancer (ALB) sends each request to a healthy app server. One runs in each zone. Both read the same database in zone A.',129,'At 60 requests/s, stop one server. Can the other one serve everyone?'],
 ['Auto Scaling','Add servers when the class arrives','A scaling group can replace failed servers and change the fleet size. It targets 30 requests per second per server in this exercise. Each server can handle up to 40.',62,'Try 100 requests/s, advance time, then try 160. Which limit stays fixed?'],
 ['Multi-AZ','Protect the database too','A Multi-AZ RDS DB instance keeps a synchronous standby in zone B. It can take over during a failure. The standby waits for failover and adds no normal read capacity.',100,'Lose zone A. Predict what happens to the database connection, then advance time.']
]
const portalEvents=[
 ['ok','No fault'],['server','Stop one server'],['zone','Lose zone A'],['network','Block DB traffic'],['role','Remove DB permission']
]
const portalStart=()=>({design:0,rate:20,fleet:1,event:'ok',settled:false,step:-1})
let portal=portalStart()
function portalTarget(design,rate){
 return design<2?design+1:Math.min(6,Math.max(2,Math.ceil(rate/30)))
}
function portalCost(design,servers){
 return {app:2*servers,balancer:design?1:0,db:design===3?8:4,total:2*servers+(design?1:0)+(design===3?8:4)}
}
function portalModel(p){
 const {design,rate,event,settled,fleet}=p
 const multi=design===3,auto=design>=2,zone=event==='zone',stopped=event==='server'&&!(settled&&auto)
 const target=portalTarget(design,rate)
 const a=zone?0:Math.ceil(fleet/2)-(stopped?1:0)
 const b=zone&&settled&&auto?fleet:Math.floor(fleet/2)
 const promoted=zone&&multi&&settled
 const dbUp=!zone||promoted,appMax=(a+b)*40
 const blocked=!appMax?'app':!dbUp?'db':event==='network'?'network':event==='role'?'role':''
 const served=blocked?0:Math.min(rate,appMax,120)
 const limit=blocked||(served===rate?'ok':appMax<120?'appMax':appMax===120?'both':'dbMax')
 const resizing=auto&&target!==fleet
 const canAdvance=resizing||(!settled&&((auto&&(zone||stopped))||(multi&&zone)))
 return {design,rate,event,settled,fleet,multi,auto,zone,stopped,target,a,b,promoted,dbUp,appMax,blocked,served,limit,resizing,canAdvance,cost:portalCost(design,fleet)}
}
function portalChange(p,action,value){
 const m=portalModel(p)
 if(action==='repair'){
  if(value===p.event)return {...p,event:'ok',step:-1,settled:false,repair:'fixed'}
  return {...p,repair:'miss'}
 }
 const clean={...p,step:-1,repair:''}
 if(action==='design')return {...clean,design:value,fleet:value?2:1,settled:false}
 if(action==='rate')return {...clean,rate:value}
 if(action==='event')return {...clean,event:value,settled:false}
 if(action==='advance'&&m.canAdvance)return {...clean,fleet:m.target,settled:true}
 if(action==='step')return {...p,step:value}
 if(action==='reset')return portalStart()
 return p
}
function portalFinding(m){
 const {limit,rate,served,appMax,auto,stopped,zone,settled,multi,design}=m
 const pending=m.canAdvance?' Advance time to see the next state.':''
 if(limit==='app')return ['No reachable server',zone?'The web server and database share zone A. Try the two-zone design with this same outage.':'The database is ready, but the only web server is down. Switch to Two zones and watch where the next request goes.']
 if(limit==='db')return multi?['Waiting for database failover','The web tier can accept requests in B. RDS must promote its standby and the app must reconnect before it can read a timetable.'+pending]:['The database is still in A','The surviving app in B has no working database. More web servers cannot restore the records. Keep this outage and select Multi-AZ.']
 if(limit==='network')return ['Connection times out','The app sends a connection request to PostgreSQL on TCP port 5432. There is no response. Database login has not started.']
 if(limit==='role')return ['Database login denied','The database responds, but the app cannot sign in. Its role lacks rds-db:connect for the intended database user.']
 if(limit==='appMax')return ['Web servers at capacity',`${m.a+m.b} × 40 = ${appMax} requests/s. ${rate-served} requests/s exceed that limit. ${auto?'The group needs time to bring more servers online.':design?'Try Auto Scaling at this traffic level.':'Try Two zones at this traffic level.'}${pending}`]
 if(limit==='dbMax'||limit==='both')return [limit==='both'?'Both tiers at capacity':'Database at capacity',`The app can handle ${appMax} requests/s, but the database can read only 120/s. ${rate-served} requests/s remain unserved. Investigate the queries or add a suitable read replica if older results are acceptable. A standby is reserved for failover.`]
 if(m.promoted)return ['Service restored in B','The standby is now the writer. The app reconnected using the database endpoint. All traffic fits, but the system has lost its spare zone until A returns.']
 if(stopped)return ['Traffic rerouted','After health checks, the load balancer sends new requests to the remaining healthy servers. They have enough capacity for this load.'+pending]
 if(m.resizing)return [m.target>m.fleet?'Adding headroom':'Spare capacity','Traffic fits right now. The policy aims for 30 requests/s per server and plans to run '+m.target+' servers.'+pending]
 if(auto&&settled&&m.event==='server')return ['Server replaced','Auto Scaling restored the desired fleet. The replacement passed its health checks and can serve new requests.']
 return ['All requests served',design?'The web tier and database both have enough capacity. Try changing the traffic or removing a dependency.':'One server can handle this load. Stop it to see why capacity alone cannot guarantee availability.']
}
function portalTrace(m){
 const rows=[
  ['dns','Look up the portal','A DNS lookup through Route 53 gives the browser an address for '+(m.design?'the load balancer.':'the web server.')+' The browser then connects to that address. Traffic does not pass through DNS.'],
  ['entry',m.design?'Route the HTTPS request':'Open an HTTPS connection',m.design?'The browser requests the timetable over HTTPS. The load balancer selects a healthy target. The model starts after health checks have detected failed servers.':'The browser contacts the server directly on port 443. There is no second destination if this server goes down.']
 ]
 if(m.blocked==='app')return rows.concat([['app','No server responds','The browser cannot reach a running application. No query reaches the database.']])
 rows.push(['app','Verify the student',`A server in zone ${m.a?'A':'B'} checks the signed-in student’s identity and limits the lookup to her own timetable. Another student’s request can use any healthy server because session data is kept outside the server.`])
 if(m.blocked==='db')return rows.concat([['db','The writer is unavailable',m.multi?'The old connection has failed. Wait for promotion, resolve the database endpoint again and reconnect.':'The database in zone A is offline. The surviving application cannot get the timetable.']])
 if(m.blocked==='network')return rows.concat([['wire','The connection stalls','The app tries to reach PostgreSQL on TCP port 5432. The database security group drops this connection before any credentials are checked.']])
 rows.push(['wire','Reach the database','The app opens a connection to the RDS endpoint on TCP port 5432. The database security group permits this app security group. TLS protects data in transit.'])
 if(m.blocked==='role')return rows.concat([['auth','Login fails','The role used by the web server lacks permission to connect as the designated database user. This new IAM-authenticated connection fails before any SQL is run.']])
 rows.push(['auth','Sign in to PostgreSQL','For this new connection, the app uses a temporary IAM database authentication token. The database user also needs permission inside PostgreSQL to read the timetable table.'],
 ['db','Read the timetable',`The active database in zone ${m.promoted?'B':'A'} reads the student’s rows. ${m.multi&&!m.promoted?'The standby protects writes and does not answer this query.':'This example assumes one query per request.'}`],
 ['reply','Return the result',`The timetable goes back through the app${m.design?' and load balancer':''} to the browser. ${m.served<m.rate?'This trace follows a successful request. Another '+(m.rate-m.served)+' requests/s exceed capacity.':'All requests fit at the current rate.'}`])
 return rows
}

const portalIcons={
 browser:'M2 4h20v16H2z M2 9h20 M6 6.5h1 M10 6.5h1 M9 13h7 M9 16h4',
 server:'M3 3h18v7H3z M3 14h18v7H3z M6 6.5h2 M6 17.5h2 M12 6.5h6 M12 17.5h6',
 db:'M3 6a9 3.5 0 1 1 18 0a9 3.5 0 1 1-18 0v12a9 3.5 0 0 0 18 0V6 M3 12a9 3.5 0 0 0 18 0',
 balance:'M2 12h7 M9 5v14 M9 5h7 M9 19h7 M16 2h6v6h-6z M16 16h6v6h-6z',
 dns:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M2 12h20 M12 2q-10 10 0 20q10-10 0-20'
}
function portalDiagram(m,step,small){
 const focus=portalTrace(m)[step]?.[0],id=small?'phone':'wide'
 const dim=small?'0 0 348 352':'0 0 840 242'
 const w=small?142:154,h=small?58:62,r=w/2
 const [client,dns,entry,appA,appB,dbA,dbB]=small
 ?[[88,39],[260,39],[174,118],[88,214],[260,214],[88,308],[260,308]]
 :[[90,142],[90,47],[284,142],[475,73],[475,189],[740,73],[740,189]]
 const colors={app:'#487abe',db:'#9860b7',edge:'#0d8572'}
 const node=([x,y],kind,title,sub,status,active=false)=>{
  const stroke=status==='off'?'var(--hot)':active?'var(--accent)':'var(--line)'
  const hue=kind==='db'?colors.db:kind==='server'?colors.app:colors.edge
  return `<g transform="translate(${x} ${y})">
    <rect x="-${r}" y="-${h/2}" width="${w}" height="${h}" rx="10" fill="${status==='off'?'var(--warn)':active?'var(--soft)':'var(--bg)'}" stroke="${stroke}" stroke-width="${active?2.6:1.3}"/>
    <g transform="translate(${10-r} -15)"><rect width="30" height="30" rx="8" fill="${status==='off'?'var(--hot)':hue}"/>
    <path d="${portalIcons[kind]}" transform="translate(4 4) scale(.91)" stroke="white" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g>
    <text x="${48-r}" y="-3" font-weight="650">${title}</text>
    <text x="${48-r}" y="15" class="pd-sub" fill="${status==='off'?'var(--hot)':'var(--sub)'}">${sub}</text></g>`
 }
 const edge=(d,index,failed=false,muted=false,other=false)=>{
  const highlight=!other&&(focus===index||focus==='reply'&&!muted&&index!=='dns'&&!failed)
  const tone=failed?'var(--hot)':muted?'var(--sub)':'var(--accent)'
  return `<path d="${d}" stroke="${tone}" stroke-width="${highlight?3:1.9}" fill="none" class="${muted||failed||focus&&!highlight?'pd-dash':'pd-route'}${focus==='reply'?' pd-reverse':''}" opacity="${focus&&!highlight&&!failed ? .32 : 1}" marker-${focus==='reply'&&highlight?'start':'end'}="url(#p-${id}-${failed?'red':muted?'gray':'green'})"/>`
 }
 const area=(i)=>{
  const [x,y,width,height]=small?[7+172*i,155,162,192]:[374,8+116*i,457,110]
  const offline=!i&&m.zone
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${offline?'var(--warn)':'var(--bg)'}" fill-opacity=".7" stroke="${offline?'var(--hot)':'var(--line)'}" stroke-dasharray="5 3" rx="13"/><text class="pd-label" x="${x+14}" y="${y+19}">ZONE ${i?'B':'A'}${offline?' · OFFLINE':''}</text>`
 }
 const pathA=small?(m.design?'M103 118H88V182':'M88 68V182'):(m.design?'M340 111L395 74':'M167 142H272L395 74')
 const pathB=small?'M245 118H260V182':'M340 173L395 189'
 const failwire=m.blocked==='network'||!m.dbUp
 const app=(pos,n,idx)=>node(pos,'server','EC2 · '+n,n?n*40+' req/s':idx?'Unavailable':'Offline',!n?'off':'',focus==='app'&&(idx?!m.a:true)||focus==='reply'&&n&&(!idx||!m.a))
 const writerFocus=['db','auth','reply'].includes(focus)
 const writer=(pos,up,standby=false)=>node(pos,'db',standby?'Standby':'RDS writer',!up?'Offline':standby?(m.zone?'Promoting':'In sync'):m.blocked==='role'?'Login denied':'120 reads/s',!up||(!standby&&m.blocked==='role')?'off':'',writerFocus&&(!standby||!m.dbUp))
 return `<svg class="pd-map pd-${id}" viewBox="${dim}" role="img" aria-label="${safe(portalDesigns[m.design][0])}. Zone A has ${m.a} ready servers, zone B has ${m.b}. ${m.dbUp?'Database active in '+(m.promoted?'B':'A'):'Database offline'}. ${safe(portalFinding(m)[0])}.">
 <defs>${['red','gray','green'].map((color,i)=>`<marker id="p-${id}-${color}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path fill="var(--${['hot','sub','accent'][i]})" d="M0 0 8 4 0 8z"/></marker>`).join('')}</defs>
 ${area(0)}${m.design?area(1):''}
 ${edge(small?'M159 39H186':'M90 111V81','dns',false,true)}
 ${m.design?edge(small?'M88 68V79H174V86':'M167 142H204','entry'):''}
 ${!m.promoted&&m.multi&&!m.zone?edge(small?'M159 308H186':'M740 104V155','replica',false,true):''}
 ${m.a||!m.design?edge(pathA,m.design?'app':'entry',!m.a):''}
 ${m.b?edge(pathB,'app',false,false,m.a>0):''}
 ${m.a?edge(small?'M88 243V276':'M552 73H660','wire',failwire):''}
 ${m.b?edge(small?(m.promoted?'M260 243V276':'M260 243V260H88V276'):(m.promoted?'M552 189H660':'M552 189H610V73H660'),'wire',failwire,false,m.a>0):''}
 ${node(client,'browser','Students',m.rate+' req/s','',focus==='reply'||focus==='dns')}
 ${node(dns,'dns','Route 53','DNS lookup','',focus==='dns')}
 ${m.design?node(entry,'balance','ALB','HTTPS · 443','',focus==='entry'):''}
 ${app(appA,m.a,0)}${m.design?app(appB,m.b,1):''}
 ${writer(dbA,!m.zone)}${m.multi?writer(dbB,true,!m.promoted):''}
 ${m.design&&!m.multi?`<text x="${dbB[0]}" y="${dbB[1]+5}" text-anchor="middle" fill="var(--sub)" class="pd-sub">No database in B</text>`:''}
 ${!m.design?`<text x="${small?260:600}" y="${small?208:185}" text-anchor="middle" fill="var(--sub)">One zone</text><text x="${small?260:600}" y="${small?228:207}" text-anchor="middle" fill="var(--sub)" class="pd-sub">No backup path</text>`:''}
 </svg>`
}

const portalSources=[
 ['Route 53 and load balancers','Route53/latest/DeveloperGuide/routing-to-elb-load-balancer.html'],
 ['Load balancer health checks','elasticloadbalancing/latest/application/target-group-health-checks.html'],
 ['Target tracking','autoscaling/ec2/userguide/as-scaling-target-tracking.html'],
 ['Replacing unhealthy instances','autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html'],
 ['RDS failover','AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html'],
 ['Single standby deployments','AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html'],
 ['Database network rules','AmazonRDS/latest/UserGuide/Overview.RDSSecurityGroups.html'],
 ['IAM database access','AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.IAMPolicy.html']
]
function portalBudget(m){
 const rows=portalDesigns.map((d,i)=>{
  const servers=portalTarget(i,m.rate)
  const max=Math.min(m.rate,servers*40,120)
  const cost=portalCost(i,servers)
  const lost=portalModel({design:i,rate:m.rate,event:'zone',settled:true,fleet:servers}).served
  return `<tr ${i===m.design?'class="pd-current"':''}><th scope="row">${d[0]}<small>${servers} server${servers===1?'':'s'}</small></th>
   <td>${max}/s</td><td>${lost}/s</td><td><b>${cost.total}</b><small>${cost.app} + ${cost.balancer} + ${cost.db}</small></td></tr>`
 })
 return `<h2>What does the extra capacity buy?</h2>
 <p>At <b>${m.rate} requests/s</b>, compare a healthy hour after scaling with a separate test where zone A has failed and recovery has finished. The outage column assumes enough capacity in B.</p>
 <table class="pd-budget"><thead><tr><th scope="col">Design</th><th scope="col">Healthy</th><th scope="col">A offline</th><th scope="col">Units/h</th></tr></thead><tbody>${rows.join('')}</tbody></table>
 <p class="small">Illustrative units per hour, in order of addition. Each EC2 server costs 2, the load balancer costs 1 and the database costs 4 per copy. Excludes storage, requests, transfer and other charges. These are invented rates for comparing designs.</p>
 <p>${m.rate>120?'No design meets this load. Fix the database bottleneck before paying for more web servers.':'The standby adds 4 units per hour to the scaling design. It protects continuity during a zone outage without increasing normal read capacity.'}</p>`
}
function portalRepair(m){
 if(portal.repair==='fixed')return '<div class="pd-fix" role="status">Access restored. Trace a fresh request to verify the connection and login.</div>'
 if(!['role','network'].includes(m.event))return ''
 const wrong=m.event==='network'?'Changing a login permission cannot unblock the network path. The connection still times out.':'The network already allows the connection. Restoring that rule leaves the login denied.'
 return `<div class="pd-fix"><b>Which repair works?</b><div class="row wraprow">${btn('Restore the network rule','portal:repair:network')}${btn('Restore the IAM grant','portal:repair:role')}</div>
 <div aria-live="polite">${portal.repair==='miss'?wrong:''}</div></div>`
}
function portalPage(){
 const m=portalModel(portal),d=portalDesigns[m.design],trace=portalTrace(m),step=portal.step,row=trace[step]
 const [title,reason]=portalFinding(m)
 const status=m.served===m.rate?'ok':m.served?'partial':'down'
 const choose=(action,value,label,on)=>`<button class="btn${on?' sel':''}" data-act="portal:${action}:${value}" aria-pressed="${on}">${label}</button>`
 return `<article class="portal">
 <div class="wide wraprow"><a href="#path" class="textlink row small">${icon('left')} Learning path</a>${btn('Reset lab','portal:reset')}</div>
 <h1>Build a resilient college portal</h1>
 <p class="pd-intro">Follow a timetable request. Change the traffic, break one part of the design and see who can still get a response. This simulation runs locally.</p>
 <div class="pd-designs" role="group" aria-label="Architecture">${portalDesigns.map(([label],i)=>choose('design',i,`<span class="mono">${i+1}</span>${label}`,m.design===i)).join('')}</div>
 <div class="pd-text"><b>${d[1]}</b> · ${d[2]} <a class="textlink small" href="#lesson/${d[3]}">Related lesson →</a></div>
 <div class="pd-sim">
 <div class="pd-controls">
 <div role="group" aria-label="Traffic"><span class="small">Requests per second</span><div class="pd-buttons">${[20,60,100,160].map(rate=>choose('rate',rate,rate,m.rate===rate)).join('')}</div></div>
 <label><span class="small">Incident</span><select id="portal-event">${portalEvents.map(([key,label])=>`<option value="${key}" ${m.event===key?'selected':''}>${label}</option>`).join('')}</select></label>
 <button class="btn primary" data-act="portal:advance" ${m.canAdvance?'':'disabled'}>Advance time ${icon('arrow')}</button>
 </div>
 <div class="pd-canvas">${portalDiagram(m,step,false)}${portalDiagram(m,step,true)}</div>
 <div class="pd-stats">
 <div><small>Served / sec</small><strong>${m.served} / ${m.rate}</strong></div>
 <div><small>Unserved / sec</small><strong class="${status==='ok'?'':'pd-hot'}">${m.rate-m.served}</strong></div>
 <div><small>Ready servers</small><strong>${m.a+m.b}${m.auto&&m.a+m.b!==m.target?' → '+m.target:''}</strong></div>
 <div><small>Plan cost / hr</small><strong>${m.cost.total} units</strong></div>
 </div>
 <div role="status" class="pd-reading ${status==='ok'?'':'pd-problem'}"><b>${title}</b> · ${reason}</div>
 ${portalRepair(m)}
 <div class="pd-inspect">
 <div class="wide wraprow"><b>${row?'Step '+(step+1)+' of '+trace.length+' · '+row[1]:'Trace one request'}</b>
 <div class="row">${row?btn('Back','portal:step:'+(step-1)):''}${btn(!row?'Start trace':step===trace.length-1?'End trace':'Next step','portal:step:'+(step===trace.length-1?-1:step+1),'arrow')}</div></div>
 <div aria-live="polite">${row?`<p>${row[2]}</p>`:''}</div>
 </div></div>
 <div class="pd-note"><b>Try this</b> · ${d[4]}</div>
 <p class="small">Switch designs to replay the same traffic and incident at the new design’s starting size. Choose “No fault” to restore normal operation. Advance time when a replacement, a scaling change or a database promotion is pending.</p>
 <details><summary>How the simulation works</summary>
 <h3>Requests and capacity</h3>
 <p>An Availability Zone is an isolated location inside one AWS Region. Each ready app server can handle 40 timetable requests per second. Each request needs one database read. The active database can serve 120 reads per second. The smallest of demand, app capacity and database capacity determines successful requests. Unserved requests exceed capacity or hit a failed dependency. This model has no waiting queue.</p>
 <h3>Scaling and recovery</h3>
 <p>The first two designs have a fixed number of servers. Designs 3 and 4 start with two and can grow to six. At ${m.rate} requests/s, divide by 30 and round up, then apply those bounds. The target is ${portalTarget(2,m.rate)} servers. The model assumes demand stays steady. Actual scaling uses measured metrics over time.</p>
 <p>Stopping one server removes it from A. Losing the zone removes all of A. We show the state after load balancer health checks. Advance time combines detection, startup, health checks and any database promotion into one step. Failed requests are never counted as recovered. Real timing varies and existing connections may break. Restoration starts a fresh incident test with the writer back in A.</p>
 <h3>Access and cost</h3>
 <p>In the balanced designs the browser reaches a public HTTPS listener. Private app servers accept web traffic from the load balancer. The PostgreSQL database accepts connections from the app security group. Only the app role has the required IAM database login permission in this example. The trace checks a new connection and assumes IAM authentication is configured.</p>
 <p>Plan cost counts the configured fleet, even during an outage. Use the comparison below for the cost after scaling. All numbers are teaching assumptions.</p>
 ${portalSources.map(([label,url])=>sourceLink(referenceURL(url),label)).join(' · ')}</details>
 <section class="section">${portalBudget(m)}</section>
 <section class="section"><h2>Prove your design</h2>
 <p>Can you serve 100 requests per second after losing zone A, spend at most 17 units per hour and explain why two web servers alone fall short?</p>
 <div class="pd-note"><b>${m.zone&&m.rate===100&&m.served===100&&m.cost.total<=17?'Target met':'Try the outage'}</b> · Your current design serves ${m.served} of ${m.rate} requests/s for ${m.cost.total} units/h. ${m.zone?'Zone A is offline.':'Zone A is available.'}</div>
 <details><summary>Check your reasoning</summary><p>Use Multi-AZ at 100 requests/s. Lose zone A and advance time. Four servers in B can serve 160 requests/s, the promoted database can serve 120/s, and demand is 100/s. The hourly cost is 4 × 2 + 1 + 8 = 17 units. Two servers reach only 80/s even before a failure. A standby also takes time to promote, so this design still allows a temporary interruption.</p></details>
 </section>
 <section class="line"><div class="cap">From Chapter 10 to Chapter 11</div>
 <h2>What if the student is booking a seat?</h2>
 <p>Loading a timetable reads an existing record. Booking a seat changes one. If the connection drops before the reply arrives, how would you find out whether the booking succeeded?</p>
 <div class="row wraprow">${nextChapter(9)}<a class="btn" href="#cases/9">Chapter 10 cases</a></div>
 <p class="small">After Chapter 11, <a class="textlink" href="#services/enrollment">follow one serverless enrollment</a> to check your answer. You can also <a class="textlink" href="#services/incident">investigate a portal incident</a>.</p></section>
 </article>`
}
function updatePortal(action,value,control){
 const container=$('.portal')
 const top=container.querySelector('.pd-controls').getBoundingClientRect().top
 portal=portalChange(portal,action,value)
 const open=[...container.querySelectorAll('details')].map(d=>d.open)
 container.outerHTML=portalPage()
 document.querySelectorAll('.portal details').forEach((d,i)=>d.open=open[i])
 const target=action==='event'?$('#portal-event'):action==='step'?$('[data-act^="portal:step:"]:last-child'):action==='advance'||action==='repair'&&portal.repair==='fixed'?$('#portal-event'):$(`[data-act="${control.dataset.act}"]`)
 if(target){
  target.focus({preventScroll:true})
  if(action==='step'){
   const trace=$('.pd-inspect').getBoundingClientRect()
   const top=$('.pd-canvas').getBoundingClientRect().top
   const header=$('header').getBoundingClientRect().bottom
   if(trace.bottom>innerHeight-8)window.scrollBy(0,trace.bottom-innerHeight+8)
   else if(top<header+6)window.scrollBy(0,Math.max(trace.bottom-innerHeight+8,top-header-6))
  }
  else if(action!=='design'&&action!=='reset')window.scrollBy(0,$('.pd-controls').getBoundingClientRect().top-top)
 }
}
