import axios, { AxiosInstance, AxiosRequestConfig, Method } from "axios";
import { API_URL } from "src/common/const";
import { useAuth } from "src/hooks/AuthContext";

export const fetchApiClient = (): AxiosInstance => {

    const [{ user }] = useAuth();

    const defaultOptions = {
        baseURL: API_URL,
        method: "get" as Method,
        headers: {
            "Content-Type": "application/json",
        },
    };

    // Create instance
    let instance = axios.create(defaultOptions);

    // Set the AUTH token for any request
    instance.interceptors.request.use((config: AxiosRequestConfig) => {
        if (!!config.headers) {
            config.headers.Authorization = !!user?.token ? `Bearer ${user.token}` : "";
        }
        return config;
    });

    return instance;
};
