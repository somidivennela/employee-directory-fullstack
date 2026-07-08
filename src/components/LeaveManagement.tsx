import { useEffect, useState } from "react";
import type { LeaveRequest, Employee, LeaveBalance } from "../types";
import {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveRequest,
  deleteLeaveRequest,
} from "../api/leaveApi";
import {
  getLeaveBalances,
  updateLeaveBalance,
} from "../api/leaveBalanceApi";
import { getEmployees } from "../api/employeeApi";

const DEFAULT_BALANCE = {
  employeeId: "",
  vacation: 15,
  sick: 10,
  personal: 5,
};

export default function LeaveManagement() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [formData, setFormData] = useState<Partial<LeaveRequest>>({
    employeeId: "",
    leaveType: "Vacation",
    startDate: "",
    endDate: "",
    reason: "",
    status: "Pending",
  });

  const loadData = async () => {
    try {
      const [leaveRequests, employeeData, leaveBalanceData] = await Promise.all([
        getLeaveRequests(),
        getEmployees(),
        getLeaveBalances(),
      ]);
      setLeaves(leaveRequests);
      setEmployees(employeeData);
      setLeaveBalances(leaveBalanceData);
    } catch (error) {
      console.error("Failed to load leave module data:", error);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const calculateDays = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const days = calculateDays(formData.startDate || "", formData.endDate || "");
    const newLeave: LeaveRequest = {
      id: Date.now().toString(),
      employeeId: formData.employeeId || "",
      leaveType: formData.leaveType || "Vacation",
      startDate: formData.startDate || "",
      endDate: formData.endDate || "",
      days,
      reason: formData.reason || "",
      status: "Pending",
    };

    try {
      await createLeaveRequest(newLeave);
      await loadData();
      setShowForm(false);
      setFormData({
        employeeId: "",
        leaveType: "Vacation",
        startDate: "",
        endDate: "",
        reason: "",
        status: "Pending",
      });
    } catch (error) {
      console.error("Failed to create leave request:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this leave request?")) {
      return;
    }

    try {
      await deleteLeaveRequest(id);
      await loadData();
    } catch (error) {
      console.error("Failed to delete leave request:", error);
    }
  };

  const handleStatusUpdate = async (
    id: string,
    newStatus: LeaveRequest["status"],
  ) => {
    const leave = leaves.find((l) => l.id === id);
    if (!leave) return;

    if (newStatus === "Approved") {
      const balance =
        leaveBalances.find((b) => b.employeeId === leave.employeeId) || {
          ...DEFAULT_BALANCE,
          employeeId: leave.employeeId,
        };
      const leaveTypeKey = leave.leaveType.toLowerCase() as keyof LeaveBalance;

      if (leaveTypeKey !== "employeeId" && balance[leaveTypeKey] >= leave.days) {
        const newBalance = {
          ...balance,
          [leaveTypeKey]: balance[leaveTypeKey] - leave.days,
        };

        try {
          await updateLeaveBalance(leave.employeeId, newBalance);
          await updateLeaveRequest(id, {
            status: newStatus,
            approvedBy: "Manager",
            approvedDate: new Date().toISOString().split("T")[0],
          });
          await loadData();
        } catch (error) {
          console.error("Failed to approve leave request:", error);
        }
        return;
      }

      alert("Insufficient leave balance!");
      return;
    }

    try {
      await updateLeaveRequest(id, { status: newStatus });
      await loadData();
    } catch (error) {
      console.error("Failed to update leave request status:", error);
    }
  };

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId);
    return employee ? employee.name : "Unknown";
  };

  const getEmployeeBalance = (employeeId: string) => {
    return (
      leaveBalances.find((b) => b.employeeId === employeeId) || {
        ...DEFAULT_BALANCE,
        employeeId,
      }
    );
  };

  const filteredLeaves = leaves.filter((leave) => {
    const matchesStatus = !filterStatus || leave.status === filterStatus;
    const matchesEmployee = !filterEmployee || leave.employeeId === filterEmployee;
    return matchesStatus && matchesEmployee;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-800";
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case "Vacation":
        return "bg-blue-100 text-blue-800";
      case "Sick":
        return "bg-red-100 text-red-800";
      case "Personal":
        return "bg-purple-100 text-purple-800";
      case "Other":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Leave Management
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            {leaves.length} total requests
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 font-medium"
        >
          {showForm ? "✕ Cancel" : "➕ Request Leave"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Pending</div>
          <div className="text-3xl font-bold text-yellow-600">
            {leaves.filter((l) => l.status === "Pending").length}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Approved</div>
          <div className="text-3xl font-bold text-green-600">
            {leaves.filter((l) => l.status === "Approved").length}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Rejected</div>
          <div className="text-3xl font-bold text-red-600">
            {leaves.filter((l) => l.status === "Rejected").length}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Leave Balances</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => {
            const balance = getEmployeeBalance(emp.id);
            return (
              <div
                key={emp.id}
                className="p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <h4 className="font-bold text-gray-900 mb-2">{emp.name}</h4>
                <div className="space-y-1 text-sm">
                  <p className="flex justify-between">
                    <span className="text-gray-600">Vacation:</span>
                    <span className="font-medium">{balance.vacation} days</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-600">Sick:</span>
                    <span className="font-medium">{balance.sick} days</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-600">Personal:</span>
                    <span className="font-medium">{balance.personal} days</span>
                  </p>
                </div>
              </div>
            );
          })}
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
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Request Leave</h3>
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
                  Leave Type *
                </label>
                <select
                  value={formData.leaveType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      leaveType: e.target.value as LeaveRequest["leaveType"],
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="Vacation">Vacation</option>
                  <option value="Sick">Sick</option>
                  <option value="Personal">Personal</option>
                  <option value="Other">Other</option>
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
                  End Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({ ...formData, endDate: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({ ...formData, reason: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              {formData.startDate && formData.endDate && (
                <div className="sm:col-span-2 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">Duration:</span>{" "}
                    {calculateDays(formData.startDate, formData.endDate)} days
                  </p>
                </div>
              )}
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 font-medium"
            >
              Submit Request
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {filteredLeaves.map((leave) => (
          <div
            key={leave.id}
            className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <h3 className="font-bold text-lg text-gray-900">
                    {getEmployeeName(leave.employeeId)}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getLeaveTypeColor(leave.leaveType)}`}
                  >
                    {leave.leaveType}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(leave.status)}`}
                  >
                    {leave.status}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {leave.days} days
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-600">
                    <span className="font-medium">Period:</span>{" "}
                    {new Date(leave.startDate).toLocaleDateString()} -{" "}
                    {new Date(leave.endDate).toLocaleDateString()}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Reason:</span>{" "}
                    {leave.reason}
                  </p>
                  {leave.approvedBy && (
                    <p className="text-gray-600">
                      <span className="font-medium">Approved by:</span>{" "}
                      {leave.approvedBy} on {" "}
                      {leave.approvedDate &&
                        new Date(leave.approvedDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {leave.status === "Pending" && (
                  <>
                    <button
                      onClick={() => handleStatusUpdate(leave.id, "Approved")}
                      className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors duration-200 text-sm font-medium"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(leave.id, "Rejected")}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200 text-sm font-medium"
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDelete(leave.id)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredLeaves.length === 0 && (
        <div className="bg-white p-12 rounded-lg shadow-md border border-gray-200 text-center">
          <p className="text-gray-500 text-lg">No leave requests found</p>
        </div>
      )}
    </div>
  );
}
