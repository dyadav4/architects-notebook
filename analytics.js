// The college reporting project uses synthetic data and illustrative workload sizes.
const analyticsExamples={
 msk:{
  name:'Amazon MSK',label:'Read events',chapter:11,lesson:156,
  title:'Why is the fourth reader idle?',
  need:'The college already uses Apache Kafka to publish enrollments. Its reporting team adds another worker to clear a backlog. The worker starts successfully but receives no records.',
  intro:'Amazon Managed Streaming for Apache Kafka (MSK) runs Kafka infrastructure. A producer writes an event to a named topic. The topic is divided into partitions, each with its own ordered sequence of records. A consumer is a program that reads those records.',
  steps:[
   ['Choose a key','The portal uses the course ID as the event key. With a stable partition count and consistent key routing, events for a course go to the same partition. Kafka orders records within a partition. A popular course can make one partition especially busy.'],
   ['Share the reading','Reporting workers join one consumer group. Under standard Kafka consumer group assignment, a partition belongs to one worker in that group at a time. A worker can handle multiple partitions. Another group can read the same topic independently.'],
   ['Measure progress','An offset identifies a position in a partition. A group commits offsets to remember progress. Lag measures how far behind the reader is. Inspect lag by partition before adding workers. Reprocessing after a failure can duplicate work, so keep a stable enrollment ID.']
  ],
  experiment:'Assign three topic partitions',
  setup:'One topic has three partitions. Each case starts after a normal group rebalance. Assume balanced partition assignment, equal worker capability and no other subscribers. A second group needs its own copy of every event.',
  modes:[
   ['One worker','One reporting worker has all three partitions. It must keep up with the combined traffic.'],
   ['Three workers','Each reporting worker gets a partition. If one partition receives most events, the corresponding worker can still fall behind.'],
   ['Four workers','Only three reporting workers can hold a partition. The fourth is idle until an assignment becomes available.'],
   ['Separate audit group','Keep three reporting workers and put the fourth in its own audit group. It can read all three partitions independently. It does not share the reporting backlog.']
  ],
  metrics:i=>{
   const workers=[1,3,4,3][i]
   return [['Reporting workers',workers],['Assigned workers',Math.min(3,workers)],['Idle workers',Math.max(0,workers-3)],['Audit partitions',i===3?3:0]]
  },
  compare:'Choose MSK when a team needs Kafka clients, topics and consumer groups. Kinesis Data Streams also supports independent readers and replay with different APIs. A team that only needs managed delivery to S3 can consider Amazon Data Firehose.',
  secure:'Authenticate producers and consumers. Restrict each application to the required topic operations and consumer groups. Keep personal data out of event keys and diagnostic logs.',
  cost:'Compare capacity, storage and data transfer for the chosen MSK deployment. Increasing retention can support longer replays but stores more data. Extra workers also have their own compute costs.',
  test:'An audit application must receive all enrollment events independently of reporting. How should it subscribe?',
  choices:[['Join the reporting group','That divides the partitions among reporting and audit workers. The audit worker would get only part of the stream.'],['Use a different group with its own offsets','The audit group can read every partition and track its own progress. Select a starting point that includes the required retained records.'],['Add another broker only','A broker hosts partitions. Adding one does not create an independent subscription.']],right:1,
  links:[['Amazon MSK','msk/latest/developerguide/what-is-msk.html'],['Kafka consumer groups','https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html'],['Consumer lag','msk/latest/developerguide/consumer-lag.html'],['IAM access','msk/latest/developerguide/iam-access-control.html'],['Pricing','https://aws.amazon.com/msk/pricing/']]
 },
 glue:{
  name:'AWS Glue',label:'Clean the records',chapter:11,lesson:160,
  title:'Why did a retry double the enrollment count?',
  need:'A nightly import writes 100 enrollments to S3 and then fails before recording success. The next run reads the same input. The dashboard now shows 200 rows.',
  intro:'AWS Glue helps discover, describe and transform data. Its Data Catalog stores metadata such as table names, column types and file locations. An extract, transform and load (ETL) job reads records, changes them and writes an output dataset.',
  steps:[
   ['Describe the input','A crawler inspects files, infers a schema and updates catalog tables. A schema describes the fields and their types. Check the inferred types. A course code such as 0042 may need to stay text to preserve the leading zeros.'],
   ['Build a clean table','A Glue job standardizes campus names, checks enrollment IDs and writes the result as Parquet files organized by date. Parquet stores data by column so an analytical query can skip fields it does not need.'],
   ['Plan for a retry','A job bookmark can track input already processed by a supported job. A retry after an uncommitted run can still read the same files. Design the output to tolerate repeats. For example, build a complete replacement for the affected date, verify it and publish it once.']
  ],
  experiment:'Process one batch twice',
  setup:'There are 100 unique enrollment IDs. No seats change between attempts. Count rows in the published clean dataset. The first attempt writes all 100 rows but does not commit its bookmark.',
  modes:[
   ['First attempt','The files are already present. A failed job status does not imply that the destination is empty.'],
   ['Append on retry','The same 100 rows are appended. A count of rows reports 200 even though only 100 IDs exist.'],
   ['Crawl again','A crawler updates descriptions of the files after the duplicate append. The 200 physical rows remain.'],
   ['Rebuild the date','A replacement dataset is built from the full source for the day, one record per enrollment ID. After validation, readers switch to that version. Old files stay outside the active table.']
  ],
  metrics:i=>{
   const rows=i===1||i===2?200:100
   return [['Published rows',rows],['Unique IDs',100],['Duplicates',rows-100,rows>100?'loss':'good']]
  },
  compare:'Use a crawler to discover data and a job to modify it. Athena can query the files for analysis. Consider EMR when a team needs more control over a distributed processing environment.',
  secure:'Limit the crawler to the source locations it should inspect. Let the job read raw input and write its own output location. Keep analyst access separate from permission to rewrite the source.',
  cost:'Track crawler runs, job compute time, catalog use and storage for extra outputs. Incremental processing can reduce repeated work. Verify correctness before relying on a lower run time.',
  test:'A column contains inconsistent dates in the raw files. Which action produces standardized values in the published files?',
  choices:[['Run a transformation that parses and validates the dates','The job writes corrected values. Send records that cannot be parsed to a separate review location.'],['Change the table description only','Changing catalog metadata leaves the stored values unchanged.'],['Reset the bookmark','A reset permits reprocessing but does not define how dates should be corrected.']],right:0,
  links:[['Glue concepts','glue/latest/dg/what-is-glue.html'],['Crawlers and catalog','glue/latest/dg/catalog-and-crawler.html'],['Bookmark behavior','glue/latest/dg/monitor-continuations.html'],['Pricing','https://aws.amazon.com/glue/pricing/']]
 },
 lakeformation:{
  name:'Lake Formation',label:'Limit access',chapter:11,lesson:161,
  title:'Which rows may the campus analyst see?',
  need:'A North campus analyst needs enrollment counts by course. The shared table includes students from both campuses and contains email addresses. The analyst should see only North records and no email addresses.',
  intro:'AWS Lake Formation manages permissions on data lake resources. A data lake is a collection of datasets, often stored in S3. An integrated query engine such as Athena can use the permissions on a catalog table to restrict what a person reads.',
  steps:[
   ['Connect the data and its description','The Glue Data Catalog describes the enrollment table. Register the appropriate S3 location with Lake Formation and set up the integrated engine, caller permissions and data access role.'],
   ['Limit fields and records','A column filter controls which fields can be read. A row filter controls which records qualify. Here, expose campus and course while limiting rows to North. Review other grants that could confer broader access.'],
   ['Check alternate paths','Test with the analyst’s actual role. Also review direct S3 access to the raw files and permissions on saved query results. Those paths could reveal data that the governed table hides.']
  ],
  experiment:'Compare four grants',
  setup:'The source has 60 North and 40 South rows. Its three columns are campus, course and email. Assume one effective grant, a supported query engine and no separate access path. Compare the data accessible through the table.',
  modes:[
   ['Full table','All rows and all three fields are available. Both campus and email restrictions are missing.'],
   ['Columns only','Email is hidden, but South records are still visible. A field restriction alone does not select campuses.'],
   ['Rows only','Only North records are accessible, but the analyst can still read email addresses.'],
   ['Rows and columns','The analyst can read campus and course for the 60 North records. This satisfies both stated limits in the model.']
  ],
  metrics:i=>[['Visible rows',i<2?100:60],['South rows',i<2?40:0],['Email',i%2?'Hidden':'Visible'],['Meets both',i===3?'Yes':'No',i===3?'good':'loss']],
  compare:'Use Lake Formation when teams need centrally managed data permissions across supported tools. A query with a WHERE clause limits that one result. Someone with broader access could simply submit a different query.',
  secure:'Remove unnecessary direct reads of sensitive objects and separate result locations by intended audience. If the team only needs totals, consider publishing a restricted aggregate table so nobody needs row-level access.',
  cost:'Lake Formation permissions are provided at no additional charge. Include underlying Glue catalog usage, S3 storage, query processing and related services when budgeting.',
  test:'The governed query hides email, but an analyst can still open yesterday’s unrestricted Athena result file. What needs attention?',
  choices:[['The partition layout','Changing storage layout helps some queries skip data. It cannot restrict access to an existing result file.'],['The crawler schedule','Recrawling updates metadata. It does not revoke access to saved results.'],['Permissions on the query results location','Restrict access to that output and review older copies. The source table’s filters do not retroactively protect exported files.']],right:2,
  links:[['Data filtering','lake-formation/latest/dg/data-filtering.html'],['Register S3 storage','lake-formation/latest/dg/register-data-lake.html'],['Underlying access','lake-formation/latest/dg/access-control-underlying-data.html'],['Athena result permissions','athena/latest/ug/lf-athena-user-permissions.html'],['Pricing','https://aws.amazon.com/lake-formation/pricing/']]
 },
 athena:{
  name:'Amazon Athena',label:'Query S3 files',chapter:11,lesson:162,
  title:'Why did a one-row report scan an entire month?',
  need:'The dean asks how many seats were confirmed on one day. The result is a single number. The first query reads 30 GB of archived enrollment data.',
  intro:'Athena lets you run SQL queries directly over files such as those in S3. SQL is a language for asking questions about tables. Athena uses the table definition to find and interpret the files. The size of the answer can be much smaller than the amount read.',
  steps:[
   ['Write the question','Count rows where the day is the requested date and status is confirmed. The query needs the date and status fields. It has no reason to read student profiles.'],
   ['Skip unrelated days','A partition groups files by a value such as the enrollment date. Register the partitions and filter on the partition key. This lets Athena skip directories for other dates, a technique called partition pruning.'],
   ['Read fewer fields','In a row-oriented text file the engine may need to read the whole file to find one value per line. A columnar format such as Parquet stores values by field. Projection means selecting only the columns the query needs.']
  ],
  experiment:'Estimate the scan',
  setup:'Compare four layouts for the same result. Assume 30 days of text at 1,000 MB per day. In the Parquet version the required columns total 100 MB per day. Ignore file metadata, other optimizations and result reuse. These are illustrative scan sizes.',
  modes:[
   ['Unpartitioned text','Even with a date condition, this layout has no way to skip files by day. The model reads all 30,000 MB.'],
   ['Text by day','A filter on the partition key selects one day. The engine reads that day’s 1,000 MB of text.'],
   ['Parquet only','Only the required columns are read. Without date pruning, the model still scans those columns across 30 days.'],
   ['Parquet by day','Partition pruning selects one day. Column selection reduces the modeled scan to 100 MB. The answer stays the same.']
  ],
  metrics:i=>{
   const days=i%2?1:30,size=i<2?1000:100
   return [['Days read',days],['MB per day',size],['MB scanned',days*size],['Result rows',1]]
  },
  compare:'Athena suits occasional analysis of files in place. For recurring dashboards with large joins, test a warehouse such as Redshift and precomputed summaries. Glue can transform the files into a more efficient layout for either approach.',
  secure:'Control access to the dataset and to stored results. Grant only the fields required for the report. A query that returns a count does not by itself stop its author from requesting other data.',
  cost:'For on-demand SQL, data scanned is a key cost driver. Compare bytes scanned for the same correct result. Also include storage, catalog and request costs. Capacity-based pricing uses a different model.',
  test:'Under the partitioned Parquet assumptions, a query needs the same fields from seven complete days. How much does it scan?',
  choices:[['100 MB','That covers one selected day. Seven partitions contribute data.'],['700 MB','Seven days multiplied by 100 MB per day gives 700 MB.'],['7,000 MB','That uses the full text-file size per day. The Parquet example reads only the requested columns.']],right:1,
  links:[['Partitioning','athena/latest/ug/partitions.html'],['Data optimization','athena/latest/ug/performance-tuning-data-optimization-techniques.html'],['Query results','athena/latest/ug/querying.html'],['Pricing','https://aws.amazon.com/athena/pricing/']]
 },
 redshift:{
  name:'Amazon Redshift',label:'Refresh a dashboard',chapter:11,lesson:164,
  title:'Why does the dashboard still show 94?',
  need:'The registrar has confirmed 100 enrollments. The dean opens a dashboard and sees 94. The last six confirmations are already in the reporting database.',
  intro:'A data warehouse brings together data for analysis. Redshift can divide a large SQL query across multiple workers. The college joins enrollments to the course catalog and summarizes the totals by department many times a day.',
  steps:[
   ['Check the source','The warehouse stores one row per confirmed enrollment in a base table. Compare its latest completed load with the registrar’s records. A dashboard cannot show a confirmation that has yet to arrive.'],
   ['Save a repeated calculation','A materialized view stores the result of a query. Here it stores counts by department. Reading those counts saves the dashboard from repeating the join and count on every visit.'],
   ['Decide when to refresh','A refresh updates the saved result from the underlying data. Redshift can update eligible views incrementally, processing changes since the previous refresh. Other queries require a full recomputation. Check when the last refresh actually succeeded.']
  ],
  experiment:'Follow the last six confirmations',
  setup:'The dashboard reads a materialized view directly. It has no separate cache. Automatic refresh is off. At 9 am the base table and the view agree. At 10 am six new rows arrive in the table.',
  modes:[
   ['9 am snapshot','The view has just refreshed. The dashboard agrees with the warehouse.'],
   ['Load six rows','The load has committed. A query against the base table counts 100. The dashboard still reads the earlier summary.'],
   ['Reopen dashboard','Opening the page again reads the same stored counts. The base table and view still differ by six.'],
   ['Refresh view','The refresh finishes after the load. The dashboard now includes the six new confirmations. Record the time of the last included load alongside the count.']
  ],
  metrics:i=>{
   const base=i===0?94:100,view=i===3?100:94
   return [['Base table',base],['Dashboard',view],['Missing',base-view,base===view?'good':'loss']]
  },
  compare:'Consider Redshift for repeated analysis across large joined tables. Athena can query files in S3 for an occasional investigation. Redshift Spectrum can also query external data in S3 alongside warehouse tables.',
  secure:'Give dashboard readers access to the approved summary. Keep the permissions to load the base table and refresh the view with the reporting process.',
  cost:'Compare provisioned capacity with Redshift Serverless for the expected pattern of queries. Precomputing results uses storage and refresh capacity. Measure how much repeated work it saves.',
  test:'The dashboard must include each completed nightly load before the morning report goes out. What should the reporting process do?',
  choices:[['Refresh before the load begins','The saved result will omit the new batch.'],['Reload the dashboard in the browser','This reads the existing view again. The missing rows are already in the warehouse.'],['Refresh after the load and check the result before publishing','Verify that the refresh succeeded and compare totals for the same reporting period. Hold publication if the check fails.']],right:2,
  links:[['Warehouse architecture','redshift/latest/dg/c_high_level_system_architecture.html'],['Materialized views','redshift/latest/dg/materialized-view-overview.html'],['Refreshing a view','redshift/latest/dg/materialized-view-refresh.html'],['Redshift Spectrum','redshift/latest/dg/c-using-spectrum.html'],['Pricing','https://aws.amazon.com/redshift/pricing/']]
 },
 emr:{
  name:'Amazon EMR',label:'Run a Spark job',chapter:11,lesson:166,
  title:'Where did the results go when the cluster stopped?',
  need:'The college has a working Apache Spark program that rebuilds five years of department reports. It runs overnight. In the morning the program reports success, but the analyst cannot find the output.',
  intro:'Amazon EMR runs data processing frameworks such as Spark. Spark divides a large job into tasks that run across computers. A group of these computers is a cluster. This example uses EMR on EC2, where the team chooses the machines and software configuration.',
  steps:[
   ['Read durable input','Keep the original files in S3. The Spark program reads a date range, groups enrollment IDs by department and produces one summary file for each year.'],
   ['Choose a working area','The Hadoop Distributed File System (HDFS) spreads files across machines in the cluster. It is useful for temporary data. Copies on several machines still depend on that cluster.'],
   ['Publish before shutdown','Write the five result files to a new S3 location. Check that every year is present and reconcile the totals before directing readers to it. The cluster can then terminate while the files remain available.']
  ],
  experiment:'Find the five annual files',
  setup:'Compare two runs of the same job. One leaves all five output files in cluster HDFS. The other writes them directly to S3 and validates them. The input remains in S3 in both runs.',
  modes:[
   ['HDFS · running','The job succeeded and the cluster can read all five files. Leaving the machines idle just to keep the files available continues to use compute capacity.'],
   ['HDFS · terminated','The cluster and its HDFS storage are gone. The team must rebuild the reports from the original input.'],
   ['S3 · running','All five files are verified in S3. Readers with the required permissions can retrieve them independently of the machines.'],
   ['S3 · terminated','The cluster is gone. The five files remain in S3 under the bucket’s retention settings. Storage and request costs can continue.']
  ],
  metrics:i=>{
   const running=i%2===0,hdfs=i<2&&running?5:0,s3=i>=2?5:0
   return [['Cluster',running?'Running':'Gone'],['HDFS files',hdfs],['S3 outputs',s3],['Files left',hdfs+s3,hdfs+s3?'good':'loss']]
  },
  compare:'EMR on EC2 fits a team that needs control over Spark libraries, machine types and cluster settings. Glue also supports Spark for managed transformation jobs. For a simple SQL count over existing files, start with Athena.',
  secure:'Limit the job’s AWS role to the required input and output locations. Verify read access using the analyst’s role before handing over the reports.',
  cost:'Include EMR charges, EC2 compute, attached storage and S3 use. For a periodic job, plan cluster termination after successful publication. An idle timeout can help limit unused compute.',
  test:'A Spark job must be repeatable after every machine is replaced. Which design supports that requirement?',
  choices:[['Keep input, job code and validated results outside the cluster','A replacement cluster can load the code and source files, and readers retain the published results.'],['Keep multiple HDFS replicas only','Replicas can help with individual machine failures. Terminating the whole cluster removes these copies.'],['Use a larger cluster for the same HDFS output','More machines may change the run time. The output still depends on the cluster.']],right:0,
  links:[['EMR overview','emr/latest/ManagementGuide/emr-overview.html'],['File systems','emr/latest/ManagementGuide/emr-plan-file-systems.html'],['Idle termination','emr/latest/ManagementGuide/emr-auto-termination-policy.html'],['IAM roles','emr/latest/ManagementGuide/emr-iam-roles.html'],['Pricing','https://aws.amazon.com/emr/pricing/']]
 },
 opensearch:{
  name:'Amazon OpenSearch Service',label:'Search event logs',chapter:11,lesson:167,
  title:'Does every search hit mean a seat was booked?',
  need:'Support searches the portal logs for “seat” and finds two events. One of them released a seat. The registrar needs to know which events actually recorded a reservation at North campus.',
  intro:'OpenSearch Service stores searchable records called documents in an index. A document can contain a message, a campus and an event type. The index helps a search find matching documents quickly. One enrollment can produce several log messages.',
  steps:[
   ['Describe the fields','A mapping tells the index how to handle each field. The message is text. An analyzer splits it into searchable words. Campus and event type are keyword fields that preserve exact values in this example.'],
   ['Search for words','A match query analyzes the search text. Searching the message for “seat” can find both “seat reserved” and “seat released”. That is useful for exploring a problem.'],
   ['Filter for exact values','A term query compares an indexed value exactly. Combine filters for campus North and event type RESERVED when both must hold. A search hit shows an event occurred. Check the latest enrollment record to see whether the booking still stands.']
  ],
  experiment:'Search three log entries',
  setup:'A is North, RESERVED, “seat reserved”. B is South, RELEASED, “seat released”. C is North, DECLINED, “payment declined”. The text analyzer lowercases words. Keyword fields keep their original case.',
  modes:[
   ['Message has seat','A and B both contain the word “seat”. The two matches describe different outcomes.'],
   ['Campus = North','A and C belong to North. Restricting the campus alone still includes a declined payment.'],
   ['North + RESERVED','Only A passes both exact filters. This counts matching log entries. Retries could generate more than one log entry for a single reservation.'],
   ['North + reserved','The lowercase keyword differs from RESERVED. With this mapping the exact filter finds nothing. Inspect the stored values before concluding that no bookings occurred.']
  ],
  metrics:i=>{
   const hits=[['A','B'],['A','C'],['A'],[]][i]
   return [['Log entries',3],['Hits',hits.length],['Matched IDs',hits.join(', ')||'None']]
  },
  compare:'Use OpenSearch for exploring indexed messages and filtering events. Use the authoritative enrollment database for current bookings. Athena can investigate archived log files in S3 without loading them into a search index first.',
  secure:'Avoid indexing student contact details. With fine-grained access control, give support staff only the index, documents and fields they need. Review who can export search results.',
  cost:'Compare compute and storage requirements for the chosen deployment. Retention, replicas and the fields indexed affect storage needs. Keep older records in S3 if users rarely need to search them.',
  test:'Support wants any message mentioning “seat”, but only for North. Which search meets both requirements?',
  choices:[['An exact term for seat on campus','The campus field contains campus names. The word belongs in the message search.'],['A message match for seat and a North campus filter','The match finds A and B. Applying the campus filter leaves A.'],['A North campus filter alone','C would also appear, even though its message is about payment.']],right:1,
  links:[['OpenSearch Service','opensearch-service/latest/developerguide/what-is.html'],['Access control','opensearch-service/latest/developerguide/fgac.html'],['OpenSearch match query','https://docs.opensearch.org/latest/query-dsl/full-text/match/'],['OpenSearch term query','https://docs.opensearch.org/latest/query-dsl/term/term/'],['Combining filters','https://docs.opensearch.org/latest/query-dsl/compound/bool/'],['Pricing','https://aws.amazon.com/opensearch-service/pricing/']]
 }
}

