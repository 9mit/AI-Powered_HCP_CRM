import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api/v1';

export const sendMessage = createAsyncThunk(
    'chat/sendMessage',
    async ({ message, threadId }, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${API_URL}/agent/chat`, { message, thread_id: threadId });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

const chatSlice = createSlice({
    name: 'chat',
    initialState: {
        messages: [
            {
                role: 'ai',
                content: '👋 Hello! I\'m your AI assistant for logging HCP interactions.\n\n📝 Just describe your meeting naturally, and I\'ll automatically fill out the form on the left.\n\nFor example, try: "I met Dr. Smith today and discussed CardioMed. He was very positive and I shared the clinical trial brochures."'
            }
        ],
        formData: {
            hcp_name: '',
            date: '',
            product: '',
            sentiment: '',
            materials_shared: '',
            notes: ''
        },
        status: 'idle',
        error: null,
    },
    reducers: {
        addMessage: (state, action) => {
            state.messages.push(action.payload);
        },
        clearChat: (state) => {
            state.messages = [];
            state.formData = {
                hcp_name: '',
                date: '',
                product: '',
                sentiment: '',
                materials_shared: '',
                notes: ''
            };
        },
        updateFormData: (state, action) => {
            state.formData = { ...state.formData, ...action.payload };
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(sendMessage.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(sendMessage.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.messages.push({ role: 'ai', content: action.payload.response });

                // Update form data if provided by the AI
                if (action.payload.form_data) {
                    state.formData = { ...state.formData, ...action.payload.form_data };
                }
            })
            .addCase(sendMessage.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    },
});

export const { addMessage, clearChat, updateFormData } = chatSlice.actions;
export default chatSlice.reducer;
