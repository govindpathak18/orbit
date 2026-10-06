import { createSlice } from '@reduxjs/toolkit'


const initialState = {
    conversations: [], // array of conversations
    selectedConversation: null // the conversation that the user has selected
}

export const conversationSlice = createSlice({
    name: 'conversation',
    initialState,
    reducers: {

        // It replaces the entire conversations array with the data received in action.payload
        setConversations: (state, action) => {
            state.conversations = action.payload;

        },

        // Add ONE conversation at the beginning of the existing array
        addConversation: (state, action) => {
            state.conversations.unshift(action.payload); // adds the new conversation at the beginning of the array
        },

        // Store which conversation the user has currently selected.
        setSelectedConversation: (state, action) => {
            state.selectedConversation = action.payload;
        },

        // change the title, when the user changes the title of a conversation,
        // we will dispatch this action to update the title in the state
        // title is in both the conversations array and the selectedConversation object, so we need to update both
        setConvTitle: (state, action) => {

            const { conversationId,title } = action.payload;

            // map() creates a new array with the results of calling a provided function on every element in the calling array.
            state.conversations = state.conversations.map((conv) =>
                    conv._id === conversationId
                        ? {
                            ...conv,
                            title
                        }
                        : conv
                );

            // if the selected conversation is the one that was updated, we also need to update its title
            if ( state.selectedConversation?._id === conversationId) {
                state.selectedConversation = {
                    ...state.selectedConversation,
                    title
                };
            }

        },

        // remove a conversation from the conversations array 
        // and if it is the selected conversation, set selectedConversation to null
        removeConversation: (state, action) => {
            const conversationId = action.payload;

            // filter() keeps elements for which the condition is true.
            state.conversations = state.conversations.filter(
                (conv) => conv._id !== conversationId
            );

            if (state.selectedConversation?._id === conversationId) {
                state.selectedConversation = null;
            }
        }


    },
})

// Action creators are generated for each case reducer function
export const {
    setConversations, addConversation, setSelectedConversation, setConvTitle, removeConversation 
    } = conversationSlice.actions

export default conversationSlice.reducer


// Redux State
// │
// └── conversation
//      │
//      ├── conversations
//      │     ├── Conversation 1
//      │     ├── Conversation 2
//      │     └── Conversation 3
//      │
//      └── selectedConversation
//            └── Currently opened conversation