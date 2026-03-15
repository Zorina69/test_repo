import { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { axiosInstance } from '../../../lib/axios';

/**
 * Hook to manage evaluation file upload logic
 * Handles file selection, validation, and API requests
 */
export const useEvaluationUpload = (lecturers) => {
  const [selectedLecturers, setSelectedLecturers] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const fileInputRef = useRef(null);

  /**
   * Toggle lecturer selection
   * @param {string|number} lecturerId
   */
  const toggleLecturerSelection = (lecturerId) => {
    setSelectedLecturers(prev => {
      if (prev.includes(lecturerId)) {
        return prev.filter(id => id !== lecturerId);
      }
      return [...prev, lecturerId];
    });
  };

  /**
   * Select or deselect all lecturers
   * @param {number} totalCount - Total number of lecturers to select
   */
  const toggleSelectAll = (totalCount) => {
    if (selectedLecturers.length === totalCount && totalCount > 0) {
      setSelectedLecturers([]);
    } else {
      // Get all lecturer IDs from the displayed lecturers
      const allIds = lecturers.map(lec => lec.id);
      setSelectedLecturers(allIds);
    }
  };

  /**
   * Validate and handle file selection
   * @param {File} file
   * @returns {boolean} - True if file is valid
   */
  const validateFile = (file) => {
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
    ];

    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls)$/)) {
      toast.error('Please upload an Excel file (.xlsx or .xls)');
      return false;
    }

    return true;
  };

  /**
   * Handle file selection from input
   * @param {Event} e - File input change event
   */
  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!validateFile(file)) {
      return;
    }

    await uploadEvaluationFile(file);
  };

  /**
   * Upload evaluation file to server
   * @param {File} file
   * @param {Function} onSuccess - Callback on successful upload
   */
  const uploadEvaluationFile = async (file, onSuccess) => {
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Get the names of selected lecturers (if any selected)
      if (selectedLecturers.length > 0) {
        const selectedLecturerNames = lecturers
          .filter(lec => selectedLecturers.includes(lec.id))
          .map(lec => lec.name);

        formData.append('lecturer_names', JSON.stringify(selectedLecturerNames));
      }

      const response = await axiosInstance.post('/evaluations/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        },
      });

      toast.success('Evaluation uploaded successfully!');
      setSelectedLecturers([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      if (onSuccess) {
        onSuccess(response.data);
      }
    } catch (error) {
      console.error('Upload error:', error);
      const errorMsg =
        error.response?.data?.error || error.message || 'Failed to upload evaluation';
      toast.error(errorMsg);
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  /**
   * Trigger file input dialog
   */
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Clear selection and file input
   */
  const resetUpload = () => {
    setSelectedLecturers([]);
    setUploadProgress(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return {
    selectedLecturers,
    isUploading,
    uploadProgress,
    fileInputRef,
    toggleLecturerSelection,
    toggleSelectAll,
    handleFileSelect,
    handleUploadClick,
    resetUpload,
    validateFile,
  };
};
