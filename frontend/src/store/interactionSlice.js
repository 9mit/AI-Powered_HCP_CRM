import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api/v1';

export const fetchInteractions = createAsyncThunk(
    'interactions/fetchInteractions',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(`${API_URL}/interactions`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

export const logInteraction = createAsyncThunk(
    'interactions/logInteraction',
    async (interactionData, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${API_URL}/interactions`, interactionData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

const interactionSlice = createSlice({
    name: 'interactions',
    initialState: {
        items: [],
        status: 'idle',
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchInteractions.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchInteractions.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchInteractions.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(logInteraction.fulfilled, (state, action) => {
                state.items.unshift(action.payload);
            });
    },
});

export default interactionSlice.reducer;
