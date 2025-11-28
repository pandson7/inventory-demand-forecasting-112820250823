# Technical Design Document

## Architecture Overview

The Inventory Demand Forecasting MVP follows a serverless architecture using AWS services to provide scalable, cost-effective demand prediction and inventory optimization for electronics retail stores.

## System Architecture

### High-Level Architecture
```
Frontend (React) → API Gateway → Lambda Functions → DynamoDB
                                      ↓
                              Amazon Bedrock (Claude 4)
                                      ↓
                              S3 (Data Storage)
```

### Core Components

#### 1. Frontend Application
- **Technology**: React.js hosted locally
- **Purpose**: User interface for data upload, visualization, and management
- **Key Features**:
  - File upload interface for historical data
  - Dashboard with charts and metrics
  - Product management forms
  - Forecast results display

#### 2. API Gateway
- **Service**: Amazon API Gateway (REST API)
- **Purpose**: Centralized API management and routing
- **Endpoints**:
  - `/products` - Product CRUD operations
  - `/upload` - Historical data upload
  - `/forecast` - Demand forecasting requests
  - `/inventory` - Inventory optimization
  - `/dashboard` - Dashboard data retrieval

#### 3. Lambda Functions
- **Runtime**: Node.js 18.x
- **Functions**:
  - `uploadHandler` - Process historical data uploads
  - `forecastHandler` - Generate demand predictions using Bedrock
  - `inventoryHandler` - Calculate inventory recommendations
  - `productHandler` - Manage product information
  - `dashboardHandler` - Aggregate dashboard metrics

#### 4. Data Storage
- **Primary Database**: Amazon DynamoDB
- **Tables**:
  - `Products` - Product information and metadata
  - `SalesHistory` - Historical sales transactions
  - `Forecasts` - Generated demand predictions
  - `InventoryRecommendations` - Optimization results
- **File Storage**: Amazon S3
  - Raw uploaded files
  - Generated reports
  - Temporary processing files

#### 5. AI/ML Services
- **Service**: Amazon Bedrock with Claude 4
- **Purpose**: 
  - Analyze historical sales patterns
  - Generate demand forecasts
  - Provide inventory optimization recommendations
  - Natural language insights and explanations

## Data Models

### DynamoDB Table Schemas

#### Products Table
```json
{
  "productId": "string (PK)",
  "sku": "string",
  "name": "string",
  "category": "string",
  "price": "number",
  "leadTime": "number",
  "safetyStock": "number",
  "createdAt": "string",
  "updatedAt": "string"
}
```

#### SalesHistory Table
```json
{
  "recordId": "string (PK)",
  "productId": "string (GSI)",
  "date": "string",
  "quantity": "number",
  "revenue": "number",
  "uploadBatch": "string",
  "createdAt": "string"
}
```

#### Forecasts Table
```json
{
  "forecastId": "string (PK)",
  "productId": "string (GSI)",
  "forecastDate": "string",
  "predictedDemand": "number",
  "confidenceInterval": "object",
  "generatedAt": "string",
  "validUntil": "string"
}
```

## API Design

### REST Endpoints

#### Product Management
- `GET /products` - List all products
- `POST /products` - Create new product
- `PUT /products/{id}` - Update product
- `DELETE /products/{id}` - Delete product

#### Data Upload
- `POST /upload` - Upload historical sales data
- `GET /upload/status/{batchId}` - Check upload status

#### Forecasting
- `POST /forecast` - Generate demand forecast
- `GET /forecast/{productId}` - Get product forecast
- `GET /forecast/batch/{batchId}` - Get batch forecast results

#### Inventory Optimization
- `POST /inventory/optimize` - Generate inventory recommendations
- `GET /inventory/recommendations` - Get current recommendations

#### Dashboard
- `GET /dashboard/metrics` - Get key performance metrics
- `GET /dashboard/charts` - Get chart data

## Processing Workflows

### Data Upload Workflow
1. User uploads CSV file via React frontend
2. API Gateway routes to uploadHandler Lambda
3. Lambda validates file format and data integrity
4. Valid records stored in DynamoDB SalesHistory table
5. Invalid records logged with error details
6. Upload status returned to frontend

### Demand Forecasting Workflow
1. User requests forecast via frontend
2. API Gateway routes to forecastHandler Lambda
3. Lambda retrieves historical sales data from DynamoDB
4. Data formatted and sent to Bedrock Claude 4 for analysis
5. Bedrock generates demand predictions with confidence intervals
6. Results stored in Forecasts table
7. Predictions returned to frontend for display

### Inventory Optimization Workflow
1. System retrieves current forecasts and inventory levels
2. inventoryHandler Lambda calculates reorder quantities
3. Bedrock analyzes patterns and provides optimization insights
4. Recommendations stored in InventoryRecommendations table
5. Results formatted and returned to frontend

## Security Considerations

### Data Protection
- All API communications use HTTPS
- DynamoDB encryption at rest enabled
- S3 bucket encryption enabled
- Lambda environment variables encrypted

### Access Control
- API Gateway request validation
- Lambda function IAM roles with minimal permissions
- DynamoDB fine-grained access control

## Performance Optimization

### Caching Strategy
- API Gateway response caching for static data
- Lambda function warm-up for frequently used functions
- DynamoDB DAX for read-heavy operations

### Scalability Measures
- Lambda auto-scaling based on demand
- DynamoDB on-demand billing for variable workloads
- S3 for unlimited file storage capacity

## Monitoring and Logging

### CloudWatch Integration
- Lambda function metrics and logs
- API Gateway access logs and metrics
- DynamoDB performance metrics
- Custom business metrics dashboard

### Error Handling
- Comprehensive error logging in CloudWatch
- User-friendly error messages in frontend
- Automatic retry mechanisms for transient failures

## Deployment Architecture

### Infrastructure as Code
- AWS CDK for infrastructure deployment
- Separate stacks for different environments
- Automated resource provisioning and configuration

### Environment Management
- Development environment for testing
- Production environment for live operations
- Configuration management through CDK parameters
