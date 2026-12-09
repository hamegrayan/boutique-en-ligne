package org.example.orderservice.controller;

import org.example.orderservice.model.Order;
import org.example.orderservice.model.OrderStatus;
import org.example.orderservice.repository.OrderRepository;
import org.springframework.web.bind.annotation.*;
import org.example.orderservice.service.OrderService;
import org.example.orderservice.dto.OrderRequest;
import java.math.BigDecimal;
import org.springframework.http.ResponseEntity;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderRestController {

    private final OrderRepository repository;
    private final OrderService service;

    // Injection des dépendances par constructeur
    public OrderRestController(OrderRepository repository,
                               OrderService service) {
        this.repository = repository;
        this.service = service;
    }


    // Consulter les commandes avec des filtres facultatifs
    @GetMapping
    public List<Order> findAll(
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) OrderStatus status) {

        // Filtrer par client et par statut
        if (customerId != null && status != null) {
            return repository.findByCustomerIdAndStatus(
                    customerId, status);
        }

        // Filtrer uniquement par client
        if (customerId != null) {
            return repository.findByCustomerId(customerId);
        }

        // Filtrer uniquement par statut
        if (status != null) {
            return repository.findByStatus(status);
        }

        // Sans filtre : retourner toutes les commandes
        return repository.findAll();
    }

    // Consulter une commande par son identifiant
    @GetMapping("/{id}")
    public Order findById(@PathVariable Long id) {
        return repository.findById(id).orElse(null);
    }
    // Vérifier la commande et calculer son montant
    @PostMapping("/preview")
    public BigDecimal preview(@RequestBody OrderRequest request) {
        return service.calculateTotal(request);
    }

    // Créer une nouvelle commande
    @PostMapping
    public ResponseEntity<Order> createOrder(
            @RequestBody OrderRequest request) {

        Order order = service.createOrder(request);

        if (order.getStatus() == OrderStatus.CONFIRMED) {
            return ResponseEntity.status(201).body(order);
        }

        if (order.getStatus() == OrderStatus.FAILED) {
            return ResponseEntity.status(409).body(order);
        }

        return ResponseEntity.status(202).body(order);
    }
    // Reprendre le traitement d'une commande PENDING
    @PostMapping("/{id}/retry")
    public ResponseEntity<Order> retryOrder(@PathVariable Long id) {

        Order order = service.retryOrder(id);

        if (order.getStatus() == OrderStatus.CONFIRMED) {
            return ResponseEntity.ok(order);
        }

        if (order.getStatus() == OrderStatus.FAILED) {
            return ResponseEntity.status(409).body(order);
        }

        return ResponseEntity.status(202).body(order);
    }
}