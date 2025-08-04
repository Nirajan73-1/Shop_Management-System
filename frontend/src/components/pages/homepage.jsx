import React from 'react';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-100">

      {/* Hero Section */}
      <section className="text-center py-20 bg-white shadow-md">
        <h2 className="text-4xl font-bold mb-4 text-blue-600">Welcome to the Shop Management System</h2>
        <p className="text-gray-700 mb-6">Manage your shop inventory, sales, and customers all in one place.</p>
        <a href='/register' className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition">
          Get Started
        </a>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-semibold text-center mb-10 text-gray-800">Key Features</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <div className="p-4 bg-white shadow rounded text-center">
              <h4 className="font-semibold text-blue-600">Product Management</h4>
              <p className="text-sm text-gray-600">Add, update, or delete products easily.</p>a
            </div>
            <div className="p-4 bg-white shadow rounded text-center">
              <h4 className="font-semibold text-blue-600">Sales Tracking</h4>
              <p className="text-sm text-gray-600">Track daily and monthly sales performance.</p>
            </div>
            <div className="p-4 bg-white shadow rounded text-center">
              <h4 className="font-semibold text-blue-600">Customer Records</h4>
              <p className="text-sm text-gray-600">Maintain a record of regular customers.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
