import React, { useState } from 'react';
import { Upload, RefreshCw } from 'lucide-react';
import { useEvaluationUploads } from '../../hooks/admin/uploadEvaluation';
import {
  UploadEvaluationForm,
  EvaluationResultsList,
  EvaluationResultsDetail,
} from '../../components/admin/uploadEvaluation';

/**
 * Upload Evaluation Page
 * Manages the complete evaluation upload workflow and displays results
 */
export default function UploadEvaluation() {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { filteredEvaluations, isLoading, fetchEvaluations } = useEvaluationUploads();

  // Handle upload success
  const handleUploadSuccess = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    await fetchEvaluations();
    setIsRefreshing(false);
  };

  // Refresh evaluations
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    await fetchEvaluations();
    setIsRefreshing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Evaluation Management</h1>
              <p className="text-gray-600 mt-1">Upload and manage lecturer evaluations</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                onClick={() => setShowUploadForm(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:shadow-lg hover:from-blue-700 hover:to-blue-800 transition-all"
              >
                <Upload className="w-5 h-5" />
                Upload Evaluation
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        {filteredEvaluations.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
              <p className="text-gray-600 text-sm font-medium">Total Evaluations</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {filteredEvaluations.length}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-600">
              <p className="text-gray-600 text-sm font-medium">Lecturers Evaluated</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {new Set(filteredEvaluations.map(e => e.lecturer_id)).size}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-600">
              <p className="text-gray-600 text-sm font-medium">Average Rating</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {(
                  filteredEvaluations.reduce((sum, e) => {
                    const avg = e.classes?.length
                      ? e.classes.reduce((s, c) => s + (c.rating || 0), 0) / e.classes.length
                      : 0;
                    return sum + avg;
                  }, 0) / (filteredEvaluations.length || 1)
                ).toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {/* Results Section */}
        <EvaluationResultsList
          evaluations={filteredEvaluations}
          isLoading={isLoading}
          onSelectEvaluation={setSelectedEvaluation}
        />
      </div>

      {/* Upload Form Modal */}
      <UploadEvaluationForm
        isOpen={showUploadForm}
        onClose={() => setShowUploadForm(false)}
        onUploadSuccess={handleUploadSuccess}
      />

      {/* Details Modal */}
      {selectedEvaluation && (
        <EvaluationResultsDetail
          evaluation={selectedEvaluation}
          onClose={() => setSelectedEvaluation(null)}
        />
      )}
    </div>
  );
}
