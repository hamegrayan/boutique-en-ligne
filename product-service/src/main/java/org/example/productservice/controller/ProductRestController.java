package org.example.productservice.controller;

import org.example.productservice.model.Product;
import org.example.productservice.repository.ProductRepository;
import org.example.productservice.service.ProductService;
import org.springframework.http.HttpStatus;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.example.productservice.model.StockMovement;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/products")
public class ProductRestController {

    private final ProductRepository repository;
    private final ProductService service;

    public ProductRestController(
            ProductRepository repository,
            ProductService service) {

        this.repository = repository;
        this.service = service;
    }

    @GetMapping
    public List<Product> findAll(
            @RequestParam(required = false) String name) {

        if (name != null) {
            return service.searchProducts(name);
        }

        return repository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> findById(
            @PathVariable Long id) {

        return ResponseEntity.of(repository.findById(id));
    }

    @PostMapping
    public ResponseEntity<Product> create(
            @RequestBody Product product) {

        Product saved = service.createProduct(product);

        return ResponseEntity
                .created(URI.create("/products/" + saved.getId()))
                .body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> update(
            @PathVariable Long id,
            @RequestBody Product data) {

        Product product = service.updateProduct(id, data);

        if (product == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(product);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<Boolean> availability(
            @PathVariable Long id,
            @RequestParam Integer quantity) {

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(
                service.isAvailable(id, quantity));
    }

    // Diminuer le stock pour une commande précise
    @PostMapping("/{id}/stock-movements")
    public ResponseEntity<String> decreaseStock(
            @PathVariable Long id,
            @RequestParam Long orderId,
            @RequestParam Integer quantity) {

        // Vérifier l'existence du produit
        if (!repository.existsById(id)) {
            return ResponseEntity.status(404)
                    .body("Produit introuvable");
        }

        // Effectuer la diminution sécurisée
        boolean result = service.decreaseStockForOrder(
                orderId, id, quantity);

        if (!result) {
            return ResponseEntity.status(409)
                    .body("Stock insuffisant");
        }

        return ResponseEntity.ok(
                "Diminution du stock validée");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleException(
            IllegalArgumentException e) {

        return ResponseEntity.badRequest()
                .body(e.getMessage());
    }

    // Restaurer le stock pour une commande précise
    @PostMapping("/{id}/stock-restorations")
    public ResponseEntity<String> increaseStock(
            @PathVariable Long id,
            @RequestParam Long orderId,
            @RequestParam Integer quantity) {

        // Vérifier l'existence du produit
        if (!repository.existsById(id)) {
            return ResponseEntity.status(404)
                    .body("Produit introuvable");
        }

        // Effectuer la restauration sécurisée
        boolean result = service.increaseStockForOrder(
                orderId, id, quantity);

        if (!result) {
            return ResponseEntity.status(409)
                    .body("Restauration impossible");
        }

        return ResponseEntity.ok(
                "Restauration du stock validée");
    }

    // Consulter les mouvements de stock associés à une commande
    @GetMapping("/stock-movements")
    public List<StockMovement> getStockMovements(
            @RequestParam("orderId") Long orderId) {

        return service.getStockMovements(orderId);
    }
}