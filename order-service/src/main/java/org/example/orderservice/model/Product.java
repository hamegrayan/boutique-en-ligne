package org.example.orderservice.model;

import lombok.*;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    // Identifiant du produit
    private Long id;

    // Nom du produit
    private String name;

    // Description du produit
    private String description;

    // Prix unitaire du produit
    private BigDecimal price;

    // Quantité disponible en stock
    private Integer stock;
}