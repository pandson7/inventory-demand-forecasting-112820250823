import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';

export function createForecastHandler(scope: Construct, role: iam.Role, forecastsTable: string, salesHistoryTable: string): lambda.Function {
  return new lambda.Function(scope, 'ForecastHandler112820250823', {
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
    role: role,
    timeout: cdk.Duration.minutes(5),
    environment: {
      FORECASTS_TABLE: forecastsTable,
      SALES_HISTORY_TABLE: salesHistoryTable,
    },
  });
}

export function createInventoryHandler(scope: Construct, role: iam.Role, inventoryTable: string, forecastsTable: string): lambda.Function {
  return new lambda.Function(scope, 'InventoryHandler112820250823', {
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
    role: role,
    timeout: cdk.Duration.minutes(5),
    environment: {
      INVENTORY_RECOMMENDATIONS_TABLE: inventoryTable,
      FORECASTS_TABLE: forecastsTable,
    },
  });
}
