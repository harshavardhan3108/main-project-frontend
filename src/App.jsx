import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import DashboardPage from './pages/admin/DashboardPage'
import MenuManagePage from './pages/admin/MenuManagePage'
import SettingsPage from './pages/admin/SettingsPage'
import StaffManagePage from './pages/admin/StaffManagePage'
import TablesManagePage from './pages/admin/TablesManagePage'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/public/HomePage'
import LandingPage from './pages/public/LandingPage'
import TableMenuPage from './pages/public/TableMenuPage'
import TableOrdersPage from './pages/public/TableOrdersPage'
import KitchenBoardPage from './pages/staff/KitchenBoardPage'
import TablesStatusPage from './pages/staff/TablesStatusPage'

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CartProvider>
                    <Routes>
                        {/* Public Restaurant Showcase & QR Ordering Routes */}
                        <Route path="/" element={<HomePage />} />
                        <Route path="/menu" element={<LandingPage />} />
                        <Route path="/table/:qrToken" element={<TableMenuPage />} />
                        <Route path="/table/:qrToken/orders" element={<TableOrdersPage />} />

                        {/* Auth */}
                        <Route path="/login" element={<LoginPage />} />

                        {/* Staff & Admin Routes */}
                        <Route
                            path="/staff/kitchen"
                            element={
                                <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                                    <KitchenBoardPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/staff/tables"
                            element={
                                <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                                    <TablesStatusPage />
                                </ProtectedRoute>
                            }
                        />

                        {/* Admin Only Routes */}
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute allowedRoles={['ADMIN']}>
                                    <DashboardPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/menu"
                            element={
                                <ProtectedRoute allowedRoles={['ADMIN']}>
                                    <MenuManagePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/tables"
                            element={
                                <ProtectedRoute allowedRoles={['ADMIN']}>
                                    <TablesManagePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/staff"
                            element={
                                <ProtectedRoute allowedRoles={['ADMIN']}>
                                    <StaffManagePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/settings"
                            element={
                                <ProtectedRoute allowedRoles={['ADMIN']}>
                                    <SettingsPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </CartProvider>
            </AuthProvider>
        </BrowserRouter>
    )
}
