import React, { useState } from 'react';
import { AlertCircle, Loader, ChevronDown, ChevronRight } from 'lucide-react';

/**
 * Table component for displaying uploaded evaluations from the database
 * Shows evaluation records with lecturer info, classes, upload date, and status
 */
export default function EvaluationUploadsTable({
  evaluations = [],
  isLoading = false,
  formatDate,
}) {
  const [expandedEvaluations, setExpandedEvaluations] = useState({});

  const toggleExpand = (evaluationId) => {
    setExpandedEvaluations(prev => ({
      ...prev,
      [evaluationId]: !prev[evaluationId],
    }));
  };

  const getStatusBadgeColor = (status) => {
    const statusColors = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      processing: 'bg-blue-100 text-blue-800',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <p className="text-sm font-semibold text-gray-700">Uploaded Evaluations</p>
        </div>
        <div className="p-12 text-center">
          <Loader className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-gray-600">Loading evaluation uploads...</p>
        </div>
      </div>
    );
  }

  if (evaluations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <p className="text-sm font-semibold text-gray-700">Uploaded Evaluations (0)</p>
        </div>
        <div className="p-12 text-center">
          <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">No evaluation uploads found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <p className="text-sm font-semibold text-gray-700">
          Uploaded Evaluations ({evaluations.length})
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Lecturer Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Course
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Year
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Upload Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Classes
              </th>
            </tr>
          </thead>
          <tbody>
            {evaluations.map((evaluation) => {
              const isExpanded = expandedEvaluations[evaluation.evaluationId];
              const hasClasses = evaluation.classes && evaluation.classes.length > 0;

              return (
                <React.Fragment key={evaluation.evaluationId}>
                  {/* Evaluation Record Row */}
                  <tr className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{evaluation.lecturerName}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {evaluation.lecturerEmail}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {evaluation.courseName}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {evaluation.academicYear}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(
                          evaluation.status
                        )}`}
                      >
                        {evaluation.status.charAt(0).toUpperCase() + evaluation.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(evaluation.uploadDate)}
                    </td>
                    <td className="px-6 py-4">
                      {hasClasses ? (
                        <button
                          onClick={() => toggleExpand(evaluation.evaluationId)}
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                          <span>{evaluation.classes.length} class{evaluation.classes.length !== 1 ? 'es' : ''}</span>
                        </button>
                      ) : (
                        <span className="text-gray-500 text-sm">No classes</span>
                      )}
                    </td>
                  </tr>

                  {/* Classes/Groups Rows */}
                  {isExpanded && hasClasses && (
                    <>
                      {evaluation.classes.map((classItem, classIdx) => (
                        <tr
                          key={`${evaluation.evaluationId}-class-${classIdx}`}
                          className="bg-gray-50 border-b border-gray-200 hover:bg-gray-100 transition-colors"
                        >
                          <td colSpan="7" className="px-6 py-3">
                            <div className="ml-4 space-y-2">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <p className="text-gray-500 text-xs uppercase">Class</p>
                                  <p className="font-medium text-gray-900">{classItem.className}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500 text-xs uppercase">Course</p>
                                  <p className="font-medium text-gray-900">{classItem.course}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500 text-xs uppercase">Specialization</p>
                                  <p className="font-medium text-gray-900">{classItem.specialization}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500 text-xs uppercase">Group</p>
                                  <p className="font-medium text-gray-900">{classItem.groupName}</p>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
