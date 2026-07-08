import axios from "axios";
import type { Employee } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const API_URL = `${API_BASE_URL}/employees`;

export const getEmployees = async (): Promise<Employee[]> => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error("API Error fetching employees:", error);
    throw error;
  }
};

export const createEmployee = async (employee: Employee): Promise<Employee> => {
  try {
    const response = await axios.post(API_URL, employee);
    return response.data;
  } catch (error) {
    console.error("API Error creating employee:", error);
    throw error;
  }
};

export const updateEmployee = async (
  id: string,
  employee: Partial<Employee>,
): Promise<Employee> => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, employee);
    return response.data;
  } catch (error) {
    console.error("API Error updating employee:", error);
    throw error;
  }
};

export const deleteEmployee = async (id: string): Promise<void> => {
  try {
    await axios.delete(`${API_URL}/${id}`);
  } catch (error) {
    console.error("API Error deleting employee:", error);
    throw error;
  }
};
