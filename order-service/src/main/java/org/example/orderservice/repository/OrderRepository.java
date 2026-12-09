package org.example.orderservice.repository;

import org.example.orderservice.model.Order;
import org.example.orderservice.model.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.EntityGraph;
import java.util.Optional;

import java.util.List;

// Interface permettant d'accéder aux commandes
// enregistrées dans la base de données order_db
public interface OrderRepository
        extends JpaRepository<Order, Long> {

    // Rechercher toutes les commandes d'un client
    List<Order> findByCustomerId(Long customerId);

    // Rechercher les commandes selon leur statut
    List<Order> findByStatus(OrderStatus status);

    // Rechercher les commandes d'un client
    // selon un statut précis
    List<Order> findByCustomerIdAndStatus(
            Long customerId, OrderStatus status);
    // Récupérer une commande avec tous ses articles
    @Override
    @EntityGraph(attributePaths = "items")
    Optional<Order> findById(Long id);
}

