import { GATEWAY_URL, handleResponse } from './apiClient';

const CUSTOMER_API = `${GATEWAY_URL}/customers`;

export const getAllCustomers = async () => {
    const response = await fetch(CUSTOMER_API);
    return handleResponse(response);
};

export const getCustomerById = async (id) => {
    const response = await fetch(`${CUSTOMER_API}/${id}`);
    return handleResponse(response);
};

export const createCustomer = async (customerData) => {
    const response = await fetch(CUSTOMER_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData),
    });
    return handleResponse(response);
};

export const deleteCustomer = async (id) => {
    const response = await fetch(`${CUSTOMER_API}/${id}`, {
        method: 'DELETE',
    });
    return handleResponse(response);
};