import axios from "axios";
import type { Course } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const API_URL = `${API_BASE_URL}/courses`;

export const getCourses = async (): Promise<Course[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const createCourse = async (course: Course): Promise<Course> => {
  const response = await axios.post(API_URL, course);
  return response.data;
};

export const updateCourse = async (
  id: string,
  course: Partial<Course>,
): Promise<Course> => {
  const response = await axios.put(`${API_URL}/${id}`, course);
  return response.data;
};

export const deleteCourse = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
