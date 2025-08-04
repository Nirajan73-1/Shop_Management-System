import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';

const ReportsPage = () => {
    // Set default dates (current date and one month ago)
    const today = new Date().toISOString().split('T')[0];
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const oneMonthAgoStr = oneMonthAgo.toISOString().split('T')[0];

    const [startDate, setStartDate] = useState(oneMonthAgoStr);
    const [endDate, setEndDate] = useState(today);
    const [reportType, setReportType] = useState('orders');
    const [isGenerating, setIsGenerating] = useState(false);
    const [reportData, setReportData] = useState(null);
    const [error, setError] = useState(null);

    const reportTypes = [
        { value: 'orders', label: 'Orders Report' },
        { value: 'products', label: 'Top Products' }
    ];

    const generateReport = async () => {
        try {
            setIsGenerating(true);
            setError(null);

            const token = localStorage.getItem('shopToken');
            if (!token) {
                throw new Error('Authentication required');
            }

            const params = { start_date: startDate, end_date: endDate };
            const endpoint = reportType === 'orders'
                ? 'http://localhost:5000/api/orders'
                : 'http://localhost:5000/api/sales/top-products';

            const response = await axios.get(endpoint, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                params
            });
            //   console.log(response.json());
            setReportData(response.data);
        } catch (err) {
            console.error('Report generation error:', err);
            setError(err.response?.data?.message || err.message || 'Failed to generate report');
        } finally {
            setIsGenerating(false);
        }
    };

    const downloadReport = () => {
        if (!reportData) return;

        const headers = reportType === 'orders'
            ? ['Order ID', 'Order Number', 'Total Amount', 'Status', 'Date']
            : ['Product ID', 'Name', 'Quantity Sold', 'Total Revenue'];

        const rows = reportData.map(item =>
            reportType === 'orders'
                ? [
                    item.id,
                    item.order_number,
                    item.total,
                    item.status,
                    new Date(item.created_at).toLocaleDateString()
                ]
                : [
                    item.id,
                    item.name,
                    item.total_quantity,
                    item.total_sales
                ]
        );

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${reportType}_report_${today}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderReportContent = () => {
        if (!reportData) return null;

        return (
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="p-4 border-b">
                    <h3 className="text-lg font-semibold">
                        {reportTypes.find(t => t.value === reportType)?.label}
                    </h3>
                    <p className="text-sm text-gray-500">
                        {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {reportType === 'orders' ? (
                                    <>
                                        <th className="px-4 py-2 text-left">Order #</th>
                                        <th className="px-4 py-2 text-left">Date</th>
                                        <th className="px-4 py-2 text-left">Amount</th>
                                        <th className="px-4 py-2 text-left">Status</th>
                                    </>
                                ) : (
                                    <>
                                        <th className="px-4 py-2 text-left">Product</th>
                                        <th className="px-4 py-2 text-left">Qty Sold</th>
                                        <th className="px-4 py-2 text-left">Revenue</th>
                                    </>
                                )}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {reportData.map((item) => (
                                <tr key={item.id}>
                                    {reportType === 'orders' ? (
                                        <>
                                            <td className="px-4 py-2">#{item.order_number}</td>
                                            <td className="px-4 py-2">{new Date(item.created_at).toLocaleDateString()}</td>
                                            <td className="px-4 py-2">${Number(item.total).toFixed(2)}</td>
                                            <td className="px-4 py-2">
                                                <span className={`px-2 py-1 rounded-full text-xs ${item.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                        item.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {item.status
                                                        ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
                                                        : 'Unknown'}
                                                </span>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="px-4 py-2">{item.name}</td>
                                            <td className="px-4 py-2">{item.total_quantity}</td>
                                            <td className="px-4 py-2">${Number(item.total_sales).toFixed(2)}</td>
                                        </>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Reports</h1>

            <div className="bg-white rounded-lg shadow p-4 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block mb-1">Report Type</label>
                        <select
                            className="w-full p-2 border rounded"
                            value={reportType}
                            onChange={(e) => setReportType(e.target.value)}
                        >
                            {reportTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block mb-1">Start Date</label>
                        <input
                            type="date"
                            className="w-full p-2 border rounded"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            max={endDate}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">End Date</label>
                        <input
                            type="date"
                            className="w-full p-2 border rounded"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            min={startDate}
                            max={today}
                        />
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={generateReport}
                            disabled={isGenerating}
                            className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isGenerating ? 'Generating...' : 'Generate'}
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-100 border-l-4 border-red-500 p-3 mb-4">
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            {reportData && (
                <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                        <h2 className="text-lg font-semibold">
                            {reportTypes.find(t => t.value === reportType)?.label}
                        </h2>
                        <button
                            onClick={downloadReport}
                            className="flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200"
                        >
                            <FontAwesomeIcon icon={faDownload} className="mr-1" />
                            Download CSV
                        </button>
                    </div>
                    {renderReportContent()}
                </div>
            )}
        </div>
    );
};

export default ReportsPage;