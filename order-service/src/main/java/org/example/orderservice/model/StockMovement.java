package org.example.orderservice.model;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StockMovement {

    private Long id;
    private Long orderId;
    private Long productId;
    private Integer quantity;
    private String movementType;
}