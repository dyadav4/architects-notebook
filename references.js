// Indexed by lesson ID. Keep titles in sync with course.js.
const topicReferences = [
  ["Regions & Availability Zones","AWSEC2/latest/UserGuide/using-regions-availability-zones.html","How AWS separates failure locations"],
  ["Choosing a Region","https://aws.amazon.com/blogs/architecture/what-to-consider-when-selecting-a-region-for-your-workloads/","Residency, latency and service availability"],
  ["Shared responsibility","https://aws.amazon.com/compliance/shared-responsibility-model/","Who patches a guest operating system"],
  ["Virtual machines","AWSEC2/latest/UserGuide/concepts.html","What an EC2 instance provides"],
  ["Elasticity","autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html","Adjusting capacity to demand"],
  ["Horizontal scaling","wellarchitected/latest/reliability-pillar/design-principles.html","Adding resources horizontally"],
  ["Stateless services","wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_stateless.html","Where to keep session state"],
  ["Measuring availability","whitepapers/latest/availability-and-beyond-improving-resilience/understanding-availability.html","Defining and measuring downtime"],
  ["Durability vs. availability","AmazonS3/latest/userguide/DataDurability.html","What S3 protects against"],
  ["Three-tier architecture","https://aws.amazon.com/blogs/architecture/building-a-three-tier-architecture-on-a-budget/","Separating presentation, logic and data"],
  ["Accounts & boundaries","whitepapers/latest/organizing-your-aws-environment/benefits-of-using-multiple-aws-accounts.html","Using accounts for isolation"],
  ["Service quotas","AWSEC2/latest/UserGuide/ec2-on-demand-instances.html","Regional vCPU quotas"],
  ["Infrastructure as code","AWSCloudFormation/latest/UserGuide/Welcome.html","Templates and stacks"],
  ["Well-Architected reviews","wellarchitected/latest/framework/definitions.html","The six review pillars"],
  ["IAM users and groups","IAM/latest/UserGuide/id_groups.html","Group permissions for IAM users"],
  ["Protecting root access","IAM/latest/UserGuide/root-user-best-practices.html","Protecting account root credentials"],
  ["Least privilege","AmazonS3/latest/userguide/using-with-s3-policy-actions.html","Matching S3 actions to operations"],
  ["Policy evaluation","IAM/latest/UserGuide/reference_policies_evaluation-logic.html","How explicit denies affect a request"],
  ["Roles for EC2","IAM/latest/UserGuide/id_roles_use_switch-role-ec2_instance-profiles.html","Instance profiles and roles"],
  ["Cross-account roles","IAM/latest/UserGuide/tutorial_cross-account-with-roles.html","Permissions on each side of a role switch"],
  ["STS sessions","IAM/latest/UserGuide/id_credentials_temp.html","Temporary credentials and expiry"],
  ["Third-party delegation","IAM/latest/UserGuide/id_roles_common-scenarios_third-party.html","Third-party access and external IDs"],
  ["IAM Identity Center","singlesignon/latest/userguide/permissionsetsconcept.html","Account assignments and permission sets"],
  ["Organizations and SCPs","organizations/latest/userguide/orgs_manage_policies_scps.html","Limits set by organizations"],
  ["Permissions boundaries","IAM/latest/UserGuide/access_policies_boundaries.html","How boundaries limit identity permissions"],
  ["Attribute-based access","IAM/latest/UserGuide/introduction_attribute-based-access-control.html","Matching principal and resource tags"],
  ["Resource policies","IAM/latest/UserGuide/access_policies-cross-account-resource-access.html","Cross-account authorization"],
  ["Control Tower","controltower/latest/userguide/what-is-control-tower.html","Governance across accounts"],
  ["Encryption at rest","AmazonS3/latest/userguide/UsingServerSideEncryption.html","Server-side encryption in S3"],
  ["KMS key policies","AmazonS3/latest/userguide/UsingKMSEncryption.html","Permissions to use KMS with S3"],
  ["Envelope encryption","kms/latest/developerguide/data-keys.html","Data keys and envelope encryption"],
  ["Key rotation","kms/latest/developerguide/rotate-keys.html","What key rotation changes"],
  ["Encryption in transit","elasticloadbalancing/latest/application/create-https-listener.html","TLS termination on an HTTPS listener"],
  ["Secrets Manager","secretsmanager/latest/userguide/rotating-secrets.html","Automating credential rotation"],
  ["Parameter Store","systems-manager/latest/userguide/sysman-paramstore-hierarchies.html","Hierarchical parameter names"],
  ["AWS WAF","waf/latest/developerguide/what-is-aws-waf.html","Web request filtering"],
  ["AWS Shield","waf/latest/developerguide/shield-chapter.html","DDoS protection options"],
  ["GuardDuty","guardduty/latest/ug/what-is-guardduty.html","Threat detection signals"],
  ["Amazon Macie","macie/latest/user/what-is-macie.html","Finding sensitive data in S3"],
  ["Amazon Inspector","inspector/latest/user/what-is-inspector.html","Vulnerability scanning coverage"],
  ["Security Hub","securityhub/latest/userguide/what-are-securityhub-services.html","Posture checks and risk prioritization"],
  ["Amazon Cognito","cognito/latest/developerguide/what-is-amazon-cognito.html","User pools and identity pools"],
  ["VPC address planning","vpc/latest/userguide/vpc-cidr-blocks.html","VPC address blocks"],
  ["Subnet sizing","vpc/latest/userguide/subnet-sizing.html","Reserved subnet addresses"],
  ["Route tables","vpc/latest/userguide/route-tables-priority.html","Which matching route wins"],
  ["Public subnets","vpc/latest/userguide/VPC_Internet_Gateway.html","Public addressing and routing"],
  ["Private IPv4 egress","vpc/latest/userguide/vpc-nat-gateway.html","Outbound connections through NAT"],
  ["Outbound IPv6","vpc/latest/userguide/egress-only-internet-gateway.html","Egress-only IPv6 routing"],
  ["Security groups","vpc/latest/userguide/vpc-security-groups.html","Stateful traffic rules"],
  ["Network ACLs","vpc/latest/userguide/vpc-network-acls.html","Stateless subnet rules"],
  ["Network interfaces","AWSEC2/latest/UserGuide/using-eni.html","Interface attributes"],
  ["Elastic IP addresses","AWSEC2/latest/UserGuide/elastic-ip-addresses-eip.html","Static public IPv4 addresses"],
  ["Gateway endpoints","vpc/latest/privatelink/vpc-endpoints-s3.html","Gateway endpoint routes to S3"],
  ["Interface endpoints","vpc/latest/privatelink/create-interface-endpoint.html","Connecting privately through interfaces"],
  ["Traffic inspection","network-firewall/latest/developerguide/asymmetric-routing.html","Why inspection needs symmetric paths"],
  ["VPC Flow Logs","vpc/latest/userguide/flow-logs.html","What flow records capture"],
  ["Machine images","AWSEC2/latest/UserGuide/AMIs.html","Contents of a machine image"],
  ["Instance families","AWSEC2/latest/UserGuide/instance-types.html","Matching instance resources to workloads"],
  ["Burstable performance","AWSEC2/latest/UserGuide/burstable-performance-instances.html","How CPU credits work"],
  ["Bootstrapping","AWSEC2/latest/UserGuide/user-data.html","Startup scripts and repeat runs"],
  ["Launch templates","autoscaling/ec2/userguide/asg-instance-refresh.html","Rolling out launch template changes"],
  ["Auto Scaling groups","autoscaling/ec2/userguide/auto-scaling-groups.html","Minimum, maximum and desired capacity"],
  ["Target tracking","autoscaling/ec2/userguide/as-scaling-target-tracking.html","Picking a utilization target"],
  ["Scheduled scaling","autoscaling/ec2/userguide/ec2-auto-scaling-scheduled-scaling.html","Time-based capacity changes"],
  ["Lifecycle hooks","autoscaling/ec2/userguide/lifecycle-hooks.html","Pausing a launch or termination"],
  ["Cluster placement","AWSEC2/latest/UserGuide/placement-strategies.html","Placement for low network latency"],
  ["Spread placement","AWSEC2/latest/UserGuide/placement-strategies.html","Separating instances across hardware"],
  ["Partition placement","AWSEC2/latest/UserGuide/placement-strategies.html","Separating groups of instances"],
  ["Session Manager","systems-manager/latest/userguide/session-manager-prerequisites.html","Requirements for managed sessions"],
  ["AWS Batch","batch/latest/userguide/what-is-batch.html","Job queues and compute environments"],
  ["Buckets, objects & keys","AmazonS3/latest/userguide/Welcome.html","Bucket, object and key"],
  ["Read consistency","https://aws.amazon.com/s3/consistency/","Direct read and list consistency"],
  ["Versioning & delete markers","AmazonS3/latest/userguide/ManagingDelMarkers.html","How a delete marker affects reads"],
  ["Lifecycle rules","AmazonS3/latest/userguide/DeletingObjectVersions.html","Removing current and noncurrent versions"],
  ["Standard-IA vs. One Zone-IA","AmazonS3/latest/userguide/storage-class-intro.html","Storage across one or several zones"],
  ["Intelligent-Tiering","AmazonS3/latest/userguide/intelligent-tiering-overview.html","Moving objects by access pattern"],
  ["Glacier storage classes","AmazonS3/latest/userguide/glacier-storage-classes.html","Retrieval options for archives"],
  ["Block Public Access","AmazonS3/latest/userguide/access-control-block-public-access.html","How public access settings combine"],
  ["Presigned URLs","AmazonS3/latest/userguide/using-presigned-url.html","What limits a signed URL"],
  ["Object Lock","AmazonS3/latest/userguide/object-lock.html","Retention periods and legal holds"],
  ["Regional replication","AmazonS3/latest/userguide/replication.html","Asynchronous object replication"],
  ["Multipart uploads","AmazonS3/latest/userguide/qfacts.html","Object, part size and part count limits"],
  ["Transfer Acceleration","AmazonS3/latest/userguide/transfer-acceleration.html","Accelerated transfer paths"],
  ["Object notifications","AmazonS3/latest/userguide/EventNotifications.html","How object notifications are delivered"],
  ["EBS volumes","ebs/latest/userguide/ebs-attaching-volume.html","Volume attachment and location"],
  ["Instance store","AWSEC2/latest/UserGuide/instance-store-lifetime.html","When local data disappears"],
  ["General purpose SSD","ebs/latest/userguide/general-purpose.html","General purpose volume performance"],
  ["Provisioned IOPS","ebs/latest/userguide/provisioned-iops.html","Provisioning I/O capacity"],
  ["Throughput HDD","ebs/latest/userguide/hdd-vols.html","Sequential throughput workloads"],
  ["EBS snapshots","ebs/latest/userguide/ebs-snapshots.html","Incremental volume backups"],
  ["Elastic Volumes","ebs/latest/userguide/recognize-expanded-volume-linux.html","Growing the partition and file system"],
  ["Amazon EFS","efs/latest/ug/accessing-fs.html","Mounting a shared file system"],
  ["EFS access points","efs/latest/ug/efs-access-points.html","Enforcing identity and a root directory"],
  ["EFS lifecycle management","efs/latest/ug/lifecycle-management-efs.html","Moving files between storage classes"],
  ["FSx for Windows","fsx/latest/WindowsGuide/what-is.html","Windows file shares and directory support"],
  ["FSx for Lustre","fsx/latest/LustreGuide/fsx-data-repositories.html","Linking Lustre to an S3 repository"],
  ["FSx for ONTAP","fsx/latest/ONTAPGuide/what-is-fsx-ontap.html","ONTAP protocol support"],
  ["FSx for OpenZFS","fsx/latest/OpenZFSGuide/creating-volumes.html","OpenZFS volume settings"],
  ["SQL and transactions","https://www.postgresql.org/docs/current/tutorial-transactions.html","Commit and rollback"],
  ["Amazon RDS","AmazonRDS/latest/UserGuide/Welcome.html","Which operations RDS manages"],
  ["Multi-AZ DB instance","AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html","The standby’s role in failover"],
  ["Read replicas","AmazonRDS/latest/UserGuide/USER_ReadRepl.html","Asynchronous copies for reads"],
  ["Multi-AZ DB cluster","AmazonRDS/latest/UserGuide/multi-az-db-clusters-concepts.html","Reader instances and failover"],
  ["Aurora storage","AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.StorageReliability.html","Distributed cluster storage"],
  ["Aurora endpoints","AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html","Selecting the writer or reader endpoint"],
  ["Aurora Serverless v2","AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html","Scaling compute within capacity bounds"],
  ["Aurora Global Database","AmazonRDS/latest/AuroraUserGuide/aurora-global-database-disaster-recovery.html","Cross-Region recovery choices"],
  ["RDS Proxy","AmazonRDS/latest/UserGuide/rds-proxy.html","Connection pooling"],
  ["Point-in-time recovery","AmazonRDS/latest/UserGuide/USER_PIT.html","Restoring to a new instance"],
  ["Manual DB snapshots","AmazonRDS/latest/UserGuide/USER_CreateSnapshot.html","Taking a manual database snapshot"],
  ["Storage autoscaling","AmazonRDS/latest/UserGuide/USER_PIOPS.Autoscaling.html","Conditions for storage growth"],
  ["Query optimization","https://www.postgresql.org/docs/current/indexes-multicolumn.html","Column order in composite indexes"],
  ["DynamoDB keys","amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html","Partition keys and sort keys"],
  ["Query vs. Scan","amazondynamodb/latest/developerguide/bp-query-scan.html","When a scan reads extra items"],
  ["Secondary indexes","amazondynamodb/latest/developerguide/SecondaryIndexes.html","Local and global indexes"],
  ["Consistent reads","amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html","Where strong reads are supported"],
  ["Capacity units","amazondynamodb/latest/developerguide/read-write-operations.html","Rounding item sizes by API operation"],
  ["On-demand capacity","amazondynamodb/latest/developerguide/on-demand-capacity-mode.html","Scaling on-demand throughput"],
  ["Hot partitions","amazondynamodb/latest/developerguide/bp-partition-key-sharding.html","Distributing writes across keys"],
  ["Conditional writes","amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html","Enforcing a condition during a write"],
  ["DynamoDB transactions","amazondynamodb/latest/developerguide/transaction-apis.html","Atomic updates across items"],
  ["Time to live","amazondynamodb/latest/developerguide/TTL.html","Delayed cleanup after expiry"],
  ["Global tables","amazondynamodb/latest/developerguide/V2globaltables_HowItWorks.html","Regional consistency modes"],
  ["DynamoDB Accelerator","amazondynamodb/latest/developerguide/DAX.consistency.html","When cached results may be stale"],
  ["Cache-aside","AmazonElastiCache/latest/dg/Strategies.html","Loading the cache on a miss"],
  ["Purpose-built databases","neptune/latest/userguide/intro.html","When to use a graph"],
  ["Application Load Balancer","elasticloadbalancing/latest/application/listener-rules.html","Listener conditions and actions"],
  ["Network Load Balancer","elasticloadbalancing/latest/network/introduction.html","Routing network connections"],
  ["Gateway Load Balancer","elasticloadbalancing/latest/gateway/introduction.html","Inserting virtual appliances"],
  ["Target health checks","elasticloadbalancing/latest/application/target-group-health-checks.html","Healthy and unhealthy targets"],
  ["Connection draining","elasticloadbalancing/latest/application/edit-target-group-attributes.html","Deregistration delay"],
  ["DNS and aliases","Route53/latest/DeveloperGuide/ResourceRecordTypes.html","DNS record types and aliases"],
  ["Weighted routing","Route53/latest/DeveloperGuide/routing-policy-weighted.html","Weights on DNS responses"],
  ["Latency routing","Route53/latest/DeveloperGuide/routing-policy-latency.html","Latency-based answers"],
  ["Geolocation routing","Route53/latest/DeveloperGuide/routing-policy-geo.html","Location-based answers"],
  ["DNS failover","Route53/latest/DeveloperGuide/routing-policy-failover.html","Primary and secondary answers"],
  ["CloudFront caching","AmazonCloudFront/latest/DeveloperGuide/Expiration.html","Expiry and cache lifetime"],
  ["Origin access control","AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html","Signing requests to an S3 origin"],
  ["Cache keys","AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html","Which values identify a cached copy"],
  ["Global Accelerator","global-accelerator/latest/dg/what-is-global-accelerator.html","Routing through static entry points"],
  ["AWS Lambda","lambda/latest/dg/configuration-timeout.html","Timeout settings and invocation types"],
  ["Lambda concurrency","lambda/latest/dg/lambda-concurrency.html","Estimating simultaneous executions"],
  ["API Gateway","apigateway/latest/developerguide/http-api-vs-rest.html","Choosing HTTP or REST APIs"],
  ["SQS Standard","AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html","Duplicate and out-of-order messages"],
  ["Visibility timeout","AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html","When a message reappears"],
  ["FIFO ordering","AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html","Order within a message group"],
  ["Dead-letter queues","AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html","Moving repeated failures out of a queue"],
  ["SNS fan-out","sns/latest/dg/sns-sqs-as-subscriber.html","Subscribing queues to a topic"],
  ["EventBridge rules","eventbridge/latest/userguide/eb-event-patterns.html","Matching an event to a rule"],
  ["Step Functions","step-functions/latest/dg/choosing-workflow-type.html","Standard and Express workflows"],
  ["Amazon ECS","AmazonECS/latest/developerguide/ecs_services.html","Maintaining an ECS service"],
  ["Amazon EKS","eks/latest/userguide/what-is-eks.html","The managed Kubernetes control plane"],
  ["AWS Fargate","AmazonECS/latest/developerguide/AWS_Fargate.html","Running tasks without managing hosts"],
  ["Amazon MQ","amazon-mq/latest/developer-guide/welcome.html","Messaging protocols and brokers"],
  ["Kinesis Data Streams","streams/latest/dev/key-concepts.html","Shards and partition keys"],
  ["Amazon Data Firehose","firehose/latest/dev/what-is-this-service.html","Buffered delivery to destinations"],
  ["Amazon MSK","msk/latest/developerguide/msk-provisioned.html","Managed Kafka brokers"],
  ["Stream processing","https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/operators/windows/","How time windows group events"],
  ["Data lakes","https://aws.amazon.com/what-is/data-lake/","Separating stored data and analysis"],
  ["Glue Data Catalog","glue/latest/dg/catalog-and-crawler.html","How crawlers populate metadata"],
  ["Glue ETL","glue/latest/dg/what-is-glue.html","Extracting and transforming data"],
  ["Lake Formation","lake-formation/latest/dg/data-filtering.html","Restricting access by row and column"],
  ["Athena","athena/latest/ug/what-is.html","Running SQL over S3"],
  ["Partition pruning","athena/latest/ug/partitions.html","Reducing data scanned with partitions"],
  ["Amazon Redshift","redshift/latest/dg/c_high_level_system_architecture.html","How warehouse compute divides work"],
  ["Redshift Spectrum","redshift/latest/dg/c-using-spectrum.html","Querying external data"],
  ["Amazon EMR","emr/latest/ManagementGuide/emr-overview.html","Managed distributed data processing"],
  ["OpenSearch","opensearch-service/latest/developerguide/what-is.html","Search and analytics workloads"],
  ["RPO and RTO","wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_objective_defined_recovery.html","Recovery time and acceptable data loss"],
  ["Backup and restore","wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html","Restoring from backups"],
  ["Pilot light","wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html","What stays live in a pilot light"],
  ["Warm standby","wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html","Scaling a reduced deployment"],
  ["Active-active recovery","wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html","Serving traffic in several Regions"],
  ["AWS Backup","aws-backup/latest/devguide/about-backup-plans.html","Backup schedules and retention"],
  ["Elastic Disaster Recovery","drs/latest/userguide/what-is-drs.html","Continuous replication for recovery"],
  ["CloudTrail","awscloudtrail/latest/userguide/view-cloudtrail-events.html","Event history and management actions"],
  ["CloudWatch metrics","AmazonCloudWatch/latest/monitoring/Statistics-definitions.html","Aggregation periods and statistics"],
  ["Agent metrics","AmazonCloudWatch/latest/monitoring/Install-CloudWatch-Agent.html","Collecting metrics from the guest OS"],
  ["AWS Config","config/latest/developerguide/evaluate-config.html","Evaluating configuration rules"],
  ["Distributed tracing","xray/latest/devguide/xray-concepts.html","Traces across service boundaries"],
  ["Safe deployment","whitepapers/latest/blue-green-deployments/best-practices-for-managing-data-synchronization-and-schema-changes.html","Schema compatibility during rollout"],
  ["Retries and timeouts","https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/","Limiting retries and adding jitter"],
  ["VPC peering","vpc/latest/peering/vpc-peering-basics.html","Peering restrictions"],
  ["Transit Gateway","vpc/latest/tgw/how-transit-gateways-work.html","Transit gateway route tables"],
  ["PrivateLink publishing","vpc/latest/privatelink/privatelink-share-your-services.html","Publishing an endpoint service"],
  ["Site-to-Site VPN","vpn/latest/s2svpn/VPC_VPN.html","IPsec tunnels and gateways"],
  ["Direct Connect","directconnect/latest/UserGuide/Welcome.html","Dedicated network connectivity"],
  ["Client VPN","vpn/latest/clientvpn-admin/client-authorization.html","Client network authorization"],
  ["Hybrid DNS","Route53/latest/DeveloperGuide/resolver.html","Inbound and outbound DNS resolution"],
  ["S3 File Gateway","filegateway/latest/files3/monitoring-file-gateway.html","Monitoring pending uploads"],
  ["Volume Gateway","storagegateway/latest/vgw/WhatIsStorageGateway.html","Stored and cached volumes"],
  ["AWS DataSync","datasync/latest/userguide/what-is-datasync.html","Managed transfers and verification"],
  ["AWS Transfer Family","transfer/latest/userguide/what-is-aws-transfer-family.html","Managed file transfer protocols"],
  ["Database Migration Service","dms/latest/userguide/CHAP_Task.CDC.html","Capturing ongoing database changes"],
  ["Schema conversion","dms/latest/userguide/CHAP_SchemaConversion.html","Schema conversion and manual work"],
  ["Server rehosting","mgn/latest/ug/what-is-mgn.html","Server replication and cutover"],
  ["On-Demand compute","AWSEC2/latest/UserGuide/ec2-on-demand-instances.html","Paying for running instances"],
  ["Spot fleets","AWSEC2/latest/UserGuide/spot-best-practices.html","Handling interruptions"],
  ["Compute Savings Plans","savingsplans/latest/userguide/what-is-savings-plans.html","Eligible compute spending"],
  ["Reserved Instances","AWSEC2/latest/UserGuide/reserved-instances-scope.html","Regional and zonal reservations"],
  ["Rightsizing","compute-optimizer/latest/ug/view-ec2-recommendations.html","Interpreting rightsizing recommendations"],
  ["Cost Explorer","cost-management/latest/userguide/ce-what-is.html","Exploring historical costs"],
  ["Budgets","cost-management/latest/userguide/budgets-managing-costs.html","Budget thresholds and notifications"],
  ["Allocation tags","awsaccountbilling/latest/aboutv2/cost-alloc-tags.html","Activating allocation tags"],
  ["Detailed billing exports","cur/latest/userguide/what-is-data-exports.html","Detailed cost and usage exports"],
  ["Zonal NAT costs","https://aws.amazon.com/vpc/pricing/","NAT processing and transfer fees"],
  ["Reducing origin traffic","AmazonCloudFront/latest/DeveloperGuide/cache-statistics.html","Cache statistics and origin traffic"],
  ["Bandwidth planning","datasync/latest/userguide/datasync-large-migration-timelines.html","Estimating a transfer window"],
  ["Database commitments","AmazonRDS/latest/UserGuide/USER_WorkingWithReservedDBInstances.html","Matching a reserved database instance"],
  ["Requester Pays","AmazonS3/latest/userguide/RequesterPaysBuckets.html","Who pays for requests and transfers"],
]

