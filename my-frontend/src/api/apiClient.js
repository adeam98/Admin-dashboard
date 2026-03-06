
export const GATEWAY_URL = 'http://localhost:8088';

export const handleResponse = async (response) => {
    if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(`API Error: ${response.status} - ${errorMessage}`);
    }
    if (response.status === 204) {
        return null; 
    }
    return response.json();
};