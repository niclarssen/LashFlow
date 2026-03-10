import React from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import Booking from "./pages/Booking.jsx";
import Login from "./pages/admin/Login.jsx";
import Admin from "./pages/Admin.jsx";

const router = createBrowserRouter([
  { path: "/:slug/agenda", element: <Booking /> },
  { path: "/", element: <App /> },
  { path: "/admin/login", element: <Login /> },
  { path: "/admin", element: <Admin /> }
]);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
