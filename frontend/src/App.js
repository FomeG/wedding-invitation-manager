import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './components/AdminDashboard';
import TemplateEditor from './components/TemplateEditor';
import InvitationView from './components/InvitationView';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/edit/:id" element={<TemplateEditor />} />
        <Route path="/admin/create" element={<TemplateEditor />} />
        
        {/* Public Routes */}
        <Route path="/thiep/:slug" element={<InvitationView />} />
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
            <p className="text-gray-600">Không tìm thấy trang</p>
          </div>
        </div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;