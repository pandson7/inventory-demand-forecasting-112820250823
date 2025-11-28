import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'https://98yyh211u1.execute-api.us-east-1.amazonaws.com/prod';

interface Product {
  productId: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  leadTime: number;
  safetyStock: number;
}

interface ForecastData {
  forecastId: string;
  productId: string;
  forecast: Array<{
    day: number;
    predictedDemand: number;
    confidenceLow: number;
    confidenceHigh: number;
  }>;
  trends: string;
  recommendations: string;
}

interface InventoryRecommendation {
  recommendationId: string;
  productId: string;
  currentInventory: number;
  reorderQuantity: number;
  reorderPoint: number;
  safetyStock: number;
  stockoutRisk: string;
  recommendations: string;
  costOptimization: string;
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [forecastData, setForecastData] = useState<ForecastData | null>(null);
  const [inventoryRecommendation, setInventoryRecommendation] = useState<InventoryRecommendation | null>(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [currentInventory, setCurrentInventory] = useState(0);
  const [newProduct, setNewProduct] = useState({
    sku: '',
    name: '',
    category: '',
    price: 0,
    leadTime: 0,
    safetyStock: 0
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleFileUpload = async () => {
    if (!uploadFile) return;

    try {
      const fileContent = await uploadFile.text();
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: uploadFile.name,
          fileContent: fileContent
        })
      });

      if (response.ok) {
        const result = await response.json();
        setUploadStatus(`Success: ${result.recordsProcessed} records uploaded`);
      } else {
        const error = await response.json();
        setUploadStatus(`Upload failed: ${error.error}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('Upload failed');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newProduct)
      });

      if (response.ok) {
        const result = await response.json();
        setProducts([...products, result]);
        setNewProduct({
          sku: '',
          name: '',
          category: '',
          price: 0,
          leadTime: 0,
          safetyStock: 0
        });
      }
    } catch (error) {
      console.error('Error adding product:', error);
    }
  };

  const generateForecast = async () => {
    if (!selectedProductId) return;

    try {
      const response = await fetch(`${API_BASE_URL}/forecast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId: selectedProductId })
      });

      if (response.ok) {
        const result = await response.json();
        setForecastData(result);
      } else {
        const error = await response.json();
        alert(`Forecast failed: ${error.error}`);
      }
    } catch (error) {
      console.error('Forecast error:', error);
      alert('Forecast generation failed');
    }
  };

  const generateInventoryRecommendation = async () => {
    if (!selectedProductId || currentInventory < 0) return;

    try {
      const response = await fetch(`${API_BASE_URL}/inventory`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          productId: selectedProductId,
          currentInventory: currentInventory
        })
      });

      if (response.ok) {
        const result = await response.json();
        setInventoryRecommendation(result);
      } else {
        const error = await response.json();
        alert(`Inventory optimization failed: ${error.error}`);
      }
    } catch (error) {
      console.error('Inventory optimization error:', error);
      alert('Inventory optimization failed');
    }
  };

  const renderDashboard = () => (
    <div className="dashboard">
      <h2>Inventory Forecasting Dashboard</h2>
      <div className="metrics">
        <div className="metric-card">
          <h3>Total Products</h3>
          <p className="metric-value">{products.length}</p>
        </div>
        <div className="metric-card">
          <h3>Active Forecasts</h3>
          <p className="metric-value">{forecastData ? 1 : 0}</p>
        </div>
        <div className="metric-card">
          <h3>Recommendations</h3>
          <p className="metric-value">{inventoryRecommendation ? 1 : 0}</p>
        </div>
      </div>
      <div className="recent-activity">
        <h3>Recent Activity</h3>
        {forecastData && (
          <div className="activity-item">
            <p>✅ Forecast generated for product {forecastData.productId}</p>
          </div>
        )}
        {inventoryRecommendation && (
          <div className="activity-item">
            <p>📊 Inventory recommendation created for product {inventoryRecommendation.productId}</p>
          </div>
        )}
        {!forecastData && !inventoryRecommendation && (
          <p>No recent activity</p>
        )}
      </div>
    </div>
  );

  const renderDataUpload = () => (
    <div className="data-upload">
      <h2>Upload Historical Sales Data</h2>
      <div className="upload-section">
        <div className="file-input">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
          />
          <button onClick={handleFileUpload} disabled={!uploadFile}>
            Upload CSV
          </button>
        </div>
        {uploadStatus && (
          <div className={`upload-status ${uploadStatus.includes('Success') ? 'success' : 'error'}`}>
            {uploadStatus}
          </div>
        )}
      </div>
      <div className="upload-instructions">
        <h3>CSV Format Instructions</h3>
        <p>Your CSV file should have the following columns:</p>
        <ul>
          <li>Product ID</li>
          <li>Date (YYYY-MM-DD)</li>
          <li>Quantity</li>
          <li>Revenue</li>
        </ul>
        <p>Example:</p>
        <pre>
          PROD001,2024-01-01,10,150.00{'\n'}
          PROD001,2024-01-02,8,120.00{'\n'}
          PROD002,2024-01-01,5,75.00
        </pre>
      </div>
    </div>
  );

  const renderProducts = () => (
    <div className="products">
      <h2>Product Management</h2>
      
      <div className="add-product">
        <h3>Add New Product</h3>
        <form onSubmit={handleAddProduct}>
          <div className="form-row">
            <input
              type="text"
              placeholder="SKU"
              value={newProduct.sku}
              onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="Product Name"
              value={newProduct.name}
              onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="Category"
              value={newProduct.category}
              onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
              required
            />
          </div>
          <div className="form-row">
            <input
              type="number"
              placeholder="Price"
              value={newProduct.price}
              onChange={(e) => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
              required
            />
            <input
              type="number"
              placeholder="Lead Time (days)"
              value={newProduct.leadTime}
              onChange={(e) => setNewProduct({...newProduct, leadTime: parseInt(e.target.value)})}
              required
            />
            <input
              type="number"
              placeholder="Safety Stock"
              value={newProduct.safetyStock}
              onChange={(e) => setNewProduct({...newProduct, safetyStock: parseInt(e.target.value)})}
              required
            />
          </div>
          <button type="submit">Add Product</button>
        </form>
      </div>

      <div className="products-list">
        <h3>Products ({products.length})</h3>
        <div className="products-table">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Lead Time</th>
                <th>Safety Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.productId}>
                  <td>{product.sku}</td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>${product.price}</td>
                  <td>{product.leadTime} days</td>
                  <td>{product.safetyStock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderForecasting = () => (
    <div className="forecasting">
      <h2>Demand Forecasting & Inventory Optimization</h2>
      
      <div className="forecast-controls">
        <h3>Generate Forecast</h3>
        <div className="control-row">
          <select 
            value={selectedProductId} 
            onChange={(e) => setSelectedProductId(e.target.value)}
          >
            <option value="">Select a product</option>
            {products.map(product => (
              <option key={product.productId} value={product.productId}>
                {product.sku} - {product.name}
              </option>
            ))}
          </select>
          <button onClick={generateForecast} disabled={!selectedProductId}>
            Generate Forecast
          </button>
        </div>
      </div>

      {forecastData && (
        <div className="forecast-results">
          <h3>Forecast Results</h3>
          <div className="forecast-summary">
            <p><strong>Product:</strong> {forecastData.productId}</p>
            <p><strong>Trends:</strong> {forecastData.trends}</p>
            <p><strong>Recommendations:</strong> {forecastData.recommendations}</p>
          </div>
          <div className="forecast-chart">
            <h4>30-Day Demand Forecast</h4>
            <div className="chart-placeholder">
              <table className="forecast-table">
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Predicted Demand</th>
                    <th>Confidence Range</th>
                  </tr>
                </thead>
                <tbody>
                  {forecastData.forecast.slice(0, 7).map(day => (
                    <tr key={day.day}>
                      <td>Day {day.day}</td>
                      <td>{day.predictedDemand}</td>
                      <td>{day.confidenceLow} - {day.confidenceHigh}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p><em>Showing first 7 days of 30-day forecast</em></p>
            </div>
          </div>
        </div>
      )}

      <div className="inventory-controls">
        <h3>Inventory Optimization</h3>
        <div className="control-row">
          <input
            type="number"
            placeholder="Current Inventory Level"
            value={currentInventory}
            onChange={(e) => setCurrentInventory(parseInt(e.target.value))}
            min="0"
          />
          <button 
            onClick={generateInventoryRecommendation} 
            disabled={!selectedProductId || currentInventory < 0}
          >
            Get Recommendations
          </button>
        </div>
      </div>

      {inventoryRecommendation && (
        <div className="inventory-results">
          <h3>Inventory Recommendations</h3>
          <div className="recommendation-grid">
            <div className="recommendation-card">
              <h4>Reorder Quantity</h4>
              <p className="metric-value">{inventoryRecommendation.reorderQuantity}</p>
            </div>
            <div className="recommendation-card">
              <h4>Reorder Point</h4>
              <p className="metric-value">{inventoryRecommendation.reorderPoint}</p>
            </div>
            <div className="recommendation-card">
              <h4>Safety Stock</h4>
              <p className="metric-value">{inventoryRecommendation.safetyStock}</p>
            </div>
            <div className="recommendation-card">
              <h4>Stockout Risk</h4>
              <p className={`risk-level ${inventoryRecommendation.stockoutRisk}`}>
                {inventoryRecommendation.stockoutRisk.toUpperCase()}
              </p>
            </div>
          </div>
          <div className="recommendation-details">
            <p><strong>Recommendations:</strong> {inventoryRecommendation.recommendations}</p>
            <p><strong>Cost Optimization:</strong> {inventoryRecommendation.costOptimization}</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="App">
      <header className="App-header">
        <h1>Inventory Demand Forecasting MVP</h1>
        <nav>
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={activeTab === 'upload' ? 'active' : ''}
            onClick={() => setActiveTab('upload')}
          >
            Data Upload
          </button>
          <button 
            className={activeTab === 'products' ? 'active' : ''}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button 
            className={activeTab === 'forecasting' ? 'active' : ''}
            onClick={() => setActiveTab('forecasting')}
          >
            Forecasting
          </button>
        </nav>
      </header>

      <main className="App-main">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'upload' && renderDataUpload()}
        {activeTab === 'products' && renderProducts()}
        {activeTab === 'forecasting' && renderForecasting()}
      </main>
    </div>
  );
}

export default App;