const reportCase={
 right:1,
 choices:[
  ['60 · Use the analyst’s result','That is the North count. The dean has permission to receive a combined total. Ask the reporting team for an approved aggregate across both campuses.'],
  ['100 · Use the verified college total','The 100 distinct IDs match the registrar’s confirmed records at 10 am. The campus totals agree too. Publish the combined count with its cutoff time, repair the duplicate import and refresh the dashboard from clean data.'],
  ['94 · Use the dashboard','This was accurate at 9 am. The view is missing the six later confirmations.'],
  ['200 · Use every imported row','Each ID appears twice. The question asks how many enrollments were confirmed, so count each confirmed enrollment ID once.']
 ]
}
function reportPage(){
 return `<div class="explain">
 <a class="textlink row small" href="#services">${icon('left')} Interactive examples</a>
 <div class="cap accent section">Chapter 12 · Campus reporting</div>
 <h1>Why do the enrollment counts disagree?</h1>
 <p class="lead">The dean needs one total for both campuses as of 10 am. Count each confirmed enrollment once. A student taking two courses has two enrollment IDs. Nobody has cancelled today.</p>
 <div class="service-model" data-count="3"><div><small>Imported rows</small><strong>200</strong></div><div><small>Analyst’s count</small><strong>60</strong></div><div><small>Dashboard</small><strong>94</strong></div></div>
 <h2 class="section">Investigate the three numbers</h2>
 <p>Before you open a clue, predict what could explain the difference. All three reports cover the same day.</p>
 <details><summary>1 · What does each imported row represent?</summary>
 <p>The Glue job wrote its output, failed and appended the same batch on retry. The reporting team runs this Athena query on the imported confirmations for the day through 10 am.</p>
 <p><code>SELECT COUNT(*), COUNT(DISTINCT enrollment_id) FROM confirmations</code></p>
 <p>The first count includes all 200 rows. The second counts 100 different IDs. Each appears twice. The team verifies that these IDs match the registrar’s confirmed list.</p></details>
 <details><summary>2 · Who ran the campus query?</summary>
 <p>Lake Formation limits the analyst to North campus. The analyst counted unique IDs. An authorized college report on the cleaned table shows 60 North and 40 South. Each enrollment belongs to exactly one campus.</p></details>
 <details><summary>3 · When did the dashboard last update?</summary>
 <p>The Redshift dashboard reads a stored summary that refreshed at 9 am. The warehouse received six more confirmations by 10 am. The summary has yet to refresh. Opening the page again still shows 94.</p></details>
 <div class="section cap">Check your reasoning · Ungraded</div><h2>Which total should the dean receive?</h2>
 <div class="service-actions">${reportCase.choices.map(([label],i)=>`<button class="option" data-act="answer-report:${i}" aria-pressed="false">${label}</button>`).join('')}</div><div id="service-feedback" role="status"></div>
 <h2 class="section">Trace the report</h2>
 <p>Start with the import, check the files, then compare access and refresh times.</p>
 ${['glue','athena','lakeformation','redshift'].map(serviceCard).join('')}
 <h2 class="section">When would you need another tool?</h2>
 <p>Explore these options if the college already uses Kafka, needs a custom Spark job or wants to search event logs. The count above can be checked without them.</p>
 ${['msk','emr','opensearch'].map(serviceCard).join('')}
 <div class="wide wraprow line"><a class="btn" href="#path">Learning path</a><a class="btn primary" href="#cases/11">Chapter 12 cases →</a></div></div>`
}
