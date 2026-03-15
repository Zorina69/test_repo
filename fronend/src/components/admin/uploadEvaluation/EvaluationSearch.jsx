import React from 'react';
import { Search } from 'lucide-react';

/**
 * Search component for filtering lecturers
 * Provides real-time search functionality
 */
export default function EvaluationSearch({
  searchQuery = '',
  onSearchChange,
  placeholder = 'Search lecturer by name',
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        />
      </div>
    </div>
  );
}
