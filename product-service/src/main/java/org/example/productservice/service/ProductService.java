package org.example.productservice.service;

import org.example.productservice.model.Product;
import org.example.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import org.example.productservice.model.StockMovement;
import org.example.productservice.repository.StockMovementRepository;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final StockMovementRepository stockMovementRepository;
    public ProductService(
            ProductRepository repository,
            StockMovementRepository stockMovementRepository) {

        this.repository = repository;
        this.stockMovementRepository = stockMovementRepository;
    }

    private void validateProduct(Product product) {

        if (product.getName() == null ||
                product.getName().isBlank()) {
            throw new IllegalArgumentException(
                    "Le nom du produit est obligatoire");
        }

        if (product.getPrice() == null ||
                product.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Le prix doit être strictement positif");
        }

        if (product.getStock() == null ||
                product.getStock() < 0) {
            throw new IllegalArgumentException(
                    "Le stock doit être positif ou nul");
        }
    }

    public Product createProduct(Product product) {

        validateProduct(product);

        product.setId(null);

        return repository.save(product);
    }

    // Permet d'exécuter la diminution du stock dans une transaction
    @Transactional
    public boolean decreaseStock(Long id, Integer quantity) {

        // Vérifier que la quantité commandée est valide
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "La quantité doit être strictement positive");
        }

        // Diminuer le stock uniquement si la quantité est disponible
        int result = repository.decreaseStock(id, quantity);

        // Retourner true si la modification a réussi
        // Retourner false si aucune modification n'a été effectuée
        return result == 1;
    }

    public Product updateProduct(Long id, Product data) {

        Product product = repository.findById(id).orElse(null);

        if (product == null) {
            return null;
        }

        validateProduct(data);

        product.setName(data.getName());
        product.setDescription(data.getDescription());
        product.setPrice(data.getPrice());
        product.setStock(data.getStock());

        return repository.save(product);
    }

    public List<Product> searchProducts(String name) {

        if (name == null || name.trim().length() < 3) {
            throw new IllegalArgumentException(
                    "Saisir au moins 3 caractères");
        }

        return repository.findByNameContainingIgnoreCase(
                name.trim());
    }

    public boolean isAvailable(Long id, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "La quantité doit être strictement positive");
        }

        Product product = repository.findById(id).orElse(null);

        if (product == null) {
            return false;
        }

        return product.getStock() >= quantity;
    }
    // Restaurer le stock dans une transaction
    @Transactional
    public boolean increaseStock(Long id, Integer quantity) {

        // Vérifier la validité de la quantité
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "La quantité doit être strictement positive");
        }

        // Restaurer le stock
        int result = repository.increaseStock(id, quantity);

        // Vérifier que la modification a réussi
        return result == 1;
    }

    @Transactional
    public boolean decreaseStockForOrder(
            Long orderId, Long productId, Integer quantity) {

        // 1. Vérifier les paramètres
        if (orderId == null || orderId <= 0
                || quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Paramètres invalides");
        }

        // 2. Verrouiller le produit
        Optional<Product> product =
                repository.findByIdForUpdate(productId);

        if (product.isEmpty()) {
            return false;
        }

        // 3. Vérifier si le mouvement existe déjà
        Optional<StockMovement> existing =
                stockMovementRepository
                        .findByOrderIdAndProductIdAndMovementType(
                                orderId, productId, "DECREASE");

        if (existing.isPresent()) {

            // Vérifier que la quantité est identique
            if (!existing.get().getQuantity().equals(quantity)) {
                throw new IllegalArgumentException(
                        "Quantité différente du mouvement initial");
            }

            // Vérifier que le mouvement n'a pas été compensé
            if (stockMovementRepository
                    .findByOrderIdAndProductIdAndMovementType(
                            orderId, productId, "RESTORE")
                    .isPresent()) {
                throw new IllegalStateException(
                        "Mouvement déjà compensé");
            }

            // Ne pas diminuer une deuxième fois
            return true;
        }

        // 4. Vérifier et diminuer le stock
        int result = repository.decreaseStock(
                productId, quantity);

        if (result != 1) {
            return false;
        }

        // 5. Enregistrer le mouvement
        StockMovement movement = new StockMovement();

        movement.setOrderId(orderId);
        movement.setProductId(productId);
        movement.setQuantity(quantity);
        movement.setMovementType("DECREASE");

        stockMovementRepository.save(movement);

        return true;
    }
    @Transactional
    public boolean increaseStockForOrder(
            Long orderId, Long productId, Integer quantity) {

        // 1. Vérifier les paramètres
        if (orderId == null || orderId <= 0
                || productId == null || productId <= 0
                || quantity == null || quantity <= 0) {

            throw new IllegalArgumentException(
                    "Paramètres invalides");
        }

        // 2. Verrouiller le produit
        Optional<Product> product =
                repository.findByIdForUpdate(productId);

        if (product.isEmpty()) {
            return false;
        }

        // 3. Vérifier qu'une diminution a réellement eu lieu
        Optional<StockMovement> decrease =
                stockMovementRepository
                        .findByOrderIdAndProductIdAndMovementType(
                                orderId, productId, "DECREASE");

        if (decrease.isEmpty()) {
            return false;
        }

        // 4. Vérifier la quantité à restaurer
        if (!decrease.get().getQuantity().equals(quantity)) {

            throw new IllegalArgumentException(
                    "Quantité différente de la diminution initiale");
        }

        // 5. Vérifier si la restauration a déjà été effectuée
        Optional<StockMovement> restore =
                stockMovementRepository
                        .findByOrderIdAndProductIdAndMovementType(
                                orderId, productId, "RESTORE");

        if (restore.isPresent()) {
            return true;
        }

        // 6. Restaurer le stock
        int result = repository.increaseStock(
                productId, quantity);

        if (result != 1) {
            return false;
        }

        // 7. Enregistrer le mouvement de restauration
        StockMovement movement = new StockMovement();

        movement.setOrderId(orderId);
        movement.setProductId(productId);
        movement.setQuantity(quantity);
        movement.setMovementType("RESTORE");

        stockMovementRepository.save(movement);

        return true;
    }

    // Consulter les mouvements de stock d'une commande
    public List<StockMovement> getStockMovements(Long orderId) {

        return stockMovementRepository.findByOrderId(orderId);
    }

}