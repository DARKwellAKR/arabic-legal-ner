import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import FeedbackView from './pages/FeedbackView';
import NERDemo from './components/NER/NERDemo';
import PDFMarker from './components/NER/PDFMarker';
import Footer from './components/Footer';
import Profile from './pages/Profile';
import LegalSearch from './pages/LegalSearch';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfUse from './pages/TermsOfUse';
import { ThemeProvider } from './context/ThemeContext';
import './i18n/config';

// Redirect authenticated users away from sign-in / sign-up
const PublicRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <ThemeProvider>
                    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-gray-100 flex flex-col">
                        <Navbar />
                        <main className="flex-1 flex flex-col">
                            <Routes>
                                <Route path="/" element={<PublicRoute><Home /></PublicRoute>} />
                                <Route
                                    path="/signin"
                                    element={
                                        <PublicRoute>
                                            <SignIn />
                                        </PublicRoute>
                                    }
                                />
                                <Route
                                    path="/signup"
                                    element={
                                        <PublicRoute>
                                            <SignUp />
                                        </PublicRoute>
                                    }
                                />
                                <Route
                                    path="/ner"
                                    element={
                                        <ProtectedRoute>
                                            <NERDemo />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/pdf-marker"
                                    element={
                                        <ProtectedRoute>
                                            <PDFMarker />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/dashboard"
                                    element={
                                        <ProtectedRoute>
                                            <Dashboard />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/admin"
                                    element={
                                        <ProtectedRoute adminOnly={true}>
                                            <AdminDashboard />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/admin/feedback/view"
                                    element={
                                        <ProtectedRoute adminOnly={true}>
                                            <FeedbackView />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/profile"
                                    element={
                                        <ProtectedRoute>
                                            <Profile />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/search"
                                    element={
                                        <ProtectedRoute>
                                            <LegalSearch />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route path="/privacy" element={<PrivacyPolicy />} />
                                <Route path="/terms" element={<TermsOfUse />} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </ThemeProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;
