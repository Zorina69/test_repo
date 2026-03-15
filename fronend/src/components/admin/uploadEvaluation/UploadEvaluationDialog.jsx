import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useEvaluationLecturers, useEvaluationUpload } from '../../../hooks/admin/uploadEvaluation';
import {
  EvaluationHeader,
  EvaluationSearch,
  EvaluationTable,
} from '../uploadEvaluation';

/**
 * Modal Dialog wrapper for Upload Evaluation
 * Can be integrated into any management page
 */
export default function UploadEvaluationDialog({
  open = false,
  onOpenChange,
}) {
  const {
    filteredLecturers,
    searchQuery,
    isLoading,
    handleSearch,
    fetchLecturers,
  } = useEvaluationLecturers();

  const {
    selectedLecturers,
    isUploading,
    uploadProgress,
    fileInputRef,
    toggleLecturerSelection,
    toggleSelectAll,
    handleFileSelect,
    handleUploadClick,
  } = useEvaluationUpload(filteredLecturers);

  const handleClose = () => {
    onOpenChange(false);
  };

  const handleUploadSuccess = () => {
    // Refresh data and close after successful upload
    fetchLecturers();
    setTimeout(() => {
      handleClose();
    }, 1000);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header with Close Button */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Upload Evaluation</h2>
            <p className="text-gray-600 text-sm mt-1">
              Upload Course Evaluation to each lecturer
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Header Component with Upload Button */}
          <EvaluationHeader
            selectedCount={selectedLecturers.length}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
            onUploadClick={handleUploadClick}
            disabled={selectedLecturers.length === 0}
          />

          {/* Search Component */}
          <EvaluationSearch
            searchQuery={searchQuery}
            onSearchChange={handleSearch}
          />

          {/* Table Component */}
          <EvaluationTable
            lecturers={filteredLecturers}
            selectedLecturers={selectedLecturers}
            isLoading={isLoading}
            onSelectLecturer={toggleLecturerSelection}
            onSelectAll={toggleSelectAll}
          />

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>Note:</strong> Select lecturers and upload an Excel file (.xlsx or .xls) 
              containing evaluation data. The file should have lecturer names or IDs matching 
              the selected lecturers.
            </p>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-6 flex justify-end gap-3">
          <button
            onClick={handleClose}
            className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
