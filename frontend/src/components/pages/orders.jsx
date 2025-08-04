import React, { useState, useEffect } from 'react';

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            const token = localStorage.getItem("shopToken");
            if (!token) {
                setError('Authentication required');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch('http://localhost:5000/api/orders', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                
                if (response.status === 401) {
                    localStorage.removeItem("shopToken");
                    setError('Session expired. Please login again.');
                    setLoading(false);
                    return;
                }

                if (!response.ok) {
                    throw new Error('Failed to fetch orders');
                }
                
                const data = await response.json();
                // console.log(data)
                setOrders(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const getStatusStyle = (status) => {
        const statusStyles = {
            completed: 'bg-green-100 text-green-800',
            pending: 'bg-yellow-100 text-yellow-800',
            cancelled: 'bg-red-100 text-red-800'
        };
        return statusStyles[status] || 'bg-gray-100 text-gray-800';
    };

    if (loading) {
        return <div className="text-center py-8">Loading orders...</div>;
    }

    if (error) {
        return <div className="text-center py-8 text-red-500">Error: {error}</div>;
    }

    if (orders.length === 0) {
        return <div className="text-center py-8">No orders found</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold mb-6">Order History</h1>

            <div className="space-y-6">
                {orders.map((order) => (
                    <div key={order.id || order._id} className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-lg font-semibold">Order #{order.order_number}</h2>
                                <p className="text-gray-600 text-sm">{new Date(order.created_at).toLocaleString()}</p>
                                {order.shop_name && <p className="text-gray-600">Shop: {order.shop_name}</p>}
                            </div>
                            <div className="text-right">
                                <p className="font-semibold">Total: Rs.{Number(order.total).toFixed(2)}</p>
                                <span className={`px-2 py-1 text-xs rounded-full ${getStatusStyle(order.status)}`}>
                                    {order.status}
                                </span>
                            </div>
                        </div>

                        <div className="border-t pt-4">
                            <h3 className="font-medium mb-2">Items:</h3>
                            <ul className="divide-y">
                                {order.items?.map((item) => (
                                    <li key={item.id} className="py-2 flex justify-between">
                                        <div>
                                            <p>{item.name}</p>
                                            <p className="text-sm text-gray-500">
                                                {item.quantity} × Rs.{Number(item.unit_price)?.toFixed(2)}
                                            </p>
                                        </div>
                                        <p className="font-medium">Rs.{Number(item.total_price)?.toFixed(2)}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="border-t pt-4 mt-4 flex justify-between">
                            <div>
                                <p className="text-sm">Payment Received: Rs.{Number(order.payment_received)?.toFixed(2)}</p>
                                <p className="text-sm">Change: Rs.{Number(order.change_amount)?.toFixed(2)}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm">Subtotal: Rs.{Number(order.subtotal)?.toFixed(2)}</p>
                                <p className="text-sm">Tax: Rs.{Number(order.tax)?.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OrderHistory;