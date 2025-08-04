import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faSearch, faFilter, faShoppingCart } from '@fortawesome/free-solid-svg-icons';
import ProductCard from '../UI/card';
import ProductModal from '../UI/ProductModal';
import BillingSection from '../UI/billingsection';
import axios from 'axios';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: ''
  });
  const [cartItems, setCartItems] = useState([]);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/products');
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`HTTP error! Status: ${response.status}, Response: ${text}`);
      }
      const data = await response.json();
      setProducts(data);
      setLoading(false);
      setError(null);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error.message);
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setCurrentProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setCurrentProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/products/${id}`, {
          method: 'DELETE'
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`HTTP error! Status: ${response.status}, Response: ${text}`);
        }
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        setError(error.message);
      }
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: ''
    });
  };

  const getUniqueCategories = () => {
    const categories = products.map(product => product.category);
    return [...new Set(categories)];
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filters.category ? product.category === filters.category : true;
    const price = parseFloat(product.price);
    const minPrice = filters.minPrice ? parseFloat(filters.minPrice) : 0;
    const maxPrice = filters.maxPrice ? parseFloat(filters.maxPrice) : Infinity;
    const matchesPrice = price >= minPrice && price <= maxPrice;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  // Cart Functions
  const addToCart = (product, quantity) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevItems, { ...product, quantity }];
      }
    });
  };

  // Remove from cart
  const removeFromCart = (productId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
  };

  // Update quantity
  const updateCartItemQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Complete order
  const completeOrder = async (orderData) => {
    try {
      const token = localStorage.getItem('shopToken');
      const response = await axios.post('http://localhost:5000/api/orders', orderData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Received response:', response.data); // Debug log
      const enrichedOrderData = {
      ...response.data,
      payment_received: orderData.payment_received
    };
      printReceipt(enrichedOrderData);
      
      return enrichedOrderData;
    } catch (error) {
      console.error('Order failed:', error);
      throw error;
    }
  };

// Print receipt function
const printReceipt = (orderData) => {
  console.log(orderData);
  // Ensure payment_received is a valid number, default to 0 if undefined or invalid
  const paymentReceived = !isNaN(orderData.payment_received) ? Number(orderData.payment_received) : 0;
  console.log(paymentReceived);

  const receiptContent = `
    Receipt #${orderData.order_number || `ORD-${Date.now()}`}
    Date: ${new Date().toLocaleString()}
    ----------------------------
    ${cartItems.map(item => `
      ${item.name} x ${Number(item.quantity)} = Rs.${Number(item.price * item.quantity).toFixed(2)}
    `).join('')}
    ----------------------------
    Subtotal: Rs.${Number(orderData.subtotal).toFixed(2)}
    Tax (10%): Rs.${Number(orderData.tax).toFixed(2)}
    Total: Rs.${Number(orderData.total).toFixed(2)}
    Paid: Rs.${paymentReceived.toFixed(2)}
    Change: Rs.${Number(orderData.change_amount).toFixed(2)}
    ----------------------------
    Thank you for your purchase!
  `;
  
  console.log('Printing receipt:', receiptContent);
  alert('Receipt printed to console');
};

  return (
    <div className="flex flex-col md:flex-row p-4 gap-4 min-h-screen">
      {/* Products Section (Left) */}
      <div className={`${showCart ? 'hidden md:block md:w-2/3' : 'w-full'}`}>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Products</h1>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FontAwesomeIcon icon={faSearch} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search products..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 flex items-center"
            >
              <FontAwesomeIcon icon={faFilter} className="mr-2" />
              Filters
            </button>
            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
            >
              <FontAwesomeIcon icon={faPlus} className="mr-2" />
              Add
            </button>
            <button
              onClick={() => setShowCart(!showCart)}
              className="md:hidden px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center relative"
            >
              <FontAwesomeIcon icon={faShoppingCart} className="mr-2" />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                  <option value="">All Categories</option>
                  {getUniqueCategories().map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Price</label>
                <input
                  type="number"
                  name="minPrice"
                  placeholder="Min price"
                  value={filters.minPrice}
                  onChange={handleFilterChange}
                  className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Price</label>
                <input
                  type="number"
                  name="maxPrice"
                  placeholder="Max price"
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                  className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <button
                onClick={resetFilters}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 mr-2"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 text-red-500 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            onAddToCart={addToCart}
            onEdit={() => openEditModal(product)}
            onDelete={() => handleDelete(product.id)}
          />
        ))}
          </div>
        )}

        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-10 text-gray-500">
            No products found matching your criteria.
          </div>
        )}
      </div>

      {/* Billing Section (Right) */}
       {(showCart || window.innerWidth >= 768) && (
        <BillingSection 
          cartItems={cartItems} 
          clearCart={clearCart}
          updateCartItemQuantity={updateCartItemQuantity}
          removeFromCart={removeFromCart}
          completeOrder={completeOrder}
        />
      )}

      <ProductModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={currentProduct}
        refreshProducts={fetchProducts}
      />
    </div>
  );
};

export default Products;