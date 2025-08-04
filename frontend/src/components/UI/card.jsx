import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash } from '@fortawesome/free-solid-svg-icons';

const ProductCard = ({ product, onAddToCart, onEdit, onDelete }) => {
  const [quantity, setQuantity] = useState(1);

  const handleDecrease = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleIncrease = () => {
    setQuantity(quantity + 1);
  };

  const handleAddToCart = () => {
    if (product.stock < quantity) {
      alert(`Only ${product.stock} items available in stock`);
      return;
    }
    onAddToCart(product, quantity);
    setQuantity(1);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden w-full max-w-sm sm:max-w-md md:max-w-sm lg:max-w-sm relative group transition-transform duration-300 hover:scale-[1.02]">
      <img
        src={product.image || '/placeholder-product.png'}
        alt={product.name}
        className="w-full h-40 sm:h-48 object-cover"
      />
      <div className="p-4">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">{product.name}</h2>
        <p className="text-gray-600 text-sm mt-1 line-clamp-2">{product.description}</p>

        <div className="mt-2 flex flex-wrap gap-2">
          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
            {product.category}
          </span>
          {product.stock !== undefined && (
            <span className={`text-xs px-2 py-1 rounded ${
              product.stock < 5 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
            }`}>
              Stock: {product.stock}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-md sm:text-lg font-bold text-green-600">
            Rs.{Number(product.price).toFixed(2)}
          </span>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDecrease}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              -
            </button>
            <span className="text-md font-medium">{quantity}</span>
            <button
              onClick={handleIncrease}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              +
            </button>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock < 1}
            className={`w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-semibold text-center ${
              product.stock < 1 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {product.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {(onEdit && onDelete) && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-2">
          <button 
            onClick={() => onEdit(product)}
            className="bg-yellow-500 text-white p-2 rounded-full hover:bg-yellow-600"
          >
            <FontAwesomeIcon icon={faEdit} className="h-4 w-4" />
          </button>
          <button 
            onClick={() => onDelete(product.id)}
            className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
          >
            <FontAwesomeIcon icon={faTrash} className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductCard;
