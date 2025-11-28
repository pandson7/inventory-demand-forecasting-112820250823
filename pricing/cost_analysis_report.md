# Inventory Demand Forecasting Solution Cost Analysis Estimate Report

## Service Overview

Inventory Demand Forecasting Solution is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- US East (N. Virginia) region for all resources
- Claude 3.5 Haiku model for cost-effective AI processing
- DynamoDB On-Demand billing for variable workloads
- Lambda functions with 512MB memory allocation
- API Gateway REST API for backend services
- S3 Standard storage for file uploads and reports
- Moderate usage patterns for MVP deployment
- No reserved instances or savings plans applied
- Free tier benefits included where applicable

## Limitations and Exclusions

- Data transfer costs between regions
- CloudWatch monitoring and logging costs
- Development and testing environment costs
- Custom domain and SSL certificate costs
- Third-party integrations and external APIs
- Backup and disaster recovery additional costs
- Support plan costs
- Training and onboarding costs

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| Amazon Bedrock Foundation Models (Claude 3.5 Haiku) | Input Tokens | 1,000,000 input tokens | $0.80 | No free tier for Bedrock foundation models |
| Amazon Bedrock Foundation Models (Claude 3.5 Haiku) | Output Tokens | 1,000,000 output tokens | $4.00 | No free tier for Bedrock foundation models |
| AWS Lambda | Requests | 1,000,000 requests | $0.20 | First 12 months: 1M requests/month and 400,000 GB-seconds/month free |
| AWS Lambda | Compute | GB-second | $0.0000166667 | First 12 months: 1M requests/month and 400,000 GB-seconds/month free |
| Amazon DynamoDB | Read Requests | 1,000,000 read request read requests | $0.125 | 25GB storage, 25 RCU, 25 WCU free tier available |
| Amazon DynamoDB | Write Requests | 1,000,000 write request write requests | $0.625 | 25GB storage, 25 RCU, 25 WCU free tier available |
| Amazon DynamoDB | Storage | GB-month (beyond 25GB free) | $0.25 | 25GB storage, 25 RCU, 25 WCU free tier available |
| Amazon API Gateway | Api Requests | 1,000,000 requests (first 333M) | $3.50 | No free tier for API Gateway |
| Amazon S3 | Storage | GB-month Standard storage | $0.023 | First 12 months: 5GB Standard storage free |
| Amazon S3 | Requests | 1,000 PUT requests, $0.05 per 1,000 GET requests | $0.40 | First 12 months: 5GB Standard storage free |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| Amazon Bedrock Foundation Models (Claude 3.5 Haiku) | Processing 500K input tokens and 250K output tokens monthly for demand forecasting (Input Tokens: 500,000 tokens, Output Tokens: 250,000 tokens) | $0.80/1M × 0.5M input tokens + $4.00/1M × 0.25M output tokens = $0.40 + $1.00 = $1.40/month | $2.80 |
| AWS Lambda | 6,000 requests per month with 512MB memory, 2-second average duration (Requests: 6,000 requests, Compute: 6,000 requests × 2s × 0.5GB = 6,000 GB-seconds) | Within free tier limits - $0.00/month | $0.38 |
| Amazon DynamoDB | 50,000 read requests and 10,000 write requests monthly, 5GB storage (Read Requests: 50,000 read request units, Write Requests: 10,000 write request units, Storage: 5GB (within free tier)) | $0.125/1M × 0.05M reads + $0.625/1M × 0.01M writes + $0.00 storage = $0.0063 + $0.0063 + $0.00 = $0.01/month | $2.31 |
| Amazon API Gateway | 10,000 REST API requests per month (Api Requests: 10,000 requests) | $3.50/1M × 0.01M requests = $0.035/month | $0.035 |
| Amazon S3 | 10GB storage for uploaded files and generated reports (Storage: 10GB, Put Requests: 100 requests, Get Requests: 500 requests) | $0.023 × (10GB - 5GB free) + $0.40/1K × 0.1K PUT + $0.05/1K × 0.5K GET = $0.115 + $0.04 + $0.025 = $0.18/month | $0.23 |
| **Total** | **All services** | **Sum of all calculations** | **$5.76/month** |

