package org.example.orderservice.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Order {

    // Identifiant unique de la commande
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Identifiant du client dans customer-service
    private Long customerId;

    @Column(columnDefinition = "DATETIME")
    private LocalDateTime orderDate;

    // Statut de la commande enregistré sous forme de texte
    @Enumerated(EnumType.STRING)
    @Column(name = "order_status", columnDefinition = "VARCHAR(20)")
    private OrderStatus status;

    // Phase actuelle du traitement de la commande
    @Enumerated(EnumType.STRING)
    @Column(name = "processing_phase",
            columnDefinition = "VARCHAR(20)")
    private OrderPhase phase;

    // Montant total de la commande
    private BigDecimal totalAmount;

    // Liste des lignes appartenant à cette commande
    @OneToMany(mappedBy = "order",
            cascade = CascadeType.ALL,
            orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();
}