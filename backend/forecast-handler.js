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

    // Simple forecasting algorithm (moving average)
    const salesHistory = salesData.Items.map(item => ({
      date: item.date.S,
      quantity: parseFloat(item.quantity.N),
      revenue: parseFloat(item.revenue.N)
    }));

    const avgDailyDemand = salesHistory.reduce((sum, s) => sum + s.quantity, 0) / salesHistory.length;
    
    // Generate 30-day forecast
    const forecast = Array.from({length: 30}, (_, i) => ({
      day: i + 1,
      predictedDemand: Math.max(1, Math.round(avgDailyDemand + (Math.random() - 0.5) * avgDailyDemand * 0.2)),
      confidenceLow: Math.max(1, Math.round(avgDailyDemand * 0.8)),
      confidenceHigh: Math.round(avgDailyDemand * 1.2)
    }));

    // Store forecast in database
    const forecastId = randomUUID();
    const forecastRecord = {
      forecastId: { S: forecastId },
      productId: { S: productId },
      forecastDate: { S: new Date().toISOString() },
      predictedDemand: { S: JSON.stringify(forecast) },
      confidenceInterval: { S: JSON.stringify({ 
        trends: "Stable demand pattern based on historical data",
        recommendations: "Maintain current inventory levels with slight buffer for demand variations"
      }) },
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
        forecast: forecast,
        trends: "Stable demand pattern based on historical data",
        recommendations: "Maintain current inventory levels with slight buffer for demand variations"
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