// Exam guide v1.1. Numbers open a lesson. Strings identify a comparison in guide.js.
const examServices = [
  ["Amazon Athena",162],
  ["AWS Data Exchange","Data Exchange","data-exchange/latest/userguide/what-is.html"],
  ["AWS Data Pipeline","Data Pipeline","datapipeline/latest/DeveloperGuide/DocHistory.html"],
  ["Amazon EMR",166],
  ["AWS Glue",159],
  ["Amazon Kinesis",154],
  ["AWS Lake Formation",161],
  ["Amazon Managed Streaming for Apache Kafka (Amazon MSK)",156],
  ["Amazon OpenSearch Service",167],
  ["Amazon Quick","Amazon Quick / QuickSight","quick/latest/userguide/quick-bi.html"],
  ["Amazon Redshift",164],
  ["Amazon AppFlow","AppFlow","appflow/latest/userguide/what-is-appflow.html"],
  ["Amazon EventBridge",148],
  ["Amazon MQ",153],
  ["Amazon SNS",147],
  ["Amazon SQS",143],
  ["AWS Step Functions",149],
  ["AWS Budgets",202],
  ["AWS Cost and Usage Report",204],
  ["AWS Cost Explorer",201],
  ["Savings Plans",198],
  ["AWS Batch",69],
  ["Amazon EC2",56],
  ["Amazon EC2 Auto Scaling",61],
  ["AWS Elastic Beanstalk","Elastic Beanstalk","elasticbeanstalk/latest/dg/Welcome.html"],
  ["AWS Outposts","Outposts","outposts/latest/userguide/what-is-outposts.html"],
  ["AWS Serverless Application Repository","Serverless Application Repository","serverlessrepo/latest/devguide/what-is-serverlessrepo.html"],
  ["VMware Cloud on AWS","VMware Cloud on AWS","https://aws.amazon.com/vmware/vmwarecloudonaws/"],
  ["AWS Wavelength","Wavelength","wavelength/latest/developerguide/what-is-wavelength.html"],
  ["Amazon ECR","Elastic Container Registry (ECR)","AmazonECR/latest/userguide/what-is-ecr.html"],
  ["Amazon ECS",150],
  ["Amazon ECS Anywhere","ECS Anywhere","AmazonECS/latest/developerguide/ecs-anywhere.html"],
  ["Amazon EKS",151],
  ["Amazon EKS Anywhere","EKS Anywhere","https://aws.amazon.com/eks/eks-anywhere/"],
  ["Amazon EKS Distro","EKS Distro","https://aws.amazon.com/eks/eks-distro/"],
  ["Amazon Aurora",103],
  ["Amazon Aurora Serverless",105],
  ["Amazon DocumentDB","DocumentDB","documentdb/latest/developerguide/what-is.html"],
  ["Amazon DynamoDB",112],
  ["Amazon ElastiCache",124],
  ["Amazon Keyspaces","Keyspaces","keyspaces/latest/devguide/what-is-keyspaces.html"],
  ["Amazon Neptune",125],
  ["Amazon RDS",99],
  ["AWS X-Ray",179],
  ["AWS Amplify","Amplify","amplify/latest/userguide/welcome.html"],
  ["Amazon API Gateway",142],
  ["AWS Device Farm","Device Farm","devicefarm/latest/developerguide/welcome.html"],
  ["Amazon Comprehend","Comprehend","comprehend/latest/dg/what-is.html"],
  ["Amazon Lex","Lex","lexv2/latest/dg/what-is.html"],
  ["Amazon Polly","Polly","polly/latest/dg/what-is.html"],
  ["Amazon Rekognition","Rekognition","rekognition/latest/dg/what-is.html"],
  ["Amazon SageMaker AI","SageMaker AI","sagemaker/latest/dg/whatis.html"],
  ["Amazon Textract","Textract","textract/latest/dg/what-is.html"],
  ["Amazon Transcribe","Transcribe","transcribe/latest/dg/what-is.html"],
  ["Amazon Translate","Translate","translate/latest/dg/what-is.html"],
  ["AWS Auto Scaling","AWS Auto Scaling","https://aws.amazon.com/autoscaling/"],
  ["AWS CLI","AWS CLI","cli/latest/userguide/cli-chap-welcome.html"],
  ["AWS CloudFormation",12],
  ["AWS CloudTrail",175],
  ["Amazon CloudWatch",176],
  ["AWS Compute Optimizer",200],
  ["AWS Config",178],
  ["AWS Control Tower",27],
  ["AWS Health Dashboard","AWS Health Dashboard","health/latest/ug/what-is-aws-health.html"],
  ["AWS License Manager","License Manager","license-manager/latest/userguide/license-manager.html"],
  ["Amazon Managed Grafana","Managed Grafana","grafana/latest/userguide/what-is-Amazon-Managed-Service-Grafana.html"],
  ["Amazon Managed Service for Prometheus","Managed Service for Prometheus","prometheus/latest/userguide/what-is-Amazon-Managed-Service-Prometheus.html"],
  ["AWS Management Console","AWS Management Console","awsconsolehelpdocs/latest/gsg/what-is.html"],
  ["AWS Organizations",23],
  ["AWS Proton","AWS Proton","proton/latest/userguide/proton-end-of-support.html"],
  ["AWS Service Catalog","Service Catalog","servicecatalog/latest/adminguide/introduction.html"],
  ["AWS Systems Manager",68],
  ["AWS Well-Architected Tool",13],
  ["Amazon Kinesis Video Streams","Kinesis Video Streams","kinesisvideostreams/latest/dg/what-is-kinesis-video.html"],
  ["AWS Application Discovery Service","Application Discovery Service","application-discovery/latest/userguide/application-discovery-service-availability-change.html"],
  ["AWS Application Migration Service",195],
  ["AWS DataSync",191],
  ["AWS DMS",193],
  ["AWS Snow Family","Snow Family","snowball/latest/developer-guide/snowball-edge-availability-change.html"],
  ["AWS Transfer Family",192],
  ["AWS Client VPN",187],
  ["Amazon CloudFront",136],
  ["AWS Direct Connect",186],
  ["Elastic Load Balancing (ELB)",126],
  ["AWS Global Accelerator",139],
  ["AWS PrivateLink",184],
  ["Amazon Route 53",131],
  ["AWS Site-to-Site VPN",185],
  ["AWS Transit Gateway",183],
  ["Amazon VPC",42],
  ["AWS Artifact","AWS Artifact","artifact/latest/ug/what-is-aws-artifact.html"],
  ["AWS Certificate Manager (ACM)",32],
  ["AWS CloudHSM","CloudHSM","cloudhsm/latest/userguide/introduction.html"],
  ["Amazon Cognito",41],
  ["Amazon Detective","Detective","detective/latest/userguide/what-is-detective.html"],
  ["AWS Directory Service","Directory Service","directoryservice/latest/admin-guide/what_is.html"],
  ["AWS Firewall Manager","Firewall Manager","waf/latest/developerguide/fms-chapter.html"],
  ["Amazon GuardDuty",37],
  ["AWS IAM Identity Center",22],
  ["Amazon Inspector",39],
  ["AWS KMS",29],
  ["Amazon Macie",38],
  ["AWS Network Firewall",54],
  ["AWS Resource Access Manager (AWS RAM)","Resource Access Manager (RAM)","ram/latest/userguide/what-is.html"],
  ["AWS Secrets Manager",33],
  ["AWS Security Hub",40],
  ["AWS Shield",36],
  ["AWS WAF",35],
  ["IAM",14],
  ["AWS Fargate",152],
  ["AWS Lambda",140],
  ["AWS Backup",173],
  ["Amazon EBS",84],
  ["Amazon EFS",91],
  ["Amazon FSx (for all types)",94],
  ["Amazon S3",70],
  ["Amazon S3 Glacier",76],
  ["AWS Storage Gateway",189],
]

