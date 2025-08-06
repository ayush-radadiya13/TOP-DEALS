import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';


import Register from './components/Register';
import Admin from './components/Admin';
import ProductsPage from './components/ProductsPage';
import { ShipmentProvider } from './context/ShipmentContext';
import { CartProvider } from './context/CartContext';
import CartOffcanvas from './components/CartOffcanvas';
import ProductDetail from './components/ProductDetail';
import AddProduct from './components/AddProduct';
import OrderSummary from './components/OrderSummary';
import CategoryPage from './components/CategoryPage';
import Adminpage from './components/Addminpage';
import ShippingSummary from './components/ShippingSummary';
import UserAndOrdersPage from './components/UserandOrderpage';
import Login from './components/Login';
import Allregistershow from './components/Allregistersshow';
import Categoryproducts from './components/Categorywiseproducts';
import Reviewshow from './components/Reviewshow';
import AllPayments from './components/Allpaymentrecord';
import Wishlist from './components/Wishlist';
import ShipmentPage from './components/Shipment';


function AppRoutes() {
  const location = useLocation();
  const background = location.state?.background;

  return (
    <>
      <CartOffcanvas />
      <Routes location={background || location}>
        <Route path="/adminpage" element={<Adminpage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/addproduct" element={<AddProduct />} />
        <Route path="/order-summary" element={<OrderSummary />} />
        <Route path="addcategory" element={<CategoryPage />} />
        <Route path="/shipping-summary" element={<ShippingSummary />} />
        <Route path="/user-orderpage" element={<UserAndOrdersPage />} />
        <Route path="/Allregistershow" element={<Allregistershow />} />
        <Route path="/reviewsshows" element={<Reviewshow />} />
        <Route path="/category/:categoryName" element={<Categoryproducts />} />
        <Route path="/Allpaymentrecord" element={<AllPayments />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/shipment" element={<ShipmentPage />} />



      </Routes>

      {/* Modal Route */}
      {background && (
        <Routes>
          <Route path="/product-review/:productId" element={<Reviewshow />} />
          <Route path="/product/:id" element={<ProductDetail />} />
        </Routes>
      )}
    </>

  );
}

function App() {
  return (
    <ShipmentProvider>
      <CartProvider>
        <Router>
          <AppRoutes />
        </Router>
      </CartProvider>
    </ShipmentProvider>
  );
}

export default App;
