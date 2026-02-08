import React, { useState, useEffect } from 'react';
import { FaTrash, FaEdit } from 'react-icons/fa';
import {
  TextField,
  Button,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import '../styles/ExamManagement.css';

const ExamManagement = () => {
  const [exams, setExams] = useState([]);
  const [examName, setExamName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [totalTime, setTotalTime] = useState(30);
  const [passcode, setPasscode] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editExamId, setEditExamId] = useState('');
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    const adminEmail = localStorage.getItem('adminEmail');
    if (adminEmail === 'admin@gmail.com') {
      setIsSuperAdmin(true);
    }
  }, []);

  const handleApproveExam = async (examId) => {
    try {
      const response = await fetch(`http://localhost:4000/api/super-admin/approve-exam/${examId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvedBy: 'admin@gmail.com' }),
      });
      if (response.ok) {
        alert('Exam approved successfully');
        fetchExams();
      } else {
        alert('Failed to approve exam');
      }
    } catch (error) {
      console.error('Error approving exam:', error);
    }
  };

  // Fetch existing exams (filtered by admin if not super admin)
  const fetchExams = async () => {
    try {
      const adminEmail = localStorage.getItem('adminEmail');
      const response = await fetch(`http://localhost:4000/api/exams?adminEmail=${adminEmail || ''}`);
      if (!response.ok) throw new Error('Failed to fetch exams');
      const data = await response.json();
      setExams(data);
    } catch (error) {
      console.error('Error fetching exams:', error);
    }
  };

  // Fetch categories for dropdown
  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Handle exam creation
  const handleCreateExam = async () => {
    const adminEmail = localStorage.getItem('adminEmail');
    const data = {
      examName,
      categories: [selectedCategory],
      totalTime,
      passcode,
      createdBy: adminEmail
    };
    try {
      const response = await fetch('http://localhost:4000/api/create-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        alert('Exam added successfully');
        fetchExams();
        setExamName('');
        setSelectedCategory('');
        setTotalTime(30);
        setPasscode('');
      } else {
        const errorData = await response.json();
        alert(`Failed to create exam: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Error creating exam:', error);
      alert('Error creating exam');
    }
  };

  // Handle exam deletion
  const handleDeleteExam = async (examId) => {
    if (!window.confirm('Are you sure you want to delete this exam? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:4000/api/delete-exam/${examId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Exam deleted successfully');
        fetchExams();
      } else {
        alert('Failed to delete exam');
      }
    } catch (error) {
      console.error('Error deleting exam:', error);
      alert('Error deleting exam');
    }
  };

  // Handle delete all exams
  const handleDeleteAllExams = async () => {
    const confirmMessage = isSuperAdmin
      ? "SYSTEM WARNING: Are you sure you want to delete ALL exams in the database? This cannot be undone."
      : "Are you sure you want to delete all exams created by you? This cannot be undone.";

    if (!window.confirm(confirmMessage)) return;

    try {
      const response = await fetch('http://localhost:4000/api/delete-all-exams', {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('All exams deleted successfully');
        fetchExams();
      } else {
        alert('Failed to delete all exams');
      }
    } catch (error) {
      console.error('Error deleting all exams:', error);
      alert('Error deleting all exams');
    }
  };

  // Handle exam editing
  const handleEditExam = async () => {
    const data = { examName, categories: [selectedCategory], totalTime, passcode };
    try {
      const response = await fetch(`http://localhost:4000/api/edit-exam/${editExamId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        alert('Exam updated successfully');
        fetchExams();
        setIsEditing(false);
        setEditExamId('');
        setExamName('');
        setSelectedCategory('');
        setTotalTime(30);
        setPasscode('');
      } else {
        const errorData = await response.json();
        alert(`Failed to update exam: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Error updating exam:', error);
      alert('Error updating exam');
    }
  };

  // Update selected category
  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
  };

  // Get category names based on IDs
  const getCategoryNames = (categories) => {
    return categories.map((category) => category.name).join(', ');
  };

  useEffect(() => {
    fetchExams();
    fetchCategories();
  }, []);

  return (
    <div className="quiz-management">
      <h2>Exam Management</h2>



      {/* Create Exam Form - Hidden for Super Admin */}
      {!isSuperAdmin && (
        <div className="create-quiz">
          <TextField
            label="Exam Name"
            variant="outlined"
            fullWidth
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
            margin="normal"
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Category</InputLabel>
            <Select
              value={selectedCategory}
              onChange={handleCategoryChange}
              renderValue={(selected) => {
                const category = categories.find((cat) => cat._id === selected);
                return category ? category.name : 'Select a Category';
              }}
            >
              {categories.length === 0 ? (
                <MenuItem value="" disabled>
                  Loading categories...
                </MenuItem>
              ) : (
                categories.map((cat) => (
                  <MenuItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </MenuItem>
                ))
              )}
            </Select>
          </FormControl>

          <TextField
            label="Total Exam Time (minutes)"
            variant="outlined"
            fullWidth
            type="number"
            value={totalTime}
            onChange={(e) => setTotalTime(e.target.value)}
            margin="normal"
          />

          <TextField
            label="Passcode"
            variant="outlined"
            fullWidth
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            margin="normal"
          />


          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <Button
              variant="contained"
              color="primary"
              onClick={isEditing ? handleEditExam : handleCreateExam}
              sx={{
                flex: 1,
                padding: '10px',
                fontSize: '1rem',
                fontWeight: 'bold',
                textTransform: 'none'
              }}
            >
              {isEditing ? 'Update Exam' : 'Create Exam'}
            </Button>
            <button
              onClick={handleDeleteAllExams}
              style={{
                flex: 1,
                padding: '10px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <FaTrash /> Delete All Exams
            </button>
          </div>
        </div>
      )}

      {/* Exam List */}
      <div className="quiz-list">
        <h3>Existing Exams</h3>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Exam Name</TableCell>
                {isSuperAdmin && <TableCell>Created By</TableCell>}
                <TableCell>Category</TableCell>
                <TableCell>Total Time</TableCell>
                <TableCell>Passcode</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {exams.length > 0 ? (
                exams.map((exam) => (
                  <TableRow key={exam._id}>
                    <TableCell>{exam.examName}</TableCell>
                    {isSuperAdmin && <TableCell>{exam.createdBy || 'Unknown (Super Admin?)'}</TableCell>}
                    <TableCell>{exam.categories?.map(c => c.name).join(', ') || 'N/A'}</TableCell>
                    <TableCell>{exam.totalTime} minutes</TableCell>
                    <TableCell>{exam.passcode}</TableCell>
                    <TableCell>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor:
                          exam.computedStatus === 'Completed' ? '#dbeafe' : // Blue for Completed
                            exam.isApproved ? '#dcfce7' : '#fee2e2', // Green for Approved, Red for Pending
                        color:
                          exam.computedStatus === 'Completed' ? '#1e40af' :
                            exam.isApproved ? '#166534' : '#991b1b',
                        fontWeight: 'bold',
                        fontSize: '0.8rem'
                      }}>
                        {exam.computedStatus || (exam.isApproved ? 'Approved' : 'Pending')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {/* Approve Button for Super Admin */}
                        {isSuperAdmin && !exam.isApproved && (
                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            onClick={() => handleApproveExam(exam._id)}
                          >
                            Approve
                          </Button>
                        )}

                        {/* Edit/Delete Buttons - Hidden for Super Admin */}
                        {!isSuperAdmin && (
                          <>
                            <Button
                              variant="outlined"
                              color="secondary"
                              size="small"
                              onClick={() => {
                                setIsEditing(true);
                                setEditExamId(exam._id);
                                setExamName(exam.examName);
                                setSelectedCategory(exam.categories[0]?._id);
                                setTotalTime(exam.totalTime);
                                setPasscode(exam.passcode);
                              }}
                            >
                              <FaEdit />
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              onClick={() => handleDeleteExam(exam._id)}
                            >
                              <FaTrash />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan="6" align="center">
                    No exams available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </div>
  );
};

export default ExamManagement;