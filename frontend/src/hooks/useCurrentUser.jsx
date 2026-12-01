// This hook fetches the current user data from the backend 
// and updates the Redux store with the user information. 
// It handles authentication errors by clearing the user data if the user is not authenticated (HTTP 401).
import { useEffect } from 'react'
import api from '../utils/axios'
import { useDispatch } from 'react-redux'
import { setUserData } from '../redux/user.slice'

function useCurrentUser() {
    const dispatch = useDispatch()
    useEffect(() => {
        const get = async () => {
            try {
                const { data } = await api.get("/api/me")
                dispatch(setUserData(data.user))
            } catch (error) {
                if (error?.response?.status === 401) {
                    dispatch(setUserData(null))
                    return
                }
                console.error("Failed to load current user:", error)
            }
        }
        get()
    }, [dispatch])
}

export default useCurrentUser
