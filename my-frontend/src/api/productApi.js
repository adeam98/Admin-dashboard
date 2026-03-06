// src/api/productApi.js
import { GATEWAY_URL, handleResponse } from './apiClient';

const PRODUCT_API = `${GATEWAY_URL}/products`;

export const getAllProducts = async () => {
    const response = await fetch(PRODUCT_API);
    return handleResponse(response);
};

export const getProductById = async (id) => {
    const response = await fetch(`${PRODUCT_API}/${id}`);
    return handleResponse(response);
};

export const createProduct = async (productData) => {
    const response = await fetch(PRODUCT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
    });
    return handleResponse(response);
};
export const deleteProduct = async (id) => {
    const response = await fetch(`${PRODUCT_API}/${id}`, {
        method: 'DELETE',
    });
    return handleResponse(response);
};