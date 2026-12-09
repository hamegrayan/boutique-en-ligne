package org.example.orderservice.client;

import org.example.orderservice.model.Product;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import org.example.orderservice.model.StockMovement;
import java.util.List;

@FeignClient(name = "product-service")
public interface ProductRestClient {

    // Récupérer les informations d'un produit
    @GetMapping("/products/{id}")
    Product findById(@PathVariable("id") Long id);

    // Vérifier la disponibilité du stock
    @GetMapping("/products/{id}/availability")
    Boolean isAvailable(
            @PathVariable("id") Long id,
            @RequestParam("quantity") Integer quantity);

    // Diminuer le stock pour une commande précise
    @PostMapping("/products/{id}/stock-movements")
    String decreaseStock(
            @PathVariable("id") Long id,
            @RequestParam("orderId") Long orderId,
            @RequestParam("quantity") Integer quantity);

    // Restaurer le stock pour une commande précise
    @PostMapping("/products/{id}/stock-restorations")
    String increaseStock(
            @PathVariable("id") Long id,
            @RequestParam("orderId") Long orderId,
            @RequestParam("quantity") Integer quantity);
    // Consulter les mouvements de stock d'une commande
    @GetMapping("/products/stock-movements")
    List<StockMovement> getStockMovements(
            @RequestParam("orderId") Long orderId);
}