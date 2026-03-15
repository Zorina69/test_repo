import React from 'react';
import { Upload, Loader } from 'lucide-react';

/**
 * Header component for Upload Evaluation page
 * Displays title, description, and upload button
 */
export default function EvaluationHeader({
  selectedCount = 0,
  isUploading = false,
  uploadProgress = null,
  onUploadClick,
  disabled = false,
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <Upload className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Upload Evaluation</h1>
            <p className="text-gray-600 mt-1">Upload Course Evaluation to each lecturer</p>
          </div>
        </div>
        <button
          onClick={onUploadClick}
          disabled={isUploading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2 whitespace-nowrap"
        >
          {isUploading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              {uploadProgress !== null && `${uploadProgress}%`}
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Upload Files
            </>
          )}
        </button>
      </div>
    </div>
  );
}
