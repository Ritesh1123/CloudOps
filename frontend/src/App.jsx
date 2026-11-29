import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
              />

              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/services" element={<Placeholder title="Services" />} />
              <Route path="/incidents" element={<Placeholder title="Incidents" />} />
              <Route path="/settings" element={<Placeholder title="Settings" />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function Placeholder({ title }) {
  return (
    <div className="p-8 text-white">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-slate-400">
        This section will be implemented in an upcoming development day.
      </p>
    </div>
  );
}

export default App;