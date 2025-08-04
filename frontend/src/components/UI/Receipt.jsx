//UI/Receipt.jsx
import React from 'react';
import { useReactToPrint } from 'react-to-print';

const Receipt = React.forwardRef(({ orderData, cartItems }, ref) => {
  const subtotal = orderData?.subtotal || cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = orderData?.tax || subtotal * 0.1;
  const total = orderData?.total || subtotal + tax;
  const paymentReceived = orderData?.payment_received || 0;
  const changeAmount = orderData?.change_amount || (paymentReceived - total);

  const formatCurrency = (value) => 
    isNaN(value) ? '0.00' : Number(value).toFixed(2);

  return (
    <div ref={ref} className="p-4 font-mono text-sm">
      <h2 className="text-center font-bold mb-2">RECEIPT</h2>
      <p>Receipt #{orderData?.order_number || `ORD-${Date.now()}`}</p>
      <p>Date: {new Date().toLocaleString()}</p>
      <p>------------------------</p>
      
      {cartItems.map((item, index) => (
        <p key={index}>
          {item.name} x {item.quantity} = Rs.{(item.price * item.quantity).toFixed(2)}
        </p>
      ))}
      
      <p>------------------------</p>
      <p>Subtotal: Rs.{subtotal.toFixed(2)}</p>
      <p>Tax (10%): Rs.{tax.toFixed(2)}</p>
      <p className="font-bold">Total: Rs.{total.toFixed(2)}</p>
      <p>Paid: Rs.{formatCurrency(paymentReceived)}</p>
      <p>Change: Rs.{formatCurrency(changeAmount)}</p>
      <p>------------------------</p>
      <p className="text-center mt-2">Thank you for your purchase!</p>
    </div>
  );
});

export default Receipt;