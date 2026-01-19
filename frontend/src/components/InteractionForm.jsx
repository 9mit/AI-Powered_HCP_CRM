import React from 'react';
import { useSelector } from 'react-redux';
import { User, Calendar, Package, Heart, FileText, Clipboard, Lock } from 'lucide-react';

const InteractionForm = () => {
    const formData = useSelector((state) => state.chat.formData);

    const formFields = [
        {
            label: 'HCP Name',
            value: formData.hcp_name,
            icon: <User size={16} />,
            placeholder: 'Will be filled by AI...'
        },
        {
            label: 'Date',
            value: formData.date,
            icon: <Calendar size={16} />,
            placeholder: 'Will be filled by AI...'
        },
        {
            label: 'Product Discussed',
            value: formData.product,
            icon: <Package size={16} />,
            placeholder: 'Will be filled by AI...'
        },
        {
            label: 'Sentiment',
            value: formData.sentiment,
            icon: <Heart size={16} />,
            placeholder: 'Will be filled by AI...'
        },
        {
            label: 'Materials Shared',
            value: formData.materials_shared,
            icon: <FileText size={16} />,
            placeholder: 'Will be filled by AI...'
        }
    ];

    const getSentimentStyle = (sentiment) => {
        const s = sentiment?.toLowerCase();
        if (s === 'positive') return { color: 'var(--success)', background: '#d1fae5', border: 'var(--success)' };
        if (s === 'negative') return { color: 'var(--error)', background: '#fee2e2', border: 'var(--error)' };
        if (s === 'neutral') return { color: 'var(--text-secondary)', background: 'var(--bg-secondary)', border: 'var(--border-medium)' };
        return {};
    };

    const hasData = Object.values(formData).some(v => v);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
            {/* Header */}
            <div>
                <h2 style={{
                    margin: 0,
                    fontSize: '1.125rem',
                    fontWeight: 600,
                    color: 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <Clipboard size={18} color="var(--primary)" />
                    Interaction Details
                </h2>
                <p style={{ margin: '0.375rem 0 0', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                    All fields are automatically populated by AI
                </p>
            </div>

            {/* Form Card */}
            <div className="card" style={{
                flex: 1,
                overflow: 'auto',
                position: 'relative',
                background: hasData ? '#fefefe' : 'var(--bg-secondary)'
            }}>
                {/* AI Badge */}
                <div style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    background: 'white',
                    border: '1px solid var(--primary)',
                    borderRadius: '4px',
                    padding: '0.375rem 0.75rem',
                    fontSize: '0.6875rem',
                    color: 'var(--primary)',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    letterSpacing: '0.025em',
                    boxShadow: 'var(--shadow-sm)'
                }}>
                    <Lock size={12} />
                    AI CONTROLLED
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem', paddingTop: '1rem' }}>
                    {formFields.map((field, index) => (
                        <div key={index}>
                            <label style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                marginBottom: '0.5rem',
                                fontSize: '0.8125rem',
                                fontWeight: 600,
                                color: 'var(--text-main)',
                                letterSpacing: '0.01em'
                            }}>
                                <span style={{ color: 'var(--text-muted)' }}>{field.icon}</span>
                                {field.label}
                            </label>
                            <div style={{
                                background: 'white',
                                border: `1px solid ${field.value ? 'var(--border-medium)' : 'var(--border)'}`,
                                borderRadius: '6px',
                                padding: '0.75rem 0.875rem',
                                minHeight: '38px',
                                fontFamily: 'inherit',
                                fontSize: '0.875rem',
                                color: field.value ? 'var(--text-main)' : 'var(--text-muted)',
                                fontStyle: field.value ? 'normal' : 'italic',
                                cursor: 'not-allowed',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.2s',
                                fontWeight: field.value ? 500 : 400,
                                ...(field.label === 'Sentiment' && field.value && {
                                    ...getSentimentStyle(field.value),
                                    fontWeight: 600,
                                    textTransform: 'capitalize',
                                    padding: '0.5rem 0.875rem',
                                    border: `1.5px solid ${getSentimentStyle(field.value).border}`,
                                })
                            }}>
                                {field.value || field.placeholder}
                            </div>
                        </div>
                    ))}

                    <div>
                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            marginBottom: '0.5rem',
                            fontSize: '0.8125rem',
                            fontWeight: 600,
                            color: 'var(--text-main)',
                            letterSpacing: '0.01em'
                        }}>
                            <span style={{ color: 'var(--text-muted)' }}><Clipboard size={16} /></span>
                            Notes
                        </label>
                        <div style={{
                            background: 'white',
                            border: `1px solid ${formData.notes ? 'var(--border-medium)' : 'var(--border)'}`,
                            borderRadius: '6px',
                            padding: '0.75rem 0.875rem',
                            minHeight: '100px',
                            fontFamily: 'inherit',
                            fontSize: '0.875rem',
                            color: formData.notes ? 'var(--text-main)' : 'var(--text-muted)',
                            fontStyle: formData.notes ? 'normal' : 'italic',
                            cursor: 'not-allowed',
                            whiteSpace: 'pre-wrap',
                            lineHeight: '1.6',
                            fontWeight: formData.notes ? 500 : 400
                        }}>
                            {formData.notes || 'Will be filled by AI...'}
                        </div>
                    </div>
                </div>

                {/* Status Indicator */}
                {hasData && (
                    <div style={{
                        marginTop: '1.25rem',
                        padding: '0.875rem 1rem',
                        background: '#ecfdf5',
                        border: '1px solid var(--success)',
                        borderLeft: '3px solid var(--success)',
                        borderRadius: '6px',
                        fontSize: '0.8125rem',
                        color: '#047857',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontWeight: 500
                    }}>
                        <span>✓</span>
                        <span>Form automatically populated by AI</span>
                    </div>
                )}

                {!hasData && (
                    <div style={{
                        marginTop: '1.25rem',
                        padding: '0.875rem 1rem',
                        background: 'white',
                        border: '1px solid var(--border)',
                        borderRadius: '6px',
                        fontSize: '0.8125rem',
                        color: 'var(--text-muted)',
                        textAlign: 'center',
                        fontStyle: 'italic'
                    }}>
                        Start a conversation with the AI to populate this form
                    </div>
                )}
            </div>
        </div>
    );
};

export default InteractionForm;
