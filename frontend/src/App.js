import React from "react";
import { BrowserRouter as Router, useLocation } from "react-router-dom";
import './App.css';
import AppRoutes from "./route";
import Navbar from "./components/navbar/navbar";

function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}

function App() {
  const location = useLocation();

  // Reading the user data from localStorage
  const storedUser = localStorage.getItem("shop");
  const user = storedUser ? JSON.parse(storedUser) : null;

  // Defining routes where navbar should be hidden
  const hideNavbarPaths = ["/", "/login", "/register"];
  const shouldHideNavbar = hideNavbarPaths.includes(location.pathname) && !user;

  return (
    <div className="flex flex-col min-h-screen">
      {!shouldHideNavbar && <Navbar user={user} />}
      <main className={`flex-1 ${!shouldHideNavbar ? 'md:ml-64' : ''}`}>
        <AppRoutes />
      </main>
    </div>
  );
}

export default AppWrapper;
