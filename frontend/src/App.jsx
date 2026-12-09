
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

// Public pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Protected pages
import Dashboard from "./pages/Dashboard";
import Services from "./pages/Services";
import Incidents from "./pages/Incidents";
import AuditLogs from "./pages/AuditLogs";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Public Routes */}
          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>

              {/* Default Route */}
              <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
              />

              {/* Dashboard */}
              <Route
                path="/dashboard"
                element={<Dashboard />}
              />

              {/* Service Management */}
              <Route
                path="/services"
                element={<Services />}
              />

              {/* Incident Management */}
              <Route
                path="/incidents"
                element={<Incidents />}
              />

              {/* Audit Logs */}
              <Route
                path="/audit-logs"
                element={<AuditLogs />}
              />

              {/* Analytics */}
              <Route
                path="/analytics"
                element={<Analytics />}
              />

            </Route>
          </Route>

          {/* Unknown Routes */}
          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