### Free Tier

Free tier information by service:
- **Amazon Bedrock Foundation Models (Claude 3.5 Haiku)**: No free tier for Bedrock foundation models
- **AWS Lambda**: First 12 months: 1M requests/month and 400,000 GB-seconds/month free
- **Amazon DynamoDB**: 25GB storage, 25 RCU, 25 WCU free tier available
- **Amazon API Gateway**: No free tier for API Gateway
- **Amazon S3**: First 12 months: 5GB Standard storage free

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| Amazon Bedrock Foundation Models (Claude 3.5 Haiku) | $1/month | $2/month | $5/month |
| AWS Lambda | $0/month | $0/month | $0/month |
| Amazon DynamoDB | $1/month | $2/month | $4/month |
| Amazon API Gateway | $0/month | $0/month | $0/month |
| Amazon S3 | $0/month | $0/month | $0/month |

### Key Cost Factors

- **Amazon Bedrock Foundation Models (Claude 3.5 Haiku)**: Processing 500K input tokens and 250K output tokens monthly for demand forecasting
- **AWS Lambda**: 6,000 requests per month with 512MB memory, 2-second average duration
- **Amazon DynamoDB**: 50,000 read requests and 10,000 write requests monthly, 5GB storage
- **Amazon API Gateway**: 10,000 REST API requests per month
- **Amazon S3**: 10GB storage for uploaded files and generated reports

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Base monthly cost calculation:

| Service | Monthly Cost |
|---------|-------------|
| Amazon Bedrock Foundation Models (Claude 3.5 Haiku) | $2.80 |
| AWS Lambda | $0.38 |
| Amazon DynamoDB | $2.31 |
| Amazon API Gateway | $0.04 |
| Amazon S3 | $0.23 |
| **Total Monthly Cost** | **$5** |

| Growth Pattern | Month 1 | Month 3 | Month 6 | Month 12 |
|---------------|---------|---------|---------|----------|
| Steady | $5/mo | $5/mo | $5/mo | $5/mo |
| Moderate | $5/mo | $6/mo | $7/mo | $9/mo |
| Rapid | $5/mo | $6/mo | $9/mo | $16/mo |

* Steady: No monthly growth (1.0x)
* Moderate: 5% monthly growth (1.05x)
* Rapid: 10% monthly growth (1.1x)

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs between regions
- CloudWatch monitoring and logging costs
- Development and testing environment costs
- Custom domain and SSL certificate costs
- Third-party integrations and external APIs
- Backup and disaster recovery additional costs
- Support plan costs
- Training and onboarding costs

### Recommendations

#### Immediate Actions

- Use Claude 3.5 Haiku for cost-effective AI processing instead of more expensive models
- Implement DynamoDB On-Demand billing to avoid over-provisioning
- Optimize Lambda function memory allocation based on actual usage patterns
- Use S3 Intelligent Tiering for automatic cost optimization of stored data
- Implement API Gateway caching to reduce backend Lambda invocations
#### Best Practices

- Monitor token usage in Bedrock and optimize prompt engineering
- Set up CloudWatch alarms for cost monitoring and budget alerts
- Consider Reserved Instances for predictable Lambda workloads after MVP validation
- Implement data lifecycle policies for S3 to automatically transition to cheaper storage classes
- Use DynamoDB DAX for read-heavy workloads to reduce request costs
- Implement proper error handling to avoid unnecessary API calls and token usage



## Cost Optimization Recommendations

### Immediate Actions

- Use Claude 3.5 Haiku for cost-effective AI processing instead of more expensive models
- Implement DynamoDB On-Demand billing to avoid over-provisioning
- Optimize Lambda function memory allocation based on actual usage patterns

### Best Practices

- Monitor token usage in Bedrock and optimize prompt engineering
- Set up CloudWatch alarms for cost monitoring and budget alerts
- Consider Reserved Instances for predictable Lambda workloads after MVP validation

## Conclusion

By following the recommendations in this report, you can optimize your Inventory Demand Forecasting Solution costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
