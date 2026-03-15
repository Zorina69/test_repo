// import React, { useState } from 'react';
// import { AlertCircle, Loader, ChevronDown, ChevronRight } from 'lucide-react';

// /**
//  * Table component for displaying lecturers and their related classes/groups
//  * Supports selection and expandable class list for each lecturer
//  */
// export default function EvaluationTable({
//   lecturers = [],
//   selectedLecturers = [],
//   isLoading = false,
//   onSelectLecturer,
//   onSelectAll,
//   showEvaluationData = false,
// }) {
//   const [expandedLecturers, setExpandedLecturers] = useState({});

//   const isAllSelected =
//     selectedLecturers.length === lecturers.length && lecturers.length > 0;

//   const handleSelectAll = () => {
//     onSelectAll(lecturers.length);
//   };

//   const toggleExpand = (lecturerId) => {
//     setExpandedLecturers(prev => ({
//       ...prev,
//       [lecturerId]: !prev[lecturerId],
//     }));
//   };

//   if (isLoading) {
//     return (
//       <div className="bg-white rounded-lg shadow-sm overflow-hidden">
//         <div className="p-4 border-b border-gray-200">
//           <p className="text-sm font-semibold text-gray-700">Loading...</p>
//         </div>
//         <div className="p-12 text-center">
//           <Loader className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
//           <p className="text-gray-600">Loading lecturers and classes...</p>
//         </div>
//       </div>
//     );
//   }

//   if (lecturers.length === 0) {
//     return (
//       <div className="bg-white rounded-lg shadow-sm overflow-hidden">
//         <div className="p-4 border-b border-gray-200">
//           <p className="text-sm font-semibold text-gray-700">Lecturer List (0)</p>
//         </div>
//         <div className="p-12 text-center">
//           <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
//           <p className="text-gray-600">No lecturers found</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-lg shadow-sm overflow-hidden">
//       <div className="p-4 border-b border-gray-200">
//         <p className="text-sm font-semibold text-gray-700">
//           Lecturer List ({lecturers.length})
//           {selectedLecturers.length > 0 && (
//             <span className="ml-2 text-blue-600">
//               {selectedLecturers.length} selected
//             </span>
//           )}
//         </p>
//       </div>

//       <div className="overflow-x-auto">
//         <table className="w-full">
//           <thead className="bg-gray-50 border-b border-gray-200">
//             <tr>
//               {!showEvaluationData && (
//                 <th className="px-6 py-3 text-left">
//                   <input
//                     type="checkbox"
//                     checked={isAllSelected}
//                     onChange={handleSelectAll}
//                     className="w-4 h-4 rounded border-gray-300 cursor-pointer text-blue-600 focus:ring-2 focus:ring-blue-500"
//                     title={isAllSelected ? 'Deselect all' : 'Select all'}
//                   />
//                 </th>
//               )}
//               <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
//                 Lecturer Name
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
//                 Email
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
//                 Status
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
//                 Classes & Groups
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {lecturers.map((lecturer) => {
//               const isExpanded = expandedLecturers[lecturer.id];
//               const hasClasses = lecturer.classes && lecturer.classes.length > 0;

//               return (
//                 <React.Fragment key={lecturer.id}>
//                   {/* Lecturer Row */}
//                   <tr
//                     className={`border-b border-gray-200 hover:bg-gray-50 transition-colors ${
//                       selectedLecturers.includes(lecturer.id) ? 'bg-blue-50' : ''
//                     }`}
//                   >
//                     {!showEvaluationData && (
//                       <td className="px-6 py-4">
//                         <input
//                           type="checkbox"
//                           checked={selectedLecturers.includes(lecturer.id)}
//                           onChange={() => onSelectLecturer(lecturer.id)}
//                           className="w-4 h-4 rounded border-gray-300 cursor-pointer text-blue-600 focus:ring-2 focus:ring-blue-500"
//                         />
//                       </td>
//                     )}
//                     <td className="px-6 py-4">
//                       <div>
//                         <p className="font-medium text-gray-900">{lecturer.name}</p>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-600">
//                       {lecturer.email}
//                     </td>
//                     <td className="px-6 py-4">
//                       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                         lecturer.status === 'active'
//                           ? 'bg-green-100 text-green-800'
//                           : 'bg-gray-100 text-gray-800'
//                       }`}>
//                         {lecturer.status || 'active'}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4">
//                       {hasClasses ? (
//                         <button
//                           onClick={() => toggleExpand(lecturer.id)}
//                           className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
//                         >
//                           {isExpanded ? (
//                             <ChevronDown className="w-4 h-4" />
//                           ) : (
//                             <ChevronRight className="w-4 h-4" />
//                           )}
//                           <span>{lecturer.classes.length} class{lecturer.classes.length !== 1 ? 'es' : ''}</span>
//                         </button>
//                       ) : (
//                         <span className="text-gray-500 text-sm">No classes</span>
//                       )}
//                     </td>
//                   </tr>

//                   {/* Classes/Groups Rows */}
//                   {isExpanded && hasClasses && (
//                     <>
//                       {lecturer.classes.map((classItem, classIdx) => (
//                         <tr
//                           key={`${lecturer.id}-class-${classIdx}`}
//                           className="bg-gray-50 border-b border-gray-200 hover:bg-gray-100 transition-colors"
//                         >
//                           <td colSpan="1" className="px-6 py-3"></td>
//                           <td colSpan="3" className="px-6 py-3">
//                             <div className="ml-4 space-y-2">
//                               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
//                                 <div>
//                                   <p className="text-gray-500 text-xs uppercase">Class</p>
//                                   <p className="font-medium text-gray-900">{classItem.className}</p>
//                                 </div>
//                                 <div>
//                                   <p className="text-gray-500 text-xs uppercase">Course</p>
//                                   <p className="font-medium text-gray-900">{classItem.course}</p>
//                                 </div>
//                                 <div>
//                                   <p className="text-gray-500 text-xs uppercase">Year</p>
//                                   <p className="font-medium text-gray-900">{classItem.academicYear}</p>
//                                 </div>
//                                 <div>
//                                   <p className="text-gray-500 text-xs uppercase">Term</p>
//                                   <p className="font-medium text-gray-900">{classItem.term}</p>
//                                 </div>
//                                 <div>
//                                   <p className="text-gray-500 text-xs uppercase">Specialization</p>
//                                   <p className="font-medium text-gray-900">{classItem.specialization}</p>
//                                 </div>
//                                 <div>
//                                   <p className="text-gray-500 text-xs uppercase">Group</p>
//                                   <p className="font-medium text-gray-900">{classItem.groupName}</p>
//                                 </div>
//                               </div>
//                             </div>
//                           </td>
//                         </tr>
//                       ))}
//                     </>
//                   )}
//                 </React.Fragment>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }
