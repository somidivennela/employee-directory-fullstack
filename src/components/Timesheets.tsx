import { useEffect, useState } from "react";
import type { TimesheetEntry, Employee } from "../types";
import {
  getTimesheets,
  createTimesheet,
  updateTimesheet,
  deleteTimesheet,
} from "../api/timesheetApi";
import { getEmployees } from "../api/employeeApi";

export default function Timesheets() {
  const [timesheets, setTimesheets] = useState<TimesheetEntry[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [formData, setFormData] = useState<Partial<TimesheetEntry>>({
    employeeId: "",
    date: "",
    project: "",
    hoursWorked: 0,
    description: "",
    status: "Draft",
  });

  const loadData = async () => {
    try {
      const [timesheetData, employeeData] = await Promise.all([
        getTimesheets(),
        getEmployees(),
      ]);
      setTimesheets(timesheetData);
      setEmployees(employeeData);
    } catch (error) {
      console.error("Failed to load timesheets or employees:", error);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newTimesheet: TimesheetEntry = {
      id: Date.now().toString(),
      employeeId: formData.employeeId || "",
      date: formData.date || "",
      project: formData.project || "",
      hoursWorked: formData.hoursWorked || 0,
      description: formData.description || "",
      status: formData.status || "Draft",
    };

    try {
      await createTimesheet(newTimesheet);
      await loadData();
      setShowForm(false);
      setFormData({
        employeeId: "",
        date: "",
        project: "",
        hoursWorked: 0,
        description: "",
        status: "Draft",
      });
    } catch (error) {
      console.error("Failed to create timesheet entry:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this timesheet entry?")) {
      return;
    }

    try {
      await deleteTimesheet(id);
      await loadData();
    } catch (error) {
      console.error("Failed to delete timesheet entry:", error);
    }
  };

  const handleStatusUpdate = async (
    id: string,
    newStatus: TimesheetEntry["status"],
  ) => {
    try {
      await updateTimesheet(id, { status: newStatus });
      await loadData();
    } catch (error) {
      console.error("Failed to update timesheet status:", error);
    }
  };

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId);
    return employee ? employee.name : "Unknown";
  };

  const filteredTimesheets = timesheets.filter((ts) => {
    const matchesStatus = !filterStatus || ts.status === filterStatus;
    const matchesEmployee = !filterEmployee || ts.employeeId === filterEmployee;
    return matchesStatus && matchesEmployee;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-800";
      case "Submitted":
        return "bg-blue-100 text-blue-800";
      case "Draft":
        return "bg-gray-100 text-gray-800";
      case "Rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const totalHours = filteredTimesheets.reduce(
    (sum, ts) => sum + ts.hoursWorked,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Timesheets
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            {filteredTimesheets.length} entries · {totalHours.toFixed(1)} hours
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 font-medium"
        >
          {showForm ? "✕ Cancel" : "➕ Log Time"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-xs sm:text-sm text-gray-600 mb-1">Draft</div>
          <div className="text-2xl sm:text-3xl font-bold text-gray-900">
            {timesheets.filter((t) => t.status === "Draft").length}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-xs sm:text-sm text-gray-600 mb-1">Submitted</div>
          <div className="text-2xl sm:text-3xl font-bold text-blue-600">
            {timesheets.filter((t) => t.status === "Submitted").length}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-xs sm:text-sm text-gray-600 mb-1">Approved</div>
          <div className="text-2xl sm:text-3xl font-bold text-green-600">
            {timesheets.filter((t) => t.status === "Approved").length}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-xs sm:text-sm text-gray-600 mb-1">Rejected</div>
          <div className="text-2xl sm:text-3xl font-bold text-red-600">
            {timesheets.filter((t) => t.status === "Rejected").length}
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <select
            value={filterEmployee}
            onChange={(e) => setFilterEmployee(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">All Employees</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Submitted">Submitted</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Log Time</h3>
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
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project *
                </label>
                <input
                  type="text"
                  required
                  value={formData.project}
                  onChange={(e) =>
                    setFormData({ ...formData, project: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hours Worked *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="24"
                  step="0.5"
                  value={formData.hoursWorked}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hoursWorked: parseFloat(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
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
                      status: e.target.value as TimesheetEntry["status"],
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="Draft">Draft</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 font-medium"
            >
              Log Time
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {filteredTimesheets.map((timesheet) => (
          <div
            key={timesheet.id}
            className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <h3 className="font-bold text-lg text-gray-900">
                    {timesheet.project}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(timesheet.status)}`}
                  >
                    {timesheet.status}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    {timesheet.hoursWorked}h
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-600">
                    <span className="font-medium">Employee:</span>{" "}
                    {getEmployeeName(timesheet.employeeId)}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Date:</span>{" "}
                    {new Date(timesheet.date).toLocaleDateString()}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Description:</span>{" "}
                    {timesheet.description}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {timesheet.status === "Draft" && (
                  <button
                    onClick={() => handleStatusUpdate(timesheet.id, "Submitted")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
                  >
                    Submit
                  </button>
                )}
                {timesheet.status === "Submitted" && (
                  <>
                    <button
                      onClick={() => handleStatusUpdate(timesheet.id, "Approved")}
                      className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors duration-200 text-sm font-medium"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(timesheet.id, "Rejected")}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200 text-sm font-medium"
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDelete(timesheet.id)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTimesheets.length === 0 && (
        <div className="bg-white p-12 rounded-lg shadow-md border border-gray-200 text-center">
          <p className="text-gray-500 text-lg">No timesheet entries found</p>
        </div>
      )}
    </div>
  );
}
