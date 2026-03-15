import { axiosInstance } from '../lib/axios';

/**
 * Get all uploaded evaluations
 */
export async function listEvaluations(params = {}) {
  const res = await axiosInstance.get('/evaluations', { params });
  return res.data;
}

/**
 * Get evaluation details by ID
 */
export async function getEvaluationDetail(evaluationId) {
  const res = await axiosInstance.get(`/evaluations/${evaluationId}`);
  return res.data;
}

/**
 * Get evaluation results by evaluation ID
 */
export async function getEvaluationResults(evaluationId) {
  const res = await axiosInstance.get(`/evaluations/${evaluationId}/results`);
  return res.data;
}

/**
 * Get lecturer evaluation PDF
 */
export async function getLecturerEvaluationPDF(evaluationId, lecturerId) {
  const res = await axiosInstance.get(
    `/evaluations/${evaluationId}/lecturer/${lecturerId}/pdf`,
    { responseType: 'blob' }
  );
  return res.data;
}

/**
 * Upload evaluation file
 */
export async function uploadEvaluation(file, lecturerNames = []) {
  const formData = new FormData();
  formData.append('file', file);
  if (lecturerNames.length > 0) {
    formData.append('lecturer_names', JSON.stringify(lecturerNames));
  }
  
  const res = await axiosInstance.post('/evaluations/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}
