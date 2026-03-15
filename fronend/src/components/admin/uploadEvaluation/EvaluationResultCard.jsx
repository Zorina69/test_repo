import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Star, Calendar, BookOpen, Users, Mail, Sparkles } from 'lucide-react';

/**
 * Enhanced evaluation result card with detailed lecturer information
 * Displays name, email, academic details, groups, and ratings with expandable details
 */
export default function EvaluationResultCard({
  evaluation,
  onSelect,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!evaluation) return null;

  const classes = evaluation.classes || [];
  
  // Calculate total/average rating
  const totalRating = classes.length > 0
    ? (classes.reduce((sum, c) => sum + (c.rating || 0), 0) / classes.length).toFixed(2)
    : 0;

  // Render star rating
  const renderStars = (rating, size = 'sm') => {
    const sizeClass = size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`${sizeClass} ${
          i < Math.round(rating)
            ? 'fill-yellow-400 text-yellow-400'
            : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-200 overflow-hidden">
      {/* Main Content */}
      <div
        className="p-6 cursor-pointer hover:bg-gray-50/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-4">
          {/* Left Section: Lecturer Info */}
          <div className="flex-1">
            {/* Header: Name and Email */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-gray-900">{evaluation.lecturerName}</h3>
                {totalRating >= 4 && (
                  <Sparkles className="w-5 h-5 text-amber-500" />
                )}
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Mail className="w-4 h-4" />
                <p className="text-sm">{evaluation.lecturerEmail}</p>
              </div>
            </div>

            {/* Academic Information Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 mb-4 pb-4 border-b border-gray-100">
              {/* Academic Year */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 p-2 bg-blue-50 rounded-lg">
                  <Calendar className="w-4 h-4 text-blue-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase font-bold text-gray-500 tracking-wide">Year</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {evaluation.academicYear || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Term */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 p-2 bg-green-50 rounded-lg">
                  <BookOpen className="w-4 h-4 text-green-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase font-bold text-gray-500 tracking-wide">Term</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {evaluation.term || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Course */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 p-2 bg-purple-50 rounded-lg">
                  <BookOpen className="w-4 h-4 text-purple-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase font-bold text-gray-500 tracking-wide">Course</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {evaluation.courseName || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Groups Count */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 p-2 bg-orange-50 rounded-lg">
                  <Users className="w-4 h-4 text-orange-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase font-bold text-gray-500 tracking-wide">Groups</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {classes.length} group{classes.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Groups List */}
            {classes.length > 0 && (
              <div className="mt-3">
                <p className="text-xs uppercase font-bold text-gray-500 mb-2 tracking-wide">Groups Evaluated</p>
                <div className="flex flex-wrap gap-2">
                  {classes.slice(0, 3).map((classItem, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 rounded-full px-3 py-1.5 text-xs text-blue-800 font-medium"
                    >
                      <span>{classItem.groupName || classItem.className || `G${idx + 1}`}</span>
                    </div>
                  ))}
                  {classes.length > 3 && (
                    <div className="inline-flex items-center gap-1 bg-gray-100 border border-gray-300 rounded-full px-3 py-1.5 text-xs text-gray-700 font-medium">
                      +{classes.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Section: Total Points */}
          <div className="text-center flex-shrink-0 flex flex-col items-center">
            <div className="mb-3">
              <div className="flex items-center justify-center gap-0.5 mb-2">
                {renderStars(totalRating, 'lg')}
              </div>
              <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                {totalRating}
              </p>
              <p className="text-xs text-gray-500 font-medium">out of 5</p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(evaluation);
              }}
              className="w-full px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 active:scale-95"
            >
              View Details
            </button>
          </div>

          {/* Expand Icon */}
          <div className="flex-shrink-0 flex items-center justify-center">
            {isExpanded ? (
              <ChevronDown className="w-6 h-6 text-gray-400 group-hover:text-gray-600 transition-colors" />
            ) : (
              <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-gray-600 transition-colors" />
            )}
          </div>
        </div>
      </div>

      {/* Expanded Details Section */}
      {isExpanded && classes.length > 0 && (
        <div className="border-t border-gray-100 bg-gradient-to-b from-gray-50 to-white px-6 py-4">
          <p className="text-sm font-bold text-gray-900 mb-4 tracking-wide uppercase">Detailed Group Ratings</p>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {classes.map((classItem, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg p-4 border border-gray-200 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 mb-2">
                      {classItem.groupName || classItem.className || `Group ${idx + 1}`}
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {classItem.course && (
                        <div>
                          <p className="text-xs uppercase font-bold text-gray-600">Course</p>
                          <p className="text-gray-900">{classItem.course}</p>
                        </div>
                      )}
                      {classItem.specialization && (
                        <div>
                          <p className="text-xs uppercase font-bold text-gray-600">Specialization</p>
                          <p className="text-gray-900">{classItem.specialization}</p>
                        </div>
                      )}
                      {classItem.academicYear && (
                        <div>
                          <p className="text-xs uppercase font-bold text-gray-600">Year</p>
                          <p className="text-gray-900">{classItem.academicYear}</p>
                        </div>
                      )}
                      {classItem.term && (
                        <div>
                          <p className="text-xs uppercase font-bold text-gray-600">Term</p>
                          <p className="text-gray-900">{classItem.term}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="flex items-center justify-end gap-0.5 mb-1">
                      {renderStars(classItem.rating || 0)}
                    </div>
                    <p className="text-2xl font-bold text-blue-600">{classItem.rating || 0}</p>
                    <p className="text-xs text-gray-500 font-medium">rating</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
