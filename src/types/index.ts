export interface Employee {
  _id?: string;
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  joinDate: string;
  status: "Active" | "On Leave" | "Inactive";
}

export interface Course {
  _id?: string;
  id: string;
  employeeId: string;
  courseName: string;
  provider: string;
  status: "Not Started" | "In Progress" | "Completed";
  startDate: string;
  completionDate?: string;
  certificateUrl?: string;
}

export interface Certification {
  _id?: string;
  id: string;
  employeeId: string;
  certificationName: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface TimesheetEntry {
  _id?: string;
  id: string;
  employeeId: string;
  date: string;
  project: string;
  hoursWorked: number;
  description: string;
  status: "Draft" | "Submitted" | "Approved" | "Rejected";
}

export interface LeaveRequest {
  _id?: string;
  id: string;
  employeeId: string;
  leaveType: "Vacation" | "Sick" | "Personal" | "Other";
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  approvedBy?: string;
  approvedDate?: string;
}

export interface LeaveBalance {
  employeeId: string;
  vacation: number;
  sick: number;
  personal: number;
}
