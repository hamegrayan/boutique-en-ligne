package org.example.productservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "stock_movements",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {
                        "order_id", "product_id", "movement_type"
                }))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Identifiant de la commande distante
    @Column(name = "order_id", nullable = false)
    private Long orderId;

    // Identifiant du produit
    @Column(name = "product_id", nullable = false)
    private Long productId;

    // Quantité concernée
    @Column(nullable = false)
    private Integer quantity;

    // Type : DECREASE ou RESTORE
    @Column(name = "movement_type",
            nullable = false, length = 20)
    private String movementType;
}