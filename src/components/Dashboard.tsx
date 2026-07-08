import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEmployees } from "../api/employeeApi";
import { getCourses } from "../api/courseApi";
import { getTimesheets } from "../api/timesheetApi";
import { getLeaveRequests } from "../api/leaveApi";
import { getCertifications } from "../api/certificationApi";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    coursesInProgress: 0,
    pendingLeaves: 0,
    pendingTimesheets: 0,
    activeCertifications: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [employees, courses, timesheets, leaves, certifications] =
          await Promise.all([
            getEmployees(),
            getCourses(),
            getTimesheets(),
            getLeaveRequests(),
            getCertifications(),
          ]);

        const now = new Date();
        const activeCerts = certifications.filter((cert) => {
          if (!cert.expiryDate) return true;
          return new Date(cert.expiryDate) > now;
        });

        setStats({
          totalEmployees: employees.length,
          activeEmployees: employees.filter((e) => e.status === "Active")
            .length,
          coursesInProgress: courses.filter(
            (c) => c.status === "In Progress",
          ).length,
          pendingLeaves: leaves.filter((l) => l.status === "Pending").length,
          pendingTimesheets: timesheets.filter(
            (t) => t.status === "Submitted",
          ).length,
          activeCertifications: activeCerts.length,
        });
      } catch (error) {
        console.error("Dashboard load error:", error);
      }
    };

    void loadStats();
  }, []);

  const statCards = [
    {
      title: "Total Employees",
      value: stats.totalEmployees,
      subtitle: `${stats.activeEmployees} active`,
      icon: "👥",
      color: "bg-blue-500",
      link: "/employees",
    },
    {
      title: "Courses In Progress",
      value: stats.coursesInProgress,
      subtitle: "Active learning",
      icon: "📚",
      color: "bg-green-500",
      link: "/courses",
    },
    {
      title: "Pending Leaves",
      value: stats.pendingLeaves,
      subtitle: "Awaiting approval",
      icon: "📝",
      color: "bg-yellow-500",
      link: "/leave",
    },
    {
      title: "Pending Timesheets",
      value: stats.pendingTimesheets,
      subtitle: "Awaiting submission",
      icon: "📋",
      color: "bg-purple-500",
      link: "/timesheets",
    },
    {
      title: "Active Certifications",
      value: stats.activeCertifications,
      subtitle: "Valid credentials",
      icon: "📜",
      color: "bg-red-500",
      link: "/certifications",
    },
  ];

  return (
    <>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((card) => (
            <Link
              to={card.link}
              key={card.title}
              className={`p-4 rounded-lg shadow-md text-white ${card.color} hover:opacity-90 transition-opacity`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">{card.title}</h2>
                  <p className="text-2xl font-bold">{card.value}</p>
                  <p className="text-sm">{card.subtitle}</p>
                </div>
                <div className="text-3xl">{card.icon}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Link
            to="/employees"
            className="flex items-center space-x-3 p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
          >
            <span className="text-2xl">➕</span>
            <span className="font-medium text-gray-700">Add Employee</span>
          </Link>
          <Link
            to="/courses"
            className="flex items-center space-x-3 p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
          >
            <span className="text-2xl">📖</span>
            <span className="font-medium text-gray-700">Add Course</span>
          </Link>
          <Link
            to="/timesheets"
            className="flex items-center space-x-3 p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
          >
            <span className="text-2xl">📝</span>
            <span className="font-medium text-gray-700">Log Time</span>
          </Link>
          <Link
            to="/certifications"
            className="flex items-center space-x-3 p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
          >
            <span className="text-2xl">🎓</span>
            <span className="font-medium text-gray-700">Add Certification</span>
          </Link>
          <Link
            to="/leave"
            className="flex items-center space-x-3 p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
          >
            <span className="text-2xl">✈️</span>
            <span className="font-medium text-gray-700">Request Leave</span>
          </Link>
        </div>
      </div>
    </>
  );
}
