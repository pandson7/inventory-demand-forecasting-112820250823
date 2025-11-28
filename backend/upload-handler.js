const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');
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
    const { fileName, fileContent } = body;

    // Parse CSV content
    const lines = fileContent.split('\n').filter(line => line.trim());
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
