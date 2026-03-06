package com.orderservice.service;

import com.orderservice.client.CustomerClient;
import com.orderservice.client.ProductClient;
import com.orderservice.dto.CustomerDTO;
import com.orderservice.dto.OrderDTO;
import com.orderservice.dto.ProductDTO;
import com.orderservice.model.Order;
import com.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class OrderService {


    private final OrderRepository orderRepository;
    private final ProductClient productclient;
    private final CustomerClient customerclient;

    public OrderService(OrderRepository orderRepository, ProductClient productClient, CustomerClient customerclient) {
        this.orderRepository = orderRepository;
        this.productclient = productClient;
        this.customerclient = customerclient;
    }
    public List<OrderDTO> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public OrderDTO getOrderById(String id) {
        Optional<Order> order = orderRepository.findById(id);
        return order.map(this::convertToDTO).orElse(null);
    }


    public void deleteOrder(String id) {
        orderRepository.deleteById(id);
    }

    private OrderDTO convertToDTO(Order order) {
        return new OrderDTO(order.getId(), order.getCustomerId(), order.getProductIds());
    }

    private Order convertToEntity(OrderDTO orderDTO) {
        Order order = new Order();
        order.setId(orderDTO.id());
        order.setCustomerId(orderDTO.customerId());
        order.setProductIds(orderDTO.productIds());
        return order;
    }
    public OrderDTO createOrder(OrderDTO orderDTO) {
        CustomerDTO customer = customerclient.getCustomerById(orderDTO.customerId());
        if (customer == null) {
            System.out.println("ERROR: Customer " + orderDTO.customerId() + " does not exist!");
            throw new RuntimeException("Order failed: Customer not found.");
        } else {
            System.out.println("SUCCESS: Customer " + customer.name() + " verified.");
        }
        for (String pId : orderDTO.productIds()) {
            ProductDTO product = productclient.getProductById(pId);

            if (product == null) {
                System.out.println("ERROR: Product " + pId + " does not exist!");
                throw new RuntimeException("Order failed: One or more products not found.");
            } else {
                System.out.println("SUCCESS: Product " + product.name() + " verified.");
            }
        }
        System.out.println("Finalizing order for database...");
        Order order = convertToEntity(orderDTO);
        Order savedOrder = orderRepository.save(order);

        return convertToDTO(savedOrder);
    }
}