const examWeights=[30,26,24,20]
const pillarReview=[
 ['Operational excellence','How will staff know a new release broke registration?','Watch successful registrations and errors during a small rollout. Agree on a rollback threshold before the release. Name the person who can stop it.',180],
 ['Security','Can a student download someone else’s transcript?','Check ownership on each request. Restrict the application role to the files it needs. Test with two student accounts and confirm that cross-student requests fail.',16],
 ['Reliability','Can a student safely retry after a lost confirmation?','Send the same registration twice, then simulate a lost Availability Zone. Check that one seat was taken and measure how soon registration works again.',168],
 ['Performance efficiency','Why does the course list slow down at opening time?','Measure the slowest requests and trace their database queries. Test an index under the same load. Compare read time and the extra work on writes.',111],
 ['Cost optimization','Should the college commit to peak capacity for a year?','Plot hourly demand across a semester. Price a commitment for the steady portion and flexible capacity for the short enrollment rush. Include idle hours.',198],
 ['Sustainability','Can the portal use less compute per completed registration?','Compare equal workloads on the same instance type. Cutting 20 instance-hours to 15 for 1,000 successes saves 25% per success. Include work spent on retries. This measures resource use. Estimating emissions requires additional data.',200]
]

function referenceURL(path){
 return path.startsWith('https://')?path:'https://docs.aws.amazon.com/'+path
}
function topicURL(id){return referenceURL(topicReferences[id][1])}
function sourceLink(url,label){
 return `<a class="textlink" href="${url}" target="_blank" rel="noreferrer">${safe(label)} ↗</a>`
}
function primaryLink(id){
 const url=topicURL(id)
 const publisher=url.includes('postgresql.org/')?'PostgreSQL':url.includes('apache.org/')?'Apache Flink':'AWS'
 return sourceLink(url,publisher+' · '+topicReferences[id][2])
}
const additionalSources={
 18:[['How IMDSv2 sessions work','AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html']],
 150:[['Container basics','https://aws.amazon.com/what-is/containerization/']],
 68:[['Session logging and exceptions','systems-manager/latest/userguide/session-manager-logging.html']],
 81:[['How to retry and complete uploads','AmazonS3/latest/userguide/mpuoverview.html']],
 107:[['How connections are reused','AmazonRDS/latest/UserGuide/rds-proxy.howitworks.html']],
 139:[['Regional traffic dials','global-accelerator/latest/dg/about-endpoint-groups-traffic-dial.html'],['Endpoint weights','global-accelerator/latest/dg/about-endpoints-endpoint-weights.html']]
}
function lessonSource(l){
 return `<details class="lesson-source"><summary>Check the source</summary>
 <p>${primaryLink(l.id)}</p>
 ${(additionalSources[l.id]||[]).map(([label,path])=>`<p>${sourceLink(referenceURL(path),label)}</p>`).join('')}
 ${l.id===140?`<p>A form that waits days for a signature can save progress between steps. An asynchronous durable execution can last up to a year. A single invocation still has a timeout.</p>
 <p>${sourceLink('https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html','Lambda quotas')} · ${sourceLink('https://docs.aws.amazon.com/lambda/latest/dg/lambda-functions-chapter.html','Durable workflows')}</p>`:''}
 <a class="textlink small" href="#guide/sources">Sources &amp; exam coverage</a></details>`
}
function scopeEntry([name,destination,path]){
 if(typeof destination==='number'){
  const l=lessons[destination]
  return `<p class="scope-entry"><b>${safe(name)}</b><br><a class="textlink" href="#lesson/${l.id}">Lesson ${l.c+1}.${l.n+1} · ${safe(l.title)}</a></p>`
 }
 const entry=comparisonGuides.find(g=>g.title===destination)
 return `<p class="scope-entry"><b>${safe(name)}</b> <a class="textlink" href="${comparisonRoute(entry)}">Try the comparison →</a><br>${safe(entry.intro)}<br>${sourceLink(referenceURL(path),'AWS reference for '+name)}</p>`
}
function sourceReviewPage(){
 const ordered=examServices.slice().sort(([a],[b])=>a.localeCompare(b))
 const short=ordered.filter(([,d])=>typeof d==='string')
 const full=ordered.filter(([,d])=>typeof d==='number')
 return `<div class="explain source-review">
 <a class="textlink row" href="#guide">${icon('left')} Study guide</a>
 <h1>Sources &amp; exam coverage</h1>
 <p class="lead">Start with a decision you can explain. Use the references below when a limit, name or service choice in the book looks different.</p>
 <p class="small">Reviewed 21 December 2026 · SAA-C03 guide version 1.1 · ${sourceLink(guide+'/saa-03-revisions.html','Revision history')}</p>
 <details><summary>How the exam works</summary>
 <p>You have 130 minutes for 65 questions. AWS counts 50 and mixes in 15 unmarked trial questions. Answer every question. There is no penalty for guessing.</p>
 <p>Passing requires 720 on a scale from 100 to 1,000. AWS combines performance across domains. There is no separate pass mark for each one. A 72% practice result cannot tell you whether you would pass.</p>
 <p>AWS describes a candidate with at least a year of hands-on design experience. Use these lessons to prepare for labs, then test yourself with unfamiliar scenarios.</p>
 <p>${sourceLink(guide+'/solutions-architect-associate-03.html','Exam guide')} · ${sourceLink('https://aws.amazon.com/certification/certified-solutions-architect-associate/','Exam format')}</p></details>
 <details><summary>Changes to older reading · ${updates.length} notes</summary>${updates.map((_,i)=>updateBox(i)).join('')}</details>
 <h2 class="section">Exam tasks</h2>
 <a class="btn" href="#guide/objectives">Review all 82 skill prompts →</a>
 <p>Each percentage is the share of scored content. Open a domain to find the workshop for each task. The <a class="textlink" href="#progress">progress page</a> lists its individual lessons.</p>
 ${domains.map((name,i)=>`<details><summary>${i+1}. ${name} · ${examWeights[i]}%</summary>
 <p>${sourceLink(guide+'/solutions-architect-associate-03-domain'+(i+1)+'.html','AWS objectives for domain '+(i+1))}</p>
 ${Object.entries(tasks).filter(([k])=>Number(k[0])===i+1).map(([k,t])=>`<h3 class="section">${safe(t)}</h3><a class="textlink" href="#guide/objectives/${k}">Try the ${objectiveGroup(k).length} skill prompts →</a>${taskLink(k)}`).join('')}
 ${i>=2?'<p>For tasks 3.3 and 4.3, compare the performance and cost of keeping or changing database engines. <a class="textlink" href="#lesson/194">Review schema conversion</a>.</p>':''}</details>`).join('')}
 <h2 class="section">Review the registration portal</h2>
 <p>The ${sourceLink(topicURL(13),'AWS Well-Architected Framework')} gives you six ways to review a design. Try answering each question before opening it.</p>
 ${pillarReview.map(([name,q,answer,id])=>`<details class="pillar"><summary>${name}<small>${q}</small></summary><p>${answer}</p><a class="textlink" href="#lesson/${id}">Review ${safe(lessons[id].title)}</a></details>`).join('')}
 <p><b>Make a trade-off.</b> A second zone costs more and uses more resources. Keep enough capacity to survive a failure during registration. Test scaling down outside that window against the recovery target.</p>
 <details><summary>Follow a registration request through a second design</summary>
 <p>A student signs in through <a class="textlink" href="#lesson/41">Cognito</a>. Their browser sends a token to <a class="textlink" href="#lesson/142">API Gateway</a>. After validation, <a class="textlink" href="#lesson/140">Lambda</a> checks which student can register. A <a class="textlink" href="#lesson/119">conditional write</a> claims a seat only if it is still free.</p>
 <p><b>Two students pick the same seat. Which step prevents a double booking?</b></p>
 <details><summary>Check your reasoning</summary><p>Both students can be signed in. Only one write can change that seat from free to claimed in a single Region. A separate check followed by an unconditional write could let both students see the free seat. If several records must change together, examine <a class="textlink" href="#lesson/120">transactions</a>.</p></details>
 <p>Compare this example with the ${sourceLink('https://docs.aws.amazon.com/wellarchitected/latest/serverless-applications-lens/web-application.html','AWS serverless web application')} and explore other designs in the ${sourceLink('https://aws.amazon.com/architecture/','AWS Architecture Center')}.</p></details>
 <p class="small">Explore ${sourceLink('https://aws.amazon.com/architecture/','AWS Architecture Center diagrams')} for new design briefs. Trace the network path using the ${sourceLink('https://aws.amazon.com/vpc/faqs/','Amazon VPC FAQ')}.</p>
 <h2 class="section">Find an exam service</h2>
 <p>The ${sourceLink(guide+'/saa-03-in-scope-services.html','AWS service list')} names ${ordered.length} distinct services and features. AWS describes it as a guide and may test other topics. Each additional comparison has a worked example and a question about a changed requirement.</p>
 <details><summary>${full.length} names linked to lessons</summary>${full.map(scopeEntry).join('')}</details>
 <details><summary>${short.length} names with worked comparisons</summary>${short.map(scopeEntry).join('')}<a class="btn" href="#guide/compare">Browse all comparisons</a></details>
 <h2 class="section">Lesson references</h2>
 <p>Each link covers the named concept. AWS documentation supplies most references. PostgreSQL and Apache Flink explain engine behavior. The examples use illustrative numbers. Check current prices, quotas and regional support before a lab.</p>
 ${chapters.map((ch,i)=>`<details><summary>${i+1}. ${safe(ch.title)}</summary>${ch.items.map(l=>`<p class="topic-entry"><a href="#lesson/${l.id}"><b>${i+1}.${l.n+1} · ${safe(l.title)}</b></a><br>${primaryLink(l.id)}</p>`).join('')}</details>`).join('')}
 </div>`
}
