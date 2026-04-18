import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();
    const [feedbacks, setFeedbacks] = useState([]);
    const [formData, setFormData] = useState({
        courseName: '',
        instructorName: '',
        rating: '5',
        comments: ''
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    const fetchFeedbacks = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/feedback', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await res.json();
            if (res.ok) {
                setFeedbacks(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch('http://localhost:3001/api/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    rating: parseInt(formData.rating)
                })
            });
            if (res.ok) {
                // Refresh list
                fetchFeedbacks();
                setFormData({ courseName: '', instructorName: '', rating: '5', comments: '' });
            } else {
                const errData = await res.json();
                setError(errData.message || 'Error submitting feedback');
            }
        } catch (err) {
            setError('Network error');
        }
    };

    return (
        <div style={{ width: '100%' }}>
            <div className="dashboard-container">
                <div className="dashboard-header">
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '5px' }}>Student Dashboard</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.firstName}!</p>
                    </div>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>

                <div className="grid" style={{ gridTemplateColumns: 'minmax(350px, 1fr) 2fr' }}>
                    {/* Feedback Form */}
                    <div className="glass-card">
                        <h2 style={{ marginBottom: '20px' }}>Submit Feedback</h2>
                        {error && <div className="error-message">{error}</div>}
                        <form onSubmit={handleSubmit}>
                            <label>Course Name</label>
                            <input
                                type="text"
                                name="courseName"
                                className="glass-input"
                                placeholder="E.g. Database Systems"
                                value={formData.courseName}
                                onChange={handleChange}
                                required
                            />

                            <label>Instructor Name</label>
                            <input
                                type="text"
                                name="instructorName"
                                className="glass-input"
                                placeholder="Dr. Smith"
                                value={formData.instructorName}
                                onChange={handleChange}
                                required
                            />

                            <label>Rating (1-5)</label>
                            <select
                                name="rating"
                                className="glass-input"
                                value={formData.rating}
                                onChange={handleChange}
                                style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: 'white' }}
                            >
                                <option value="5">5 - Excellent</option>
                                <option value="4">4 - Good</option>
                                <option value="3">3 - Average</option>
                                <option value="2">2 - Poor</option>
                                <option value="1">1 - Terrible</option>
                            </select>

                            <label>Comments</label>
                            <textarea
                                name="comments"
                                className="glass-input"
                                placeholder="Your thoughts on the course..."
                                style={{ minHeight: '100px', resize: 'vertical' }}
                                value={formData.comments}
                                onChange={handleChange}
                                required
                            ></textarea>

                            <button type="submit" className="btn-primary">Submit Feedback</button>
                        </form>
                    </div>

                    {/* Feedback List */}
                    <div className="glass-card">
                        <h2 style={{ marginBottom: '20px' }}>Recent Reviews</h2>
                        {loading ? (
                            <p>Loading feedbacks...</p>
                        ) : feedbacks.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)' }}>No feedback submitted yet.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {feedbacks.map((fb) => (
                                    <div key={fb._id} className="glass-card feedback-card" style={{ padding: '20px', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div>
                                                <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)' }}>{fb.courseName}</h3>
                                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>by {fb.instructorName}</p>
                                            </div>
                                            <div className="feedback-rating">
                                                {'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}
                                            </div>
                                        </div>
                                        <p style={{ marginTop: '10px', lineHeight: '1.5' }}>"{fb.comments}"</p>
                                        {fb.user && (
                                            <p style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                Submitted by: {fb.user.firstName} {fb.user.lastName} • {new Date(fb.createdAt).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
