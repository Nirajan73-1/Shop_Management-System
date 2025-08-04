// File: frontend/src/route.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import HomePage from "./components/pages/homepage";
import Login from "./components/auth/login";
import Register from "./components/auth/register";
import DashboardMain from "./components/pages/dashboard";
import Products from "./components/pages/products";
import SettingsPage from "./components/pages/setting";
import OrderHistory from "./components/pages/orders";
import ReportsPage from "./components/pages/Report";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/dashboard" element={<DashboardMain />} />
      <Route path="/products" element={<Products />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/shops/:shopId/orders" element={<OrderHistory />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
};

export default AppRoutes;
