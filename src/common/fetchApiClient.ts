import axios, {AxiosInstance, AxiosRequestConfig, Method} from "axios";
import {API_URL} from "common/const";


export const fetchApiClient = (token?: string): AxiosInstance => {

    const defaultOptions = {
        baseURL: API_URL,
        method: "get" as Method,
        headers: {
            "Content-Type": "application/json",
        },
    };

    // Create instance
    const instance = axios.create(defaultOptions);

    // Set the AUTH token for any request, but only when one is available.
    // The previous code wrote the literal string "undefined" whenever token
    // was undefined, which the backend treats as a malformed auth header.
    instance.interceptors.request.use((config: AxiosRequestConfig) => {
        if (token && config.headers) {
            config.headers["x-auth-token"] = token;
        }
        return config;
    });

    return instance;
};
