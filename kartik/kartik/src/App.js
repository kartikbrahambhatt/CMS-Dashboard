import React from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Register from './Components/Register';
import Login from './Components/Login';
import Dashboard from './Components/dashboard';
import Contact from './Components/contact';
import Blogs from './Components/Blogs';
import Categorys from './Components/Categorys';
import Terms from './Components/Terms';
import Sidebar from './Components/Sidebar';
import PrivateRoute from './Routes/privateroute';
import AddInterview from './Components/AddInterview';
import AllInterviews from './Components/AllInterviews';
import AddInsight from './Components/AddInsight';
import AllInsights from './Components/AllInsights';
import Users from './Components/Users';



function App() {
  return (
    <Router>
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          element={
            <PrivateRoute>
              <Sidebar />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/Categorys" element={<Categorys />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/ADDInterview" element={<AddInterview />} />
          <Route path="/AllInterviews" element={<AllInterviews />} />
          <Route path="/AddInsight" element={<AddInsight />} />
          <Route path="/AllInsights" element={<AllInsights />} />
          <Route path="/users" element={<Users />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
