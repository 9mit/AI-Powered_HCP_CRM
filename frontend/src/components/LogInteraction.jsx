import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { logInteraction } from '../store/interactionSlice';
import { Save } from 'lucide-react';

const LogInteraction = () => {
    const dispatch = useDispatch();
    const [formData, setFormData] = useState({
        hcp_name: '',
        specialty: '',
        product: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch(logInteraction({
            user_id: 1, // Mock user
            hcp_name: formData.hcp_name,
            product: formData.product,
            notes: formData.notes,
            interaction_type: 'structured'
        }));
        // Reset or show success
        alert('Interaction Logged!');
        setFormData({ ...formData, notes: '', product: '', hcp_name: '' });
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>HCP Name</label>
                <input name="hcp_name" value={formData.hcp_name} onChange={handleChange} placeholder="Dr. Smith" required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Specialty</label>
                    <input name="specialty" value={formData.specialty} onChange={handleChange} placeholder="Cardiology" />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Date</label>
                    <input name="date" type="date" value={formData.date} onChange={handleChange} required />
                </div>
            </div>

            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Product Discussed</label>
                <input name="product" value={formData.product} onChange={handleChange} placeholder="MedX" required />
            </div>

            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Notes</label>
                <textarea name="notes" value={formData.notes} onChange={handleChange} rows={4} placeholder="Key discussion points, feedback..." />
            </div>

            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <Save size={18} />
                Log Interaction
            </button>
        </form>
    );
};

export default LogInteraction;
