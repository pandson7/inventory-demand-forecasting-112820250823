const { DynamoDBClient, GetItemCommand, PutItemCommand, ScanCommand } = require('@aws-sdk/client-dynamodb');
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
