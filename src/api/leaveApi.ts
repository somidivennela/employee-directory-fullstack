import axios from "axios";
import type { LeaveRequest } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const API_URL = `${API_BASE_URL}/leaveRequests`;

export const getLeaveRequests = async (): Promise<LeaveRequest[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const createLeaveRequest = async (
  leaveRequest: LeaveRequest,
): Promise<LeaveRequest> => {
  const response = await axios.post(API_URL, leaveRequest);
  return response.data;
};

export const updateLeaveRequest = async (
  id: string,
  leaveRequest: Partial<LeaveRequest>,
): Promise<LeaveRequest> => {
  const response = await axios.put(`${API_URL}/${id}`, leaveRequest);
  return response.data;
};

export const deleteLeaveRequest = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
