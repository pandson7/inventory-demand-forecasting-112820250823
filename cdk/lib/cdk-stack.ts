import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class InventoryForecastingStack112820250823 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // S3 Bucket for file storage
    const dataBucket = new s3.Bucket(this, 'DataBucket112820250823', {
      bucketName: `inventory-forecasting-data-112820250823`,
      encryption: s3.BucketEncryption.S3_MANAGED,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.POST, s3.HttpMethods.PUT],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // DynamoDB Tables
    const productsTable = new dynamodb.Table(this, 'ProductsTable112820250823', {
      tableName: 'Products112820250823',
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const salesHistoryTable = new dynamodb.Table(this, 'SalesHistoryTable112820250823', {
      tableName: 'SalesHistory112820250823',
      partitionKey: { name: 'recordId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    salesHistoryTable.addGlobalSecondaryIndex({
      indexName: 'ProductIdIndex',
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    const forecastsTable = new dynamodb.Table(this, 'ForecastsTable112820250823', {
      tableName: 'Forecasts112820250823',
      partitionKey: { name: 'forecastId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    forecastsTable.addGlobalSecondaryIndex({
      indexName: 'ProductIdIndex',
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    const inventoryRecommendationsTable = new dynamodb.Table(this, 'InventoryRecommendationsTable112820250823', {
      tableName: 'InventoryRecommendations112820250823',
      partitionKey: { name: 'recommendationId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // IAM Role for Lambda functions
    const lambdaRole = new iam.Role(this, 'LambdaRole112820250823', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'dynamodb:GetItem',
                'dynamodb:PutItem',
                'dynamodb:UpdateItem',
                'dynamodb:DeleteItem',
                'dynamodb:Query',
                'dynamodb:Scan',
              ],
              resources: [
                productsTable.tableArn,
                salesHistoryTable.tableArn,
                forecastsTable.tableArn,
                inventoryRecommendationsTable.tableArn,
                `${salesHistoryTable.tableArn}/index/*`,
                `${forecastsTable.tableArn}/index/*`,
              ],
            }),
          ],
        }),
        S3Access: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                's3:GetObject',
                's3:PutObject',
                's3:DeleteObject',
              ],
              resources: [`${dataBucket.bucketArn}/*`],
            }),
          ],
        }),
        BedrockAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'bedrock:InvokeModel',
              ],
              resources: [
                'arn:aws:bedrock:*::foundation-model/anthropic.claude-sonnet-4-20250514-v1:0',
                'arn:aws:bedrock:*:*:inference-profile/global.anthropic.claude-sonnet-4-20250514-v1:0',
              ],
            }),
          ],
        }),
      },
    });

    // Lambda Functions
    const uploadHandler = new lambda.Function(this, 'UploadHandler112820250823', {
      functionName: 'uploadHandler112820250823',
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const { randomUUID } = require('crypto');

const dynamodb = new DynamoDBClient({});
const s3 = new S3Client({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const body = JSON.parse(event.body);
    const { fileName, fileContent } = body;

    // Parse CSV content
    const lines = fileContent.split('\\n').filter(line => line.trim());
    const headers_csv = lines[0].split(',');
    const records = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length >= 4) {
        const recordId = randomUUID();
        const record = {
          recordId: { S: recordId },
          productId: { S: values[0] || '' },
          date: { S: values[1] || '' },
          quantity: { N: values[2] || '0' },
          revenue: { N: values[3] || '0' },
          uploadBatch: { S: fileName },
          createdAt: { S: new Date().toISOString() }
        };

        await dynamodb.send(new PutItemCommand({
          TableName: 'SalesHistory112820250823',
          Item: record
        }));

        records.push(record);
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        message: 'Data uploaded successfully',
        recordsProcessed: records.length
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to process upload' })
    };
  }
};
      `),
      role: lambdaRole,
      timeout: cdk.Duration.minutes(5),
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
        SALES_HISTORY_TABLE: salesHistoryTable.tableName,
        FORECASTS_TABLE: forecastsTable.tableName,
        INVENTORY_RECOMMENDATIONS_TABLE: inventoryRecommendationsTable.tableName,
        DATA_BUCKET: dataBucket.bucketName,
      },
    });

    const productHandler = new lambda.Function(this, 'ProductHandler112820250823', {
      functionName: 'productHandler112820250823',
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient, GetItemCommand, PutItemCommand, UpdateItemCommand, DeleteItemCommand, ScanCommand } = require('@aws-sdk/client-dynamodb');
const { randomUUID } = require('crypto');

const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const method = event.httpMethod;
    const pathParameters = event.pathParameters || {};

    switch (method) {
      case 'GET':
        if (pathParameters.id) {
          const result = await dynamodb.send(new GetItemCommand({
            TableName: 'Products112820250823',
            Key: { productId: { S: pathParameters.id } }
          }));
          return {
            statusCode: 200,
            headers,
            body: JSON.stringify(result.Item ? unmarshall(result.Item) : null)
          };
        } else {
          const result = await dynamodb.send(new ScanCommand({
            TableName: 'Products112820250823'
          }));
          return {
            statusCode: 200,
            headers,
            body: JSON.stringify(result.Items.map(item => unmarshall(item)))
          };
        }

      case 'POST':
        const createData = JSON.parse(event.body);
        const productId = randomUUID();
        const product = {
          productId: { S: productId },
          sku: { S: createData.sku },
          name: { S: createData.name },
          category: { S: createData.category },
          price: { N: createData.price.toString() },
          leadTime: { N: createData.leadTime.toString() },
          safetyStock: { N: createData.safetyStock.toString() },
          createdAt: { S: new Date().toISOString() },
          updatedAt: { S: new Date().toISOString() }
        };

        await dynamodb.send(new PutItemCommand({
          TableName: 'Products112820250823',
          Item: product
        }));

        return {
          statusCode: 201,
          headers,
          body: JSON.stringify({ productId, ...createData })
        };

      default:
        return {
          statusCode: 405,
          headers,
          body: JSON.stringify({ error: 'Method not allowed' })
        };
    }
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};

function unmarshall(item) {
  const result = {};
  for (const [key, value] of Object.entries(item)) {
    if (value.S) result[key] = value.S;
    else if (value.N) result[key] = parseFloat(value.N);
    else if (value.BOOL) result[key] = value.BOOL;
  }
  return result;
}
      `),
      role: lambdaRole,
      timeout: cdk.Duration.minutes(2),
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
      },
    });

    // API Gateway
    const api = new apigateway.RestApi(this, 'InventoryForecastingApi112820250823', {
      restApiName: 'InventoryForecastingApi112820250823',
      description: 'API for Inventory Demand Forecasting',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      },
    });

    // API Resources and Methods
    const uploadResource = api.root.addResource('upload');
    uploadResource.addMethod('POST', new apigateway.LambdaIntegration(uploadHandler));

    const productsResource = api.root.addResource('products');
    productsResource.addMethod('GET', new apigateway.LambdaIntegration(productHandler));
    productsResource.addMethod('POST', new apigateway.LambdaIntegration(productHandler));

    const productResource = productsResource.addResource('{id}');
    productResource.addMethod('GET', new apigateway.LambdaIntegration(productHandler));

    // Forecast Handler
    const forecastHandler = new lambda.Function(this, 'ForecastHandler112820250823', {
      functionName: 'forecastHandler112820250823',
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient, QueryCommand, PutItemCommand, ScanCommand } = require('@aws-sdk/client-dynamodb');
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
const { randomUUID } = require('crypto');

const dynamodb = new DynamoDBClient({});
const bedrock = new BedrockRuntimeClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const body = JSON.parse(event.body);
    const { productId } = body;

    // Get historical sales data
    const salesData = await dynamodb.send(new QueryCommand({
      TableName: 'SalesHistory112820250823',
      IndexName: 'ProductIdIndex',
      KeyConditionExpression: 'productId = :productId',
      ExpressionAttributeValues: {
        ':productId': { S: productId }
      }
    }));

    if (!salesData.Items || salesData.Items.length === 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Insufficient historical data for forecasting' })
      };
    }

    // Prepare data for Bedrock
    const salesHistory = salesData.Items.map(item => ({
      date: item.date.S,
      quantity: parseFloat(item.quantity.N),
      revenue: parseFloat(item.revenue.N)
    }));

    const prompt = \`Analyze the following sales data and provide a 30-day demand forecast:

Sales History:
\${JSON.stringify(salesHistory, null, 2)}

Please provide:
1. Predicted daily demand for the next 30 days
2. Confidence intervals (low, high)
3. Key trends and patterns identified
4. Recommendations for inventory planning

Format the response as JSON with the following structure:
{
  "forecast": [
    {"day": 1, "predictedDemand": number, "confidenceLow": number, "confidenceHigh": number},
    ...
  ],
  "trends": "string",
  "recommendations": "string"
}\`;

    const bedrockParams = {
      modelId: 'global.anthropic.claude-sonnet-4-20250514-v1:0',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 4000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    };

    const bedrockResponse = await bedrock.send(new InvokeModelCommand(bedrockParams));
    const responseBody = JSON.parse(new TextDecoder().decode(bedrockResponse.body));
    
    let forecastData;
    try {
      forecastData = JSON.parse(responseBody.content[0].text);
    } catch (parseError) {
      // Fallback if JSON parsing fails
      forecastData = {
        forecast: Array.from({length: 30}, (_, i) => ({
          day: i + 1,
          predictedDemand: Math.max(1, Math.round(salesHistory.reduce((sum, s) => sum + s.quantity, 0) / salesHistory.length)),
          confidenceLow: 1,
          confidenceHigh: 10
        })),
        trends: "Basic trend analysis based on historical average",
        recommendations: "Maintain current inventory levels based on historical patterns"
      };
    }

    // Store forecast in database
    const forecastId = randomUUID();
    const forecastRecord = {
      forecastId: { S: forecastId },
      productId: { S: productId },
      forecastDate: { S: new Date().toISOString() },
      predictedDemand: { S: JSON.stringify(forecastData.forecast) },
      confidenceInterval: { S: JSON.stringify({ trends: forecastData.trends, recommendations: forecastData.recommendations }) },
      generatedAt: { S: new Date().toISOString() },
      validUntil: { S: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() }
    };

    await dynamodb.send(new PutItemCommand({
      TableName: 'Forecasts112820250823',
      Item: forecastRecord
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        forecastId,
        productId,
        forecast: forecastData.forecast,
        trends: forecastData.trends,
        recommendations: forecastData.recommendations
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to generate forecast' })
    };
  }
};
      `),
      role: lambdaRole,
      timeout: cdk.Duration.minutes(5),
      environment: {
        FORECASTS_TABLE: forecastsTable.tableName,
        SALES_HISTORY_TABLE: salesHistoryTable.tableName,
      },
    });

    // Inventory Handler
    const inventoryHandler = new lambda.Function(this, 'InventoryHandler112820250823', {
      functionName: 'inventoryHandler112820250823',
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient, QueryCommand, PutItemCommand, ScanCommand } = require('@aws-sdk/client-dynamodb');
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
const { randomUUID } = require('crypto');

const dynamodb = new DynamoDBClient({});
const bedrock = new BedrockRuntimeClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const body = JSON.parse(event.body);
    const { productId, currentInventory } = body;

    // Get latest forecast
    const forecastData = await dynamodb.send(new QueryCommand({
      TableName: 'Forecasts112820250823',
      IndexName: 'ProductIdIndex',
      KeyConditionExpression: 'productId = :productId',
      ExpressionAttributeValues: {
        ':productId': { S: productId }
      },
      ScanIndexForward: false,
      Limit: 1
    }));

    if (!forecastData.Items || forecastData.Items.length === 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'No forecast available for this product' })
      };
    }

    const forecast = JSON.parse(forecastData.Items[0].predictedDemand.S);
    const totalDemand = forecast.reduce((sum, day) => sum + day.predictedDemand, 0);
    const avgDailyDemand = totalDemand / 30;

    const prompt = \`Based on the following data, provide inventory optimization recommendations:

Current Inventory: \${currentInventory}
30-day Forecast Total Demand: \${totalDemand}
Average Daily Demand: \${avgDailyDemand.toFixed(2)}

Forecast Details:
\${JSON.stringify(forecast.slice(0, 7), null, 2)}

Please provide:
1. Recommended reorder quantity
2. Reorder point (when to reorder)
3. Safety stock recommendation
4. Risk assessment (stockout probability)
5. Cost optimization suggestions

Format as JSON:
{
  "reorderQuantity": number,
  "reorderPoint": number,
  "safetyStock": number,
  "stockoutRisk": "low|medium|high",
  "recommendations": "string",
  "costOptimization": "string"
}\`;

    const bedrockParams = {
      modelId: 'global.anthropic.claude-sonnet-4-20250514-v1:0',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    };

    const bedrockResponse = await bedrock.send(new InvokeModelCommand(bedrockParams));
    const responseBody = JSON.parse(new TextDecoder().decode(bedrockResponse.body));
    
    let optimizationData;
    try {
      optimizationData = JSON.parse(responseBody.content[0].text);
    } catch (parseError) {
      // Fallback calculation
      const reorderQuantity = Math.ceil(avgDailyDemand * 14); // 2 weeks supply
      optimizationData = {
        reorderQuantity,
        reorderPoint: Math.ceil(avgDailyDemand * 7), // 1 week supply
        safetyStock: Math.ceil(avgDailyDemand * 3), // 3 days safety
        stockoutRisk: currentInventory < avgDailyDemand * 7 ? 'high' : 'low',
        recommendations: 'Maintain inventory levels based on demand patterns',
        costOptimization: 'Consider bulk ordering for cost savings'
      };
    }

    // Store recommendation
    const recommendationId = randomUUID();
    const recommendation = {
      recommendationId: { S: recommendationId },
      productId: { S: productId },
      currentInventory: { N: currentInventory.toString() },
      reorderQuantity: { N: optimizationData.reorderQuantity.toString() },
      reorderPoint: { N: optimizationData.reorderPoint.toString() },
      safetyStock: { N: optimizationData.safetyStock.toString() },
      stockoutRisk: { S: optimizationData.stockoutRisk },
      recommendations: { S: optimizationData.recommendations },
      costOptimization: { S: optimizationData.costOptimization },
      generatedAt: { S: new Date().toISOString() }
    };

    await dynamodb.send(new PutItemCommand({
      TableName: 'InventoryRecommendations112820250823',
      Item: recommendation
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        recommendationId,
        productId,
        currentInventory,
        ...optimizationData
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to generate inventory recommendations' })
    };
  }
};
      `),
      role: lambdaRole,
      timeout: cdk.Duration.minutes(5),
      environment: {
        INVENTORY_RECOMMENDATIONS_TABLE: inventoryRecommendationsTable.tableName,
        FORECASTS_TABLE: forecastsTable.tableName,
      },
    });

    // Dashboard Handler
    const dashboardHandler = new lambda.Function(this, 'DashboardHandler112820250823', {
      functionName: 'dashboardHandler112820250823',
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient, ScanCommand } = require('@aws-sdk/client-dynamodb');

const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    // Get products count
    const productsResult = await dynamodb.send(new ScanCommand({
      TableName: 'Products112820250823',
      Select: 'COUNT'
    }));

    // Get sales history count
    const salesResult = await dynamodb.send(new ScanCommand({
      TableName: 'SalesHistory112820250823',
      Select: 'COUNT'
    }));

    // Get forecasts count
    const forecastsResult = await dynamodb.send(new ScanCommand({
      TableName: 'Forecasts112820250823',
      Select: 'COUNT'
    }));

    // Get recent sales data for charts
    const recentSales = await dynamodb.send(new ScanCommand({
      TableName: 'SalesHistory112820250823',
      Limit: 50
    }));

    const salesData = recentSales.Items.map(item => ({
      date: item.date.S,
      quantity: parseFloat(item.quantity.N),
      revenue: parseFloat(item.revenue.N),
      productId: item.productId.S
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        metrics: {
          totalProducts: productsResult.Count,
          totalSalesRecords: salesResult.Count,
          totalForecasts: forecastsResult.Count,
          lastUpdated: new Date().toISOString()
        },
        chartData: {
          recentSales: salesData
        }
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to fetch dashboard data' })
    };
  }
};
      `),
      role: lambdaRole,
      timeout: cdk.Duration.minutes(2),
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
        SALES_HISTORY_TABLE: salesHistoryTable.tableName,
        FORECASTS_TABLE: forecastsTable.tableName,
      },
    });

    // Add API endpoints for new handlers
    const forecastResource = api.root.addResource('forecast');
    forecastResource.addMethod('POST', new apigateway.LambdaIntegration(forecastHandler));

    const inventoryResource = api.root.addResource('inventory');
    inventoryResource.addMethod('POST', new apigateway.LambdaIntegration(inventoryHandler));

    const dashboardResource = api.root.addResource('dashboard');
    dashboardResource.addMethod('GET', new apigateway.LambdaIntegration(dashboardHandler));

    // Output API Gateway URL
    new cdk.CfnOutput(this, 'ApiGatewayUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'DataBucketName', {
      value: dataBucket.bucketName,
      description: 'S3 Data Bucket Name',
    });
  }
}
