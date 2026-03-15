import React, { useState, useRef } from 'react';
import { X, Upload, Loader, AlertCircle, Check, FileIcon, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEvaluationLecturers } from '../../../hooks/admin/uploadEvaluation';
import { axiosInstance } from '../../../lib/axios';

/**
 * Enhanced modal form for uploading evaluations
 * Step-by-step process: Select Lecturer -> Upload File -> Confirm -> Submit
 */
export default function UploadEvaluationForm({
  isOpen,
  onClose,
  onUploadSuccess,
}) {
  const [step, setStep] = useState(1); // 1: Select Lecturer, 2: Upload File, 3: Confirm
  const [searchInput, setSearchInput] = useState('');
  const [selectedLecturer, setSelectedLecturer] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const fileInputRef = useRef(null);
  const dragRef = useRef(null);

  const { filteredLecturers, handleSearch: handleLecturerSearch } = useEvaluationLecturers();

  // Handle lecturer search
  const handleSearchInput = (e) => {
    const value = e.target.value;
    setSearchInput(value);
    handleLecturerSearch(value);
    setShowSuggestions(value.length > 0);
  };

  // Select lecturer and move to next step
  const handleSelectLecturer = (lecturer) => {
    setSelectedLecturer(lecturer);
    setSearchInput(lecturer.name);
    setShowSuggestions(false);
    setStep(2);
  };

  // Handle drag over
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragRef.current) {
      dragRef.current.classList.add('bg-blue-50', 'border-blue-400');
    }
  };

  // Handle drag leave
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragRef.current) {
      dragRef.current.classList.remove('bg-blue-50', 'border-blue-400');
    }
  };

  // Handle drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragRef.current) {
      dragRef.current.classList.remove('bg-blue-50', 'border-blue-400');
    }

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelected(files[0]);
    }
  };

  // Handle file selection
  const handleFileSelected = (file) => {
    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
    ];

    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls)$/)) {
      toast.error('Please upload an Excel file (.xlsx or .xls)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setSelectedFile(file);
  };

  // Handle file input change
  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelected(file);
    }
  };

  // Remove selected file
  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle upload submission
  const handleSubmitUpload = async () => {
    if (!selectedLecturer || !selectedFile) {
      toast.error('Please select both lecturer and file');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('lecturer_names', JSON.stringify([selectedLecturer.name]));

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

      console.log('Upload response:', response.data);
      
      toast.success('Evaluation uploaded successfully!');
      setTimeout(() => {
        // Pass the evaluation_id from the upload response
        onUploadSuccess?.(response.data?.evaluation_id);
        resetForm();
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Upload error:', error);
      const errorMsg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Failed to upload evaluation';
      toast.error(errorMsg);
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  // Reset form
  const resetForm = () => {
    setStep(1);
    setSearchInput('');
    setSelectedLecturer(null);
    setSelectedFile(null);
    setShowSuggestions(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle close
  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Upload Evaluation</h2>
            <p className="text-blue-100 text-sm mt-1">Step {step} of 3</p>
          </div>
          <button
            onClick={handleClose}
            disabled={isUploading}
            className="text-blue-100 hover:text-white transition-colors disabled:opacity-50"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Indicator */}
        <div className="bg-blue-50 border-b border-blue-200 p-4">
          <div className="flex items-center justify-between gap-2 max-w-md">
            {[1, 2, 3].map((s) => (
              <React.Fragment key={s}>
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full font-semibold text-sm ${
                    s < step
                      ? 'bg-green-500 text-white'
                      : s === step
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {s < step ? <Check className="w-5 h-5" /> : s}
                </div>
                {s < 3 && (
                  <div
                    className={`flex-1 h-1 ${
                      s < step ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  ></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Step 1: Select Lecturer */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Select Lecturer
                </label>
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search lecturer by name..."
                      value={searchInput}
                      onChange={handleSearchInput}
                      onFocus={() => searchInput.length > 0 && setShowSuggestions(true)}
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>

                  {/* Suggestions Dropdown */}
                  {showSuggestions && filteredLecturers.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-gray-300 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                      {filteredLecturers.map((lecturer) => (
                        <button
                          key={lecturer.id}
                          onClick={() => handleSelectLecturer(lecturer)}
                          className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <p className="font-semibold text-gray-900">{lecturer.name}</p>
                          <p className="text-sm text-gray-600">{lecturer.email}</p>
                        </button>
                      ))}
                    </div>
                  )}

                  {showSuggestions && filteredLecturers.length === 0 && searchInput.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-gray-300 rounded-lg shadow-lg z-10 p-4 text-center">
                      <p className="text-gray-600">No lecturers found</p>
                    </div>
                  )}
                </div>
              </div>

              {selectedLecturer && (
                <div className="mt-6 p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Check className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-green-900">{selectedLecturer.name}</p>
                      <p className="text-sm text-green-800">{selectedLecturer.email}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mt-6">
                <p className="text-sm text-blue-900">
                  <strong>Tip:</strong> Start typing the lecturer's name to search and select from the list.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Upload File */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Upload Excel File
                </label>

                {!selectedFile ? (
                  <div
                    ref={dragRef}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <div className="flex justify-center mb-3">
                      <Upload className="w-12 h-12 text-gray-400" />
                    </div>
                    <p className="font-semibold text-gray-900 mb-1">
                      Drag and drop your file here
                    </p>
                    <p className="text-sm text-gray-600 mb-3">or click to browse</p>
                    <p className="text-xs text-gray-500">
                      Supported formats: .xlsx, .xls (Max 10MB)
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <FileIcon className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                        <div>
                          <p className="font-semibold text-green-900">{selectedFile.name}</p>
                          <p className="text-sm text-green-700 mt-1">
                            {(selectedFile.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleRemoveFile}
                        className="text-green-600 hover:text-green-800 transition-colors"
                        title="Remove file"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-600 p-4">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> The Excel file should contain evaluation data matching the selected lecturer. Check the file format requirements with your administrator.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                <h3 className="font-semibold text-gray-900 mb-4">Review Your Upload</h3>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 flex-shrink-0 mt-0.5">
                      <Check className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-gray-600">Lecturer</p>
                      <p className="font-semibold text-gray-900">{selectedLecturer?.name}</p>
                      <p className="text-sm text-gray-600">{selectedLecturer?.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 flex-shrink-0 mt-0.5">
                      <FileIcon className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-gray-600">File</p>
                      <p className="font-semibold text-gray-900">{selectedFile?.name}</p>
                      <p className="text-sm text-gray-600">
                        {(selectedFile?.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border-l-4 border-amber-600 p-4">
                <p className="text-sm text-amber-900">
                  <strong>Ready to upload?</strong> Click the upload button below to proceed.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex justify-between gap-3">
          <button
            onClick={handleClose}
            disabled={isUploading}
            className="px-6 py-2 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>

          <div className="flex gap-3">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                disabled={isUploading}
                className="px-6 py-2 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 disabled:opacity-50 transition-colors"
              >
                Back
              </button>
            )}

            {step === 1 && (
              <button
                onClick={() => setStep(2)}
                disabled={!selectedLecturer}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            )}

            {step === 2 && (
              <button
                onClick={() => setStep(3)}
                disabled={!selectedFile}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Review
              </button>
            )}

            {step === 3 && (
              <button
                onClick={handleSubmitUpload}
                disabled={isUploading}
                className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isUploading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Uploading... {uploadProgress}%
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Upload Progress Bar */}
        {isUploading && (
          <div className="bg-blue-50 p-4 border-t border-blue-200">
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
