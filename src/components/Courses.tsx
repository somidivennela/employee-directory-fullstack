import { useEffect, useState } from "react";
import type { Course, Employee } from "../types";
import { getCourses, createCourse, updateCourse, deleteCourse } from "../api/courseApi";
import { getEmployees } from "../api/employeeApi";

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [formData, setFormData] = useState<Partial<Course>>({
    employeeId: "",
    courseName: "",
    provider: "",
    status: "Not Started",
    startDate: "",
    completionDate: "",
  });

  const loadData = async () => {
    try {
      const [coursesData, employeesData] = await Promise.all([
        getCourses(),
        getEmployees(),
      ]);
      setCourses(coursesData);
      setEmployees(employeesData);
    } catch (error) {
      console.error("Failed to load courses or employees:", error);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newCourse: Course = {
      id: Date.now().toString(),
      employeeId: formData.employeeId || "",
      courseName: formData.courseName || "",
      provider: formData.provider || "",
      status: formData.status || "Not Started",
      startDate: formData.startDate || "",
      completionDate: formData.completionDate,
    };

    try {
      await createCourse(newCourse);
      await loadData();
      setShowForm(false);
      setFormData({
        employeeId: "",
        courseName: "",
        provider: "",
        status: "Not Started",
        startDate: "",
        completionDate: "",
      });
    } catch (error) {
      console.error("Failed to create course:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course?")) {
      return;
    }

    try {
      await deleteCourse(id);
      await loadData();
    } catch (error) {
      console.error("Failed to delete course:", error);
    }
  };

  const handleStatusUpdate = async (
    id: string,
    newStatus: Course["status"],
  ) => {
    try {
      await updateCourse(id, { status: newStatus });
      await loadData();
    } catch (error) {
      console.error("Failed to update course status:", error);
    }
  };

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId);
    return employee ? employee.name : "Unknown";
  };

  const filteredCourses = filterStatus
    ? courses.filter((c) => c.status === filterStatus)
    : courses;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "In Progress":
        return "bg-blue-100 text-blue-800";
      case "Not Started":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const coursesByStatus = {
    "Not Started": courses.filter((c) => c.status === "Not Started").length,
    "In Progress": courses.filter((c) => c.status === "In Progress").length,
    Completed: courses.filter((c) => c.status === "Completed").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Courses & Training
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            {courses.length} total courses
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 font-medium"
        >
          {showForm ? "✕ Cancel" : "➕ Add Course"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Not Started</div>
          <div className="text-3xl font-bold text-gray-900">
            {coursesByStatus["Not Started"]}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">In Progress</div>
          <div className="text-3xl font-bold text-blue-600">
            {coursesByStatus["In Progress"]}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Completed</div>
          <div className="text-3xl font-bold text-green-600">
            {coursesByStatus.Completed}
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="">All Statuses</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Course</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee *
                </label>
                <select
                  required
                  value={formData.employeeId}
                  onChange={(e) =>
                    setFormData({ ...formData, employeeId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select Employee</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.courseName}
                  onChange={(e) =>
                    setFormData({ ...formData, courseName: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Provider *
                </label>
                <input
                  type="text"
                  required
                  value={formData.provider}
                  onChange={(e) =>
                    setFormData({ ...formData, provider: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status *
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as Course["status"],
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Completion Date
                </label>
                <input
                  type="date"
                  value={formData.completionDate}
                  onChange={(e) =>
                    setFormData({ ...formData, completionDate: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 font-medium"
            >
              Add Course
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {filteredCourses.map((course) => (
          <div
            key={course.id}
            className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-lg text-gray-900">
                    {course.courseName}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(course.status)}`}
                  >
                    {course.status}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-600">
                    <span className="font-medium">Employee:</span>{" "}
                    {getEmployeeName(course.employeeId)}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Provider:</span>{" "}
                    {course.provider}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Start Date:</span>{" "}
                    {new Date(course.startDate).toLocaleDateString()}
                  </p>
                  {course.completionDate && (
                    <p className="text-gray-600">
                      <span className="font-medium">Completion Date:</span>{" "}
                      {new Date(course.completionDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {course.status !== "In Progress" && (
                  <button
                    onClick={() => handleStatusUpdate(course.id, "In Progress")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
                  >
                    Start
                  </button>
                )}
                {course.status !== "Completed" && (
                  <button
                    onClick={() => handleStatusUpdate(course.id, "Completed")}
                    className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors duration-200 text-sm font-medium"
                  >
                    Complete
                  </button>
                )}
                <button
                  onClick={() => handleDelete(course.id)}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="bg-white p-12 rounded-lg shadow-md border border-gray-200 text-center">
          <p className="text-gray-500 text-lg">No courses found</p>
        </div>
      )}
    </div>
  );
}
