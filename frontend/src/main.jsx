import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/latin-500.css";
import "@fontsource/be-vietnam-pro/latin-600.css";
import "@fontsource/be-vietnam-pro/latin-700.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-500.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "@fontsource/be-vietnam-pro/vietnamese-700.css";
import DepartmentsPage from "./pages/DepartmentsPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import OfficePage from "./pages/OfficePage.jsx";
import "./styles/index.css";
import "./styles/tokens.css";
import "./styles/design-system.css";
import "./styles/office.css";
import "./styles/home.css";
import "./styles/agents.css";
import "./styles/runtime.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/agents" element={<OfficePage initialView="table" />} />
        <Route
          path="/phong-ban"
          element={<Navigate to="/van-phong" replace />}
        />
        <Route path="/van-phong" element={<OfficePage />} />
        <Route path="/quan-ly-phong-ban" element={<DepartmentsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
