import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Import our three main pages
import CustomersPage from './pages/CustomersPage';
import ProductsPage from './pages/ProductsPage';
import OrdersPage from './pages/CreateOrderPage';

function App() {
  return (
    // BrowserRouter tells React to listen to the URL in the address bar
    <BrowserRouter>
      {/* Routes is the "Traffic Cop" that decides which page to show */}
      <Routes>
        
        {/* If the URL is exactly "/", show the Customers page */}
        <Route path="/" element={<CustomersPage />} />
        
        {/* If the URL is "/products", show the Products page */}
        <Route path="/products" element={<ProductsPage />} />
        
        {/* If the URL is "/orders", show the Orders page */}
        <Route path="/orders" element={<OrdersPage />} />

        {/* Catch-all: If the user types a random URL, send them back to the start */}
        <Route path="*" element={<Navigate to="/" />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;