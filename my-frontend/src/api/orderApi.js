// src/api/orderApi.js
import { GATEWAY_URL, handleResponse } from './apiClient';

const ORDER_API = `${GATEWAY_URL}/orders`;

export const getAllOrders = async () => {
    const response = await fetch(ORDER_API);
    return handleResponse(response);
};

export const createOrder = async (orderData) => {
    const response = await fetch(ORDER_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
    });
    return handleResponse(response);
};