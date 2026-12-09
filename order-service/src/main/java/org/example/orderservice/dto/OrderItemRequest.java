package org.example.orderservice.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemRequest {

    // Identifiant du produit à commander
    private Long productId;

    // Quantité souhaitée par le client
    private Integer quantity;
}