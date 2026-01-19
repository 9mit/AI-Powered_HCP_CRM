import React, { useState } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import InteractionForm from './components/InteractionForm';
import ChatInterface from './components/ChatInterface';
import { Activity, Info } from 'lucide-react';

function AppContent() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#ffffff',
      padding: '0'
    }}>
      {/* Header Bar */}
      <header style={{
        background: 'white',
        borderBottom: '1px solid var(--border)',
        padding: '1.25rem 0',
        marginBottom: '2rem',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div className="container" style={{ padding: '0 2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '40px',
                height: '40px',
                background: 'var(--primary)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <Activity size={22} color="white" />
              </div>
              <div>
                <h1 style={{
                  margin: 0,
                  fontSize: '1.5rem',
                  color: 'var(--text-main)',
                  fontWeight: 600,
                  letterSpacing: '-0.025em'
                }}>
                  HCP Interaction Logger
                </h1>
                <p style={{ margin: '0.125rem 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  AI-Powered Field Rep Assistant
                </p>
              </div>
            </div>

            <div style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '0.5rem 1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Info size={16} color="var(--primary)" />
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Form is <strong style={{ color: 'var(--primary)' }}>AI-controlled</strong>
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="container animate-fade-in">
        {/* Split Screen Layout */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '2rem',
          alignItems: 'start',
        }}>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '480px 1fr',
            gap: '2rem',
            alignItems: 'start',
            minHeight: 'calc(100vh - 180px)'
          }}>

            {/* LEFT PANEL: AI-Controlled Form */}
            <div style={{
              position: 'sticky',
              top: '2rem',
              height: 'calc(100vh - 200px)'
            }}>
              <InteractionForm />
            </div>

            {/* RIGHT PANEL: Chat Interface */}
            <div style={{
              height: 'calc(100vh - 200px)',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{ marginBottom: '1rem' }}>
                <h2 style={{
                  margin: '0 0 0.25rem 0',
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  color: 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  💬 AI Assistant
                </h2>
                <p style={{
                  margin: 0,
                  color: 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  lineHeight: '1.5'
                }}>
                  Describe your interaction naturally. The AI will extract details and populate the form automatically.
                </p>
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <ChatInterface />
              </div>
            </div>

          </div>

        </div>

        {/* Instructions Footer */}
        <div style={{
          marginTop: '2rem',
          padding: '1rem 1.25rem',
          background: 'var(--primary-light)',
          border: '1px solid var(--primary)',
          borderLeft: '4px solid var(--primary)',
          borderRadius: '6px'
        }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-main)', lineHeight: '1.6' }}>
            <strong style={{ color: 'var(--primary)' }}>💡 Quick Tips:</strong> Try "I met Dr. Smith today..." to log an interaction, or "Change sentiment to negative" to edit fields
          </p>
        </div>
      </div>

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 1200px) {
          .container > div > div {
            grid-template-columns: 1fr !important;
          }
          .container > div > div > div:first-child {
            position: relative !important;
            height: auto !important;
          }
        }
        
        @media (max-width: 768px) {
          header .container {
            padding: 0 1rem !important;
          }
          .container {
            padding: 1rem !important;
          }
        }
      `}</style>
    </div>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
