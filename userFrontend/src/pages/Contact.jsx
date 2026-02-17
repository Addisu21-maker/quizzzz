import React, { useState, useEffect } from 'react';
import '../styles/pagesStyle/contact.css';
import axios from 'axios';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    recipient: 'admin@gmail.com'
  });

  const [admins, setAdmins] = useState([]);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const response = await axios.get('http://localhost:4000/api/admins-list');
        // Users should ONLY see regular Admins, NOT the Super Admin
        const filteredAdmins = response.data.filter(a => a.value !== 'admin@gmail.com');
        setAdmins(filteredAdmins);
        if (filteredAdmins.length > 0) {
          setFormData(prev => ({ ...prev, recipient: filteredAdmins[0].value }));
        }
      } catch (error) {
        console.error('Error fetching admins:', error);
        setAdmins([{ label: 'Super Admin', value: 'admin@gmail.com' }]);
      }
    };
    fetchAdmins();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validateForm = () => {
    const { name, email, message } = formData;
    const newErrors = {};

    if (!name) newErrors.name = 'Name is required';
    if (!email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
    if (!message) newErrors.message = 'Message is required';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length === 0) {
      try {
        const response = await axios.post('http://localhost:4000/api/contact/submit', formData);

        if (response.status === 200 || response.status === 201) {
          setSuccessMessage('Your message has been sent successfully!');
          setFormData({
            name: '',
            email: '',
            message: '',
            recipient: admins[0]?.value || 'admin@gmail.com'
          });
        } else {
          setSuccessMessage('Failed to send your message.');
        }
      } catch (error) {
        const errorMessage = error.response?.data?.message || 'An error occurred while sending your message.';
        setSuccessMessage(errorMessage);
      }
    } else {
      setErrors(newErrors);
    }
  };

  return (
    <div className="contact-container">
      <h2 id="ccc">Contact Us</h2>
      <form className="contact-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="recipient">Send To:</label>
          <select
            id="recipient"
            name="recipient"
            value={formData.recipient}
            onChange={handleChange}
            style={{ padding: '8px', fontSize: '1rem', width: '100%', marginBottom: '15px' }}
          >
            {admins.map((admin) => (
              <option key={admin.value} value={admin.value}>
                {admin.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="name">Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          {errors.name && <p className="error">{errors.name}</p>}
        </div>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          {errors.email && <p className="error">{errors.email}</p>}
        </div>
        <div className="form-group">
          <label htmlFor="message">Message:</label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
          />
          {errors.message && <p className="error">{errors.message}</p>}
        </div>
        <button type="submit" className="submit-button">Send Message</button>
        <button
          type="button"
          className="submit-button"
          style={{ marginTop: '10px', backgroundColor: '#6c757d' }}
          onClick={() => window.location.href = '/messages'}
        >
          Request Tracking
        </button>
        {successMessage && <p className="success">{successMessage}</p>}
      </form>
    </div>
  );
};

export default ContactPage;
