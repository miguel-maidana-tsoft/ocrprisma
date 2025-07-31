import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { PaymentProvider } from "./context/PaymentContext";
import PrivateRoute from "./components/shared/PrivateRoute";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ServiceDetail from "./pages/ServiceDetail";
import OCRPage from "./pages/OCRPage";
import PaymentConfirm from "./pages/PaymentConfirm";
import PaymentSuccess from "./pages/PaymentSuccess";

// Components
import OCREnhanced from "./components/OCREnhanced";

function App() {
  return (
    <AuthProvider>
      <PaymentProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />

              <Route
                path="/service/:serviceId"
                element={
                  <PrivateRoute>
                    <ServiceDetail />
                  </PrivateRoute>
                }
              />

              <Route
                path="/ocr"
                element={
                  <PrivateRoute>
                    <OCRPage />
                  </PrivateRoute>
                }
              />

              <Route
                path="/ocr-enhanced"
                element={
                  <PrivateRoute>
                    <OCREnhanced />
                  </PrivateRoute>
                }
              />

              <Route
                path="/payment-confirm"
                element={
                  <PrivateRoute>
                    <PaymentConfirm />
                  </PrivateRoute>
                }
              />

              <Route
                path="/payment-success"
                element={
                  <PrivateRoute>
                    <PaymentSuccess />
                  </PrivateRoute>
                }
              />

              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </Router>
      </PaymentProvider>
    </AuthProvider>
  );
}

export default App;
