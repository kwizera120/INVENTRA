import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterCompanyPage from "./pages/RegisterCompanyPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";
import StockTransactionsPage from "./pages/StockTransactionsPage.jsx";
import TasksPage from "./pages/TasksPage.jsx";
import EmployeesPage from "./pages/EmployeesPage.jsx";
import ReportsPage from "./pages/ReportsPage.jsx";
import ActivityLogsPage from "./pages/ActivityLogsPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import NotificationsPage from "./pages/NotificationsPage.jsx";
import SidebarLayout from "./components/SidebarLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RoleGuard from "./components/RoleGuard.jsx";
import { ToastProvider } from "./components/ToastProvider.jsx";

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot" element={<ForgotPasswordPage />} />
        <Route path="/register" element={<RegisterCompanyPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <DashboardPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <ProductsPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/stock"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <StockTransactionsPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <TasksPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees"
          element={
            <RoleGuard allowedRoles={["Owner", "Manager"]}>
              <SidebarLayout>
                <EmployeesPage />
              </SidebarLayout>
            </RoleGuard>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <ReportsPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <ChatPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <NotificationsPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/activity"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <ActivityLogsPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <SettingsPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ToastProvider>
  );
}
