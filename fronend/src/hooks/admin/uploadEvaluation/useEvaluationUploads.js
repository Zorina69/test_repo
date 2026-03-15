import { useState, useEffect } from 'react';
import { listEvaluations } from '../../../services/evaluation.service';
import { listLecturers } from '../../../services/lecturer.service';
import { listCourseMappings } from '../../../services/courseMapping.service';
import toast from 'react-hot-toast';

/**
 * Hook to manage evaluation upload records from the database
 * Fetches uploaded evaluations and enriches with lecturer and class information
 */
export const useEvaluationUploads = () => {
  const [evaluations, setEvaluations] = useState([]);
  const [filteredEvaluations, setFilteredEvaluations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch evaluation uploads on component mount
  useEffect(() => {
    fetchEvaluations();
  }, []);

  /**
   * Fetch evaluations from backend and enrich with lecturer/class data
   */
  const fetchEvaluations = async () => {
    setIsLoading(true);
    try {
      console.log('Fetching evaluations...');
      
      // Fetch evaluations and lecturers in parallel
      const [evaluationsResponse, lecturersResponse, mappingsResponse] = await Promise.all([
        listEvaluations({ limit: 1000 }),
        listLecturers({ limit: 1000 }),
        listCourseMappings({ limit: 10000 }),
      ]);

      console.log('Responses received:', { evaluationsResponse, lecturersResponse });

      // Handle different response formats for evaluations
      let evaluationsList = [];
      if (evaluationsResponse?.data && Array.isArray(evaluationsResponse.data)) {
        evaluationsList = evaluationsResponse.data;
      } else if (evaluationsResponse?.data?.data && Array.isArray(evaluationsResponse.data.data)) {
        evaluationsList = evaluationsResponse.data.data;
      } else if (Array.isArray(evaluationsResponse)) {
        evaluationsList = evaluationsResponse;
      }

      const lecturersList = lecturersResponse?.data 
        ? (Array.isArray(lecturersResponse.data) ? lecturersResponse.data : [])
        : (Array.isArray(lecturersResponse) ? lecturersResponse : []);
        
      const mappings = mappingsResponse?.data 
        ? (Array.isArray(mappingsResponse.data) ? mappingsResponse.data : [])
        : (Array.isArray(mappingsResponse) ? mappingsResponse : []);

      console.log('Parsed lists:', { evaluationsList: evaluationsList.length, lecturersList: lecturersList.length });

      // Create a map for quick lecturer lookup
      const lecturerMap = {};
      (Array.isArray(lecturersList) ? lecturersList : []).forEach(lec => {
        lecturerMap[lec.id] = {
          id: lec.id,
          name: lec.name || lec.full_name_english || 'Unknown',
          email: lec.email || '',
        };
      });

      // Enrich evaluations with lecturer and class information
      const enrichedEvaluations = (Array.isArray(evaluationsList) ? evaluationsList : [])
        .map((evaluation, idx) => {
          // Get lecturer information - handle multiple lecturers
          let lecturerName = 'Unknown';
          let lecturerEmail = '';
          let lecturerId = evaluation.lecturer_id;

          // If we have lecturer_ids array, use the first one
          if (Array.isArray(evaluation.lecturer_ids) && evaluation.lecturer_ids.length > 0) {
            const lecturer = lecturerMap[evaluation.lecturer_ids[0]];
            if (lecturer) {
              lecturerName = lecturer.name;
              lecturerEmail = lecturer.email;
              lecturerId = evaluation.lecturer_ids[0];
            }
          } else if (evaluation.lecturer_id && lecturerMap[evaluation.lecturer_id]) {
            const lecturer = lecturerMap[evaluation.lecturer_id];
            lecturerName = lecturer.name;
            lecturerEmail = lecturer.email;
          }

          // Get related classes/groups
          let relatedClasses = [];
          if (lecturerId) {
            relatedClasses = getRelatedClasses(lecturerId, mappings);
          }

          return {
            id: evaluation.id || evaluation.evaluationId || idx,
            evaluationId: evaluation.evaluationId || evaluation.id,
            lecturer_id: lecturerId,
            lecturerName: lecturerName,
            lecturerEmail: lecturerEmail,
            classes: relatedClasses,
            courseName: evaluation.courseName || 'N/A',
            className: evaluation.className || 'N/A',
            academicYear: evaluation.academicYear || '2025-2026',
            term: evaluation.term || 'Term I',
            status: evaluation.status || 'completed',
            uploadDate: evaluation.uploadDate || new Date().toISOString(),
            fileName: evaluation.fileName || 'evaluation.xlsx',
          };
        });

      console.log('Enriched evaluations:', enrichedEvaluations.length);
      
      setEvaluations(enrichedEvaluations);
      setFilteredEvaluations(enrichedEvaluations);
    } catch (error) {
      console.error('Error fetching evaluations:', error);
      console.error('Full error:', error);
      toast.error('Failed to load evaluation uploads: ' + (error.response?.data?.message || error.message));
      setEvaluations([]);
      setFilteredEvaluations([]);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Get all classes/groups related to a lecturer
   */
  const getRelatedClasses = (lecturerId, mappings) => {
    if (!lecturerId || !Array.isArray(mappings)) return [];

    return mappings
      .filter(mapping => {
        const lecturerIds = mapping.lecturer_ids || mapping.lecturers || [];
        const lecturerArray = Array.isArray(lecturerIds)
          ? lecturerIds
          : typeof lecturerIds === 'string'
            ? lecturerIds.split(',').map(id => parseInt(id))
            : [];

        return lecturerArray.includes(lecturerId) || lecturerArray.includes(String(lecturerId));
      })
      .map((mapping, idx) => ({
        id: mapping.id || idx,
        className: mapping.class_name || mapping.name || 'Unknown',
        course: mapping.course_name || mapping.course || 'N/A',
        academicYear: mapping.academic_year || '2025-2026',
        term: mapping.term || 'Term I',
        specialization: mapping.specialization_name || mapping.specialization || 'N/A',
        groupName: mapping.group_name || mapping.group || 'N/A',
      }));
  };

  /**
   * Handle search and filtering
   */
  const handleSearch = (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredEvaluations(evaluations);
      return;
    }

    const filtered = evaluations.filter(
      evaluation =>
        evaluation.lecturerName.toLowerCase().includes(query.toLowerCase()) ||
        evaluation.lecturerEmail.toLowerCase().includes(query.toLowerCase()) ||
        evaluation.courseName.toLowerCase().includes(query.toLowerCase()) ||
        evaluation.className.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredEvaluations(filtered);
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return {
    evaluations,
    filteredEvaluations,
    searchQuery,
    isLoading,
    handleSearch,
    fetchEvaluations,
    formatDate,
  };
};
