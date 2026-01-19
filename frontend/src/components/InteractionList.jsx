import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInteractions } from '../store/interactionSlice';
import { Calendar, User, Tag } from 'lucide-react';

const InteractionList = () => {
    const dispatch = useDispatch();
    const { items, status } = useSelector((state) => state.interactions);

    useEffect(() => {
        dispatch(fetchInteractions());
    }, [dispatch]);

    if (status === 'loading') return <div>Loading interactions...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Recent Interactions</h2>
            {items.length === 0 && <div style={{ color: 'var(--text-muted)' }}>No interactions logged yet.</div>}
            {items.map((interaction) => (
                <div key={interaction.id} className="card animate-fade-in" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: 'var(--primary)' }}>
                            <User size={16} />
                            {interaction.hcp_name}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Calendar size={14} />
                            {new Date(interaction.date).toLocaleDateString()}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                        <Tag size={14} />
                        <span style={{ fontWeight: 500 }}>{interaction.product}</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.4' }}>
                        {interaction.summary || interaction.notes}
                    </p>
                </div>
            ))}
        </div>
    );
};

export default InteractionList;
