package org.example.orderservice.dto;

import lombok.*;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrderRequest {

    // Identifiant du client qui passe la commande
    private Long customerId;

    // Liste des produits commandés
    private List<OrderItemRequest> items;
}