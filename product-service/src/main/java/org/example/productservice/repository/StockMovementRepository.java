package org.example.productservice.repository;

import org.example.productservice.model.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface StockMovementRepository
        extends JpaRepository<StockMovement, Long> {

    // Rechercher un mouvement précis
    Optional<StockMovement>
    findByOrderIdAndProductIdAndMovementType(
            Long orderId,
            Long productId,
            String movementType);

    // Récupérer tous les mouvements d'une commande
    List<StockMovement> findByOrderId(Long orderId);
}