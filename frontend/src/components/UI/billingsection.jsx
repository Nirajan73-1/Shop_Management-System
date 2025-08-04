
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faPrint } from '@fortawesome/free-solid-svg-icons';
import { useReactToPrint } from 'react-to-print';

const Receipt = React.forwardRef(({ orderData, cartItems }, ref) => {
  const subtotal = orderData?.subtotal || cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = orderData?.tax || subtotal * 0.1;
  const total = orderData?.total || subtotal + tax;
  const paymentReceived = orderData?.payment_received || 0;
  const changeAmount = orderData?.change_amount || paymentReceived - total;

  const formatCurrency = (value) => isNaN(value) ? '0.00' : Number(value).toFixed(2);

  return (
    <div ref={ref} className="p-4 font-mono text-sm">
      <h2 className="text-center font-bold mb-2">RECEIPT</h2>
      <p>Receipt #{orderData?.order_number || `ORD-${Date.now()}`}</p>
      <p>Date: {new Date().toLocaleString()}</p>
      <p>------------------------</p>
      
      {cartItems.map((item) => (
        <p key={`${item.id}-${item.name}`}>
          {item.name} x {item.quantity} = Rs.{formatCurrency(item.price * item.quantity)}
        </p>
      ))}
      
      <p>------------------------</p>
      <p>Subtotal: Rs.{formatCurrency(subtotal)}</p>
      <p>Tax (10%): Rs.{formatCurrency(tax)}</p>
      <p className="font-bold">Total: Rs.{formatCurrency(total)}</p>
      <p>Paid: Rs.{formatCurrency(paymentReceived)}</p>
      <p>Change: Rs.{formatCurrency(changeAmount)}</p>
      <p>------------------------</p>
      <p className="text-center mt-2">Thank you for your purchase!</p>
    </div>
  );
});

const BillingSection = ({ 
  cartItems, 
  clearCart, 
  updateCartItemQuantity, 
  removeFromCart,
  completeOrder 
}) => {
  const [customerPay, setCustomerPay] = useState('');
  const [isPrinting, setIsPrinting] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const receiptRef = useRef();
  
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  const change = customerPay ? (parseFloat(customerPay) - total) : 0;

  // Create a stable print function
  const handlePrint = useReactToPrint({
    content: () => receiptRef.current,
    pageStyle: `
      @page { size: 80mm 100mm; margin: 0; }
      @media print { 
        body { padding: 0; margin: 0; } 
        * { font-size: 12px; }
      }
    `,
    onAfterPrint: () => {
      clearCart();
      setCustomerPay('');
      setOrderData(null);
    },
    onPrintError: (errorLocation, error) => {
      console.error('Print error:', errorLocation, error);
      alert('Failed to print receipt. Please try again.');
    }
  });

  // Memoize the print function
  const stableHandlePrint = useCallback(handlePrint, [handlePrint]);

  const handlePaymentChange = (e) => {
    const value = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setCustomerPay(value);
    }
  };

  const handleCompleteOrder = async () => {
    try {
      setIsPrinting(true);
      const paymentValue = parseFloat(customerPay);
      // console.log("Customer Pay: ", paymentValue);
      
      if (isNaN(paymentValue) || paymentValue <= 0) {
        throw new Error('Please enter a valid payment amount');
      }
      
      if (paymentValue < total) {
        throw new Error('Payment amount is less than total');
      }

      const result = await completeOrder({
        items: cartItems,
        payment_received: paymentValue
      });
      
      // Update order data and wait for render
      await new Promise(resolve => {
        setOrderData({
          ...result,
          payment_received: paymentValue,
          change_amount: paymentValue - total
        });
        setTimeout(resolve, 50); 
      });

      // Verify ref exists before printing
      if (!receiptRef.current) {
        throw new Error('Receipt content not available for printing');
      }

      // Trigger print
      await stableHandlePrint();
    } catch (error) {
      console.error('Order failed:', error);
      alert(error.message);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="w-full md:w-1/3 bg-white p-4 rounded-lg shadow-md h-fit sticky top-4 border border-gray-200">
      <div className="flex justify-between items-center mb-4 border-b pb-2">
        <h2 className="text-xl font-bold">Order Summary</h2>
        <button 
          onClick={clearCart}
          disabled={cartItems.length === 0}
          className="text-red-500 hover:text-red-700 disabled:text-gray-400"
          aria-label="Clear cart"
        >
          <FontAwesomeIcon icon={faTimes} /> Clear
        </button>
      </div>
      
      <div className="max-h-96 overflow-y-auto mb-4">
        {cartItems.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Your cart is empty</p>
        ) : (
          <ul className="space-y-3">
            {cartItems.map((item) => (
              <li key={item.id} className="flex justify-between items-start border-b pb-3">
                <div className="flex-1">
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-gray-500">Rs.{Number(item.price).toFixed(2)} each</div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                      className="px-1 py-0.5 bg-gray-200 rounded hover:bg-gray-300 text-xs"
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="text-sm w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                      className="px-1 py-0.5 bg-gray-200 rounded hover:bg-gray-300 text-xs"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-medium w-16 text-right">
                    Rs.{Number(item.price * item.quantity).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 hover:text-red-700"
                    aria-label="Remove item"
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-2 border-t pt-2">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>Rs.{subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax (10%):</span>
          <span>Rs.{tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-lg mt-2">
          <span>Total:</span>
          <span>Rs.{total.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <label htmlFor="customerPay" className="block text-sm font-medium mb-1">Customer Pay (Rs.)</label>
          <input
            id="customerPay"
            type="text"
            value={customerPay}
            onChange={handlePaymentChange}
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="0.00"
            inputMode="decimal"
          />
        </div>
        <div>
          <label htmlFor="changeAmount" className="block text-sm font-medium mb-1">Change</label>
          <input
            id="changeAmount"
            type="text"
            readOnly
            value={change >= 0 ? change.toFixed(2) : '0.00'}
            className={`w-full p-2 border rounded ${change < 0 ? 'bg-red-100' : 'bg-green-100'}`}
          />
          {change < 0 && (
            <p className="text-red-500 text-sm mt-1">Insufficient payment</p>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <button
          onClick={handleCompleteOrder}
          disabled={cartItems.length === 0 || change < 0 || isPrinting}
          className={`w-full py-2 rounded flex items-center justify-center ${
            cartItems.length === 0 || change < 0 
              ? 'bg-gray-300 cursor-not-allowed' 
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
          aria-label="Complete order"
        >
          {isPrinting ? (
            'Processing...'
          ) : (
            <>
              <FontAwesomeIcon icon={faPrint} className="mr-2" />
              Complete Order
            </>
          )}
        </button>
      </div>

      {/* Hidden receipt for printing */}
      <div style={{ display: 'none' }}>
        <Receipt 
          ref={receiptRef} 
          orderData={orderData} 
          cartItems={cartItems} 
        />
      </div>
    </div>
  );
};

export default BillingSection;