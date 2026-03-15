import React, { useState, useMemo } from 'react';
import { Search, Loader, AlertCircle, Inbox } from 'lucide-react';
import EvaluationResultCard from './EvaluationResultCard';

/**
 * List of evaluation results with search and filter functionality
 */
export default function EvaluationResultsList({
  evaluations = [],
  isLoading = false,
  onSelectEvaluation,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter evaluations based on search
  const filteredEvaluations = useMemo(() => {
    if (!searchQuery.trim()) return evaluations;

    const query = searchQuery.toLowerCase();
    return evaluations.filter(
      evaluation =>
        evaluation.lecturer_name?.toLowerCase().includes(query) ||
        evaluation.lecturer_email?.toLowerCase().includes(query) ||
        evaluation.course_name?.toLowerCase().includes(query)
    );
  }, [evaluations, searchQuery]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600 font-medium">Loading evaluations...</p>
      </div>
    );
  }

  if (evaluations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <Inbox className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Evaluations Yet</h3>
        <p className="text-gray-600">
          Click the "Upload Evaluation" button to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by lecturer name, email, or course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Results */}
      {filteredEvaluations.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-200">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No Results Found</h3>
          <p className="text-gray-600">
            Try adjusting your search terms.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredEvaluations.map((evaluation) => (
            <EvaluationResultCard
              key={evaluation.id}
              evaluation={evaluation}
              onSelect={() => onSelectEvaluation?.(evaluation)}
            />
          ))}
        </div>
      )}

      {/* Results Count */}
      <div className="text-center text-sm text-gray-600">
        Showing {filteredEvaluations.length} of {evaluations.length} evaluations
      </div>
    </div>
  );
}
