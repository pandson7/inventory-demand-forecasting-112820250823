const { DynamoDBClient, QueryCommand, PutItemCommand } = require('@aws-sdk/client-dynamodb');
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

    // Simple inventory optimization
    const reorderQuantity = Math.ceil(avgDailyDemand * 14); // 2 weeks supply
    const reorderPoint = Math.ceil(avgDailyDemand * 7); // 1 week supply
    const safetyStock = Math.ceil(avgDailyDemand * 3); // 3 days safety
    const stockoutRisk = currentInventory < reorderPoint ? 'high' : currentInventory < avgDailyDemand * 10 ? 'medium' : 'low';

    const optimizationData = {
      reorderQuantity,
      reorderPoint,
      safetyStock,
      stockoutRisk,
      recommendations: `Based on forecast, maintain ${reorderQuantity} units as optimal order quantity. Reorder when inventory drops to ${reorderPoint} units.`,
      costOptimization: stockoutRisk === 'high' ? 'Immediate reorder recommended to avoid stockout' : 'Current inventory levels are adequate'
    };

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
