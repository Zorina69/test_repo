import { useState, useEffect } from 'react';
import { listLecturers } from '../../../services/lecturer.service';
import { listCourseMappings } from '../../../services/courseMapping.service';
import toast from 'react-hot-toast';

/**
 * Hook to manage lecturer data for evaluation upload
 * Handles fetching lecturers and their related classes/groups
 */
export const useEvaluationLecturers = () => {
  const [lecturers, setLecturers] = useState([]);
  const [filteredLecturers, setFilteredLecturers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch lecturers and their related classes/groups on component mount
  useEffect(() => {
    fetchLecturersWithClasses();
  }, []);

  /**
   * Fetch lecturers and their related course mappings (classes/groups)
   */
  const fetchLecturersWithClasses = async () => {
    setIsLoading(true);
    try {
      // Fetch all lecturers
      const lecturersResponse = await listLecturers({ limit: 1000 });
      const lecturerList = lecturersResponse.data || lecturersResponse || [];

      // Fetch all course mappings
      const mappingsResponse = await listCourseMappings({ limit: 10000 });
      const mappings = mappingsResponse.data || mappingsResponse || [];

      // Normalize lecturer data
      const normalizedLecturers = (Array.isArray(lecturerList) ? lecturerList : [])
        .map((lec, idx) => ({
          id: lec.id || idx,
          name: lec.name || lec.full_name_english || lec.email?.split('@')[0] || 'Unknown',
          email: lec.email || '',
          status: lec.status || 'active',
          // Get classes/groups related to this lecturer
          classes: getRelatedClasses(lec.id, mappings),
        }));

      setLecturers(normalizedLecturers);
      setFilteredLecturers(normalizedLecturers);
    } catch (error) {
      console.error('Error fetching lecturers and classes:', error);
      toast.error('Failed to load lecturers and classes');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Get all classes/groups related to a lecturer
   * @param {string|number} lecturerId
   * @param {Array} mappings - All course mappings
   * @returns {Array} - Classes related to the lecturer
   */
  const getRelatedClasses = (lecturerId, mappings) => {
    if (!lecturerId || !Array.isArray(mappings)) return [];

    return mappings
      .filter(mapping => {
        // Check if lecturer is in the lecturers array of this mapping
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
   * Handle search and filtering by lecturer name or email
   */
  const handleSearch = (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredLecturers(lecturers);
      return;
    }

    const filtered = lecturers.filter(
      lec =>
        lec.name.toLowerCase().includes(query.toLowerCase()) ||
        lec.email.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredLecturers(filtered);
  };

  return {
    lecturers,
    filteredLecturers,
    searchQuery,
    isLoading,
    handleSearch,
    fetchLecturersWithClasses,
    setLecturers,
  };
};
