import axios from "axios";
import type { LeaveBalance } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const API_URL = `${API_BASE_URL}/leaveBalances`;

export const getLeaveBalances = async (): Promise<LeaveBalance[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const getLeaveBalance = async (
  employeeId: string,
): Promise<LeaveBalance> => {
  const response = await axios.get(`${API_URL}/${employeeId}`);
  return response.data;
};

export const updateLeaveBalance = async (
  employeeId: string,
  balance: Partial<LeaveBalance>,
): Promise<LeaveBalance> => {
  const response = await axios.put(`${API_URL}/${employeeId}`, balance);
  return response.data;
};
