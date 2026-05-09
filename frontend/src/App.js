import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AuthorDashboard from './pages/author/AuthorDashboard';
import CreateContent from './pages/author/CreateContent';
import EditContent from './pages/author/EditContent';
import EditorDashboard from './pages/editor/EditorDashboard';
import ReviewContent from './pages/editor/ReviewContent';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Author routes */}
          <Route
            path="/author/dashboard"
            element={
              <ProtectedRoute role="author">
                <AuthorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/author/create"
            element={
              <ProtectedRoute role="author">
                <CreateContent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/author/edit/:id"
            element={
              <ProtectedRoute role="author">
                <EditContent />
              </ProtectedRoute>
            }
          />

          {/* Editor routes */}
          <Route
            path="/editor/dashboard"
            element={
              <ProtectedRoute role="editor">
                <EditorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/editor/review/:id"
            element={
              <ProtectedRoute role="editor">
                <ReviewContent />
              </ProtectedRoute>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </AuthProvider>
  );
}

export default App;
