import axios from "axios";
import type { Certification } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const API_URL = `${API_BASE_URL}/certifications`;

export const getCertifications = async (): Promise<Certification[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const createCertification = async (
  certification: Certification,
): Promise<Certification> => {
  const response = await axios.post(API_URL, certification);
  return response.data;
};

export const updateCertification = async (
  id: string,
  certification: Partial<Certification>,
): Promise<Certification> => {
  const response = await axios.put(`${API_URL}/${id}`, certification);
  return response.data;
};

export const deleteCertification = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
