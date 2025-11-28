# Inventory Demand Forecasting MVP

A comprehensive cloud-native solution for inventory demand forecasting built on AWS, featuring machine learning capabilities, real-time analytics, and modern web interfaces.

## 🏗️ Architecture Overview

This project implements a serverless, scalable inventory demand forecasting system using:

- **Frontend**: React TypeScript application with Tailwind CSS
- **Backend**: AWS Lambda functions with Node.js
- **Infrastructure**: AWS CDK for Infrastructure as Code
- **Database**: Amazon DynamoDB for scalable data storage
- **Machine Learning**: AWS SageMaker for demand forecasting models
- **API**: Amazon API Gateway for RESTful endpoints
- **Authentication**: AWS Cognito for user management
- **Monitoring**: AWS CloudWatch for observability

## 📁 Project Structure

```
inventory-demand-forecasting-112820250823/
├── frontend/                 # React TypeScript frontend application
├── backend/                  # Lambda function handlers
├── cdk/                     # AWS CDK infrastructure code
├── specs/                   # Technical specifications
├── generated-diagrams/      # Architecture and system diagrams
├── pricing/                 # Cost analysis and pricing reports
├── tasks/                   # Project task documentation
├── qr-code/                 # QR code for repository access
└── PROJECT_SUMMARY.md       # Comprehensive project summary
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with appropriate credentials
- AWS CDK CLI installed globally

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd inventory-demand-forecasting-112820250823
   ```

2. **Deploy Infrastructure**
   ```bash
   cd cdk
   npm install
   npm run build
   cdk deploy
   ```

3. **Set up Frontend**
   ```bash
   cd ../frontend
   npm install
   npm start
   ```

## 🔧 Development

### Backend Development

The backend consists of AWS Lambda functions handling:

- **Product Management**: CRUD operations for product catalog
- **Inventory Tracking**: Real-time inventory level monitoring
- **Demand Forecasting**: ML-powered demand predictions
- **Data Upload**: Bulk data import capabilities

### Frontend Development

React application features:

- **Dashboard**: Real-time inventory and forecast visualization
- **Product Management**: Add, edit, and manage product catalog
- **Forecast Analytics**: Interactive charts and predictions
- **Data Import**: CSV upload functionality

### Infrastructure as Code

AWS CDK stack includes:

- DynamoDB tables for data persistence
- Lambda functions for business logic
- API Gateway for REST endpoints
- Cognito for authentication
- SageMaker for ML capabilities
- CloudWatch for monitoring

## 📊 Features

### Core Functionality

- **Inventory Management**: Track product levels and movements
- **Demand Forecasting**: ML-powered predictions using historical data
- **Real-time Analytics**: Live dashboards and reporting
- **Data Import/Export**: CSV-based data management
- **User Authentication**: Secure access control

### Technical Features

- **Serverless Architecture**: Auto-scaling and cost-effective
- **TypeScript**: Type-safe development across frontend and backend
- **Responsive Design**: Mobile-friendly user interface
- **API-First**: RESTful API design
- **Infrastructure as Code**: Reproducible deployments

## 📈 Cost Analysis

Estimated monthly costs for different usage tiers:

- **Development**: ~$50-100/month
- **Production (Small)**: ~$200-500/month
- **Production (Large)**: ~$1000-2000/month

See `pricing/cost_analysis_report.md` for detailed cost breakdown.

## 🔒 Security

- AWS Cognito for user authentication and authorization
- API Gateway with request validation
- DynamoDB with encryption at rest
- Lambda functions with least-privilege IAM roles
- VPC configuration for network isolation

## 📋 API Documentation

### Endpoints

- `GET /products` - List all products
- `POST /products` - Create new product
- `PUT /products/{id}` - Update product
- `DELETE /products/{id}` - Delete product
- `GET /inventory` - Get inventory levels
- `POST /inventory` - Update inventory
- `GET /forecasts` - Get demand forecasts
- `POST /upload` - Upload data files

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
npm test

# Infrastructure tests
cd cdk
npm test
```

## 📦 Deployment

### Development Environment

```bash
cd cdk
cdk deploy --profile dev
```

### Production Environment

```bash
cd cdk
cdk deploy --profile prod --context environment=production
```

## 📚 Documentation

- [Requirements](specs/requirements.md) - Functional and non-functional requirements
- [Design](specs/design.md) - System design and architecture
- [Tasks](specs/tasks.md) - Development tasks and milestones
- [Jira Stories](jira-stories-summary.md) - User stories and acceptance criteria

## 🎯 Roadmap

### Phase 1 (Current)
- ✅ Basic inventory management
- ✅ Simple demand forecasting
- ✅ Web interface
- ✅ AWS infrastructure

### Phase 2 (Future)
- Advanced ML models
- Mobile application
- Real-time notifications
- Advanced analytics
- Multi-tenant support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the documentation in the `specs/` directory
- Review the architecture diagrams in `generated-diagrams/`

## 🏷️ Tags

`aws` `serverless` `react` `typescript` `machine-learning` `inventory-management` `demand-forecasting` `cdk` `lambda` `dynamodb`
