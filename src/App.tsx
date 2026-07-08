import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import Courses from "./components/Courses";
import Employees from "./components/Employee";
import Certifications from "./components/Certifications";
import Timesheets from "./components/Timesheets";
import LeaveManagement from "./components/LeaveManagement";

const basePath = import.meta.env.VITE_BASE_PATH || "/";

function App() {
  return (
    <BrowserRouter basename={basePath}>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/certifications" element={<Certifications />} />
          <Route path="/timesheets" element={<Timesheets />} />
          <Route path="/leave" element={<LeaveManagement />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
