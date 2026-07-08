import type {
  Employee,
  Course,
  Certification,
  TimesheetEntry,
  LeaveRequest,
  LeaveBalance,
} from "../types";

const STORAGE_KEYS = {
  EMPLOYEES: "employees",
  COURSES: "courses",
  CERTIFICATIONS: "certifications",
  TIMESHEETS: "timesheets",
  LEAVE_REQUESTS: "leaveRequests",
  LEAVE_BALANCES: "leaveBalances",
};

// Generic localStorage utilities
export const storage = {
  get: <T>(key: string): T[] => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      return [];
    }
  },

  set: <T>(key: string, data: T[]): void => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error writing ${key} to localStorage:`, error);
    }
  },

  add: <T extends { id: string }>(key: string, item: T): void => {
    const items = storage.get<T>(key);
    items.push(item);
    storage.set(key, items);
  },

  update: <T extends { id: string }>(
    key: string,
    id: string,
    updates: Partial<T>,
  ): void => {
    const items = storage.get<T>(key);
    const index = items.findIndex((item) => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      storage.set(key, items);
    }
  },

  delete: (key: string, id: string): void => {
    const items = storage.get<{ id: string }>(key);
    const filtered = items.filter((item) => item.id !== id);
    storage.set(key, filtered);
  },
};

// Specific data access functions
export const employeeStorage = {
  getAll: () => storage.get<Employee>(STORAGE_KEYS.EMPLOYEES),
  add: (employee: Employee) => storage.add(STORAGE_KEYS.EMPLOYEES, employee),
  update: (id: string, updates: Partial<Employee>) =>
    storage.update<Employee>(STORAGE_KEYS.EMPLOYEES, id, updates),
  delete: (id: string) => storage.delete(STORAGE_KEYS.EMPLOYEES, id),
};

export const courseStorage = {
  getAll: () => storage.get<Course>(STORAGE_KEYS.COURSES),
  getByEmployee: (employeeId: string) =>
    storage
      .get<Course>(STORAGE_KEYS.COURSES)
      .filter((c) => c.employeeId === employeeId),
  add: (course: Course) => storage.add(STORAGE_KEYS.COURSES, course),
  update: (id: string, updates: Partial<Course>) =>
    storage.update<Course>(STORAGE_KEYS.COURSES, id, updates),
  delete: (id: string) => storage.delete(STORAGE_KEYS.COURSES, id),
};

export const certificationStorage = {
  getAll: () => storage.get<Certification>(STORAGE_KEYS.CERTIFICATIONS),
  getByEmployee: (employeeId: string) =>
    storage
      .get<Certification>(STORAGE_KEYS.CERTIFICATIONS)
      .filter((c) => c.employeeId === employeeId),
  add: (cert: Certification) => storage.add(STORAGE_KEYS.CERTIFICATIONS, cert),
  update: (id: string, updates: Partial<Certification>) =>
    storage.update<Certification>(STORAGE_KEYS.CERTIFICATIONS, id, updates),
  delete: (id: string) => storage.delete(STORAGE_KEYS.CERTIFICATIONS, id),
};

export const timesheetStorage = {
  getAll: () => storage.get<TimesheetEntry>(STORAGE_KEYS.TIMESHEETS),
  getByEmployee: (employeeId: string) =>
    storage
      .get<TimesheetEntry>(STORAGE_KEYS.TIMESHEETS)
      .filter((t) => t.employeeId === employeeId),
  add: (timesheet: TimesheetEntry) =>
    storage.add(STORAGE_KEYS.TIMESHEETS, timesheet),
  update: (id: string, updates: Partial<TimesheetEntry>) =>
    storage.update<TimesheetEntry>(STORAGE_KEYS.TIMESHEETS, id, updates),
  delete: (id: string) => storage.delete(STORAGE_KEYS.TIMESHEETS, id),
};

export const leaveStorage = {
  getAll: () => storage.get<LeaveRequest>(STORAGE_KEYS.LEAVE_REQUESTS),
  getByEmployee: (employeeId: string) =>
    storage
      .get<LeaveRequest>(STORAGE_KEYS.LEAVE_REQUESTS)
      .filter((l) => l.employeeId === employeeId),
  add: (leave: LeaveRequest) => storage.add(STORAGE_KEYS.LEAVE_REQUESTS, leave),
  update: (id: string, updates: Partial<LeaveRequest>) =>
    storage.update<LeaveRequest>(STORAGE_KEYS.LEAVE_REQUESTS, id, updates),
  delete: (id: string) => storage.delete(STORAGE_KEYS.LEAVE_REQUESTS, id),
};

export const leaveBalanceStorage = {
  getAll: () => storage.get<LeaveBalance>(STORAGE_KEYS.LEAVE_BALANCES),
  getByEmployee: (employeeId: string) => {
    const balances = storage.get<LeaveBalance>(STORAGE_KEYS.LEAVE_BALANCES);
    return (
      balances.find((b) => b.employeeId === employeeId) || {
        employeeId,
        vacation: 15,
        sick: 10,
        personal: 5,
      }
    );
  },
  set: (balance: LeaveBalance) => {
    const balances = storage.get<LeaveBalance>(STORAGE_KEYS.LEAVE_BALANCES);
    const index = balances.findIndex(
      (b) => b.employeeId === balance.employeeId,
    );
    if (index !== -1) {
      balances[index] = balance;
    } else {
      balances.push(balance);
    }
    storage.set(STORAGE_KEYS.LEAVE_BALANCES, balances);
  },
};
