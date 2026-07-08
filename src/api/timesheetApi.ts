import axios from "axios";
import type { TimesheetEntry } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const API_URL = `${API_BASE_URL}/timesheets`;

export const getTimesheets = async (): Promise<TimesheetEntry[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const createTimesheet = async (
  timesheet: TimesheetEntry,
): Promise<TimesheetEntry> => {
  const response = await axios.post(API_URL, timesheet);
  return response.data;
};

export const updateTimesheet = async (
  id: string,
  timesheet: Partial<TimesheetEntry>,
): Promise<TimesheetEntry> => {
  const response = await axios.put(`${API_URL}/${id}`, timesheet);
  return response.data;
};

export const deleteTimesheet = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
