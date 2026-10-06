import { createSlice } from '@reduxjs/toolkit'


const initialState = {
    messages: [],
    isLoading: false,
    artifacts: []
}

export const messageSlice = createSlice({
    name: 'message',
    initialState,
    reducers: {
        // when the user selects a conversation,
        // we will dispatch this action to set the messages in the state
        setMessages: (state, action) => {
            state.messages = action.payload;
        },

        // when the user sends a message,
        // we will dispatch this action to add the message to the state
        addMessage: (state, action) => {
            state.messages.push(action.payload);
        },

        // when the user sends a message,
        // we will dispatch this action to set the loading state in the state
        setIsLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        
        // when the user sends a message,
        // we will dispatch this action to set the artifacts in the state
        setArtifacts: (state, action) => {
            state.artifacts = action.payload;
        }

    },
})

// Action creators are generated for each case reducer function
export const { setMessages, addMessage, setIsLoading, setArtifacts } = messageSlice.actions

export default messageSlice.reducer