import * as DocumentPicker from "expo-document-picker";

export const API_URL = "http://localhost:8000/api/";

export const fetchAPI = async (path: string, options: RequestInit = {}) => {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_URL}${path}`, {
        // NOTE: Pass every option and merge them with the defaults
        ...options,
        headers: {
            Authorization: `Token ${token}`,
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.text();
        console.log(`ERROR: ${response.status} ${error}`);
    }

    return response;
};

export const uploadFile = async (type?: string) => {
    const result = await DocumentPicker.getDocumentAsync({
        type: type ?? "*/*"
    });
    return result.canceled ? null : result.assets[0];
};
