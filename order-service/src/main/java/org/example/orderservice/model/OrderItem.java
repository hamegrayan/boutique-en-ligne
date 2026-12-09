package org.example.orderservice.model;

import jakarta.persistence.*;
import lombok.*;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.math.BigDecimal;

@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {

    // Identifiant unique de la ligne de commande
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Identifiant du produit dans product-service
    private Long productId;

    // Quantité commandée
    private Integer quantity;

    // Prix unitaire au moment de la commande
    private BigDecimal unitPrice;

    // Plusieurs lignes peuvent appartenir à une commande
    @ManyToOne
    @JoinColumn(name = "order_id", nullable = false)
    @JsonIgnore
    private Order order;
}