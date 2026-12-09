package org.example.orderservice.service;

import org.example.orderservice.client.CustomerRestClient;
import org.example.orderservice.client.ProductRestClient;
import org.example.orderservice.dto.OrderRequest;
import org.example.orderservice.dto.OrderItemRequest;
import org.example.orderservice.model.Customer;
import org.example.orderservice.model.Product;
import org.example.orderservice.model.Order;
import org.example.orderservice.model.OrderItem;
import org.example.orderservice.model.OrderStatus;
import org.example.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;

import org.example.orderservice.model.StockMovement;

import org.example.orderservice.model.OrderPhase;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.ArrayList;
import java.util.List;

import feign.FeignException;

@Service
public class OrderService {

    private final OrderRepository repository;
    private final CustomerRestClient customerRestClient;
    private final ProductRestClient productRestClient;

    // Injection des dépendances par constructeur
    public OrderService(
            OrderRepository repository,
            CustomerRestClient customerRestClient,
            ProductRestClient productRestClient) {

        this.repository = repository;
        this.customerRestClient = customerRestClient;
        this.productRestClient = productRestClient;
    }

    // Vérification locale des données reçues
    public void validateOrderRequest(OrderRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "La commande est obligatoire");
        }

        if (request.getCustomerId() == null
                || request.getCustomerId() <= 0) {
            throw new IllegalArgumentException(
                    "Identifiant du client invalide");
        }

        if (request.getItems() == null
                || request.getItems().isEmpty()) {
            throw new IllegalArgumentException(
                    "La commande doit contenir au moins un produit");
        }

        // Ensemble des identifiants déjà rencontrés
        Set<Long> productIds = new HashSet<>();

        for (OrderItemRequest item : request.getItems()) {

            if (item == null
                    || item.getProductId() == null
                    || item.getProductId() <= 0) {
                throw new IllegalArgumentException(
                        "Identifiant du produit invalide");
            }

            if (item.getQuantity() == null
                    || item.getQuantity() <= 0) {
                throw new IllegalArgumentException(
                        "La quantité doit être positive");
            }

            // Empêcher la répétition du même produit
            if (!productIds.add(item.getProductId())) {
                throw new IllegalArgumentException(
                        "Un produit ne doit apparaître qu'une fois");
            }
        }
    }

    // Vérification distante et calcul du montant total
    public BigDecimal calculateTotal(OrderRequest request) {

        // 1. Vérifier les données reçues
        validateOrderRequest(request);

        // 2. Vérifier l'existence du client via OpenFeign
        Customer customer = customerRestClient.findById(
                request.getCustomerId());

        if (customer == null) {
            throw new IllegalArgumentException(
                    "Client introuvable");
        }

        // 3. Initialiser le montant total à zéro
        BigDecimal total = BigDecimal.ZERO;

        // 4. Parcourir les produits commandés
        for (OrderItemRequest item : request.getItems()) {

            // Récupérer le produit via OpenFeign
            Product product = productRestClient.findById(
                    item.getProductId());

            if (product == null) {
                throw new IllegalArgumentException(
                        "Produit introuvable");
            }

            // Vérifier la disponibilité du stock
            Boolean available = productRestClient.isAvailable(
                    item.getProductId(),
                    item.getQuantity());

            if (!Boolean.TRUE.equals(available)) {
                throw new IllegalArgumentException(
                        "Stock insuffisant pour le produit "
                                + item.getProductId());
            }

            // Calculer le montant de cette ligne
            BigDecimal subtotal = product.getPrice().multiply(
                    BigDecimal.valueOf(item.getQuantity()));

            // Ajouter le sous-total au montant global
            total = total.add(subtotal);
        }

        // 5. Retourner le montant total
        return total;
    }

    // Préparer et enregistrer une commande en attente
    public Order createPendingOrder(OrderRequest request) {

        // 1. Vérifier les données reçues
        validateOrderRequest(request);

        // 2. Vérifier l'existence du client
        Customer customer = customerRestClient.findById(
                request.getCustomerId());

        if (customer == null) {
            throw new IllegalArgumentException(
                    "Client introuvable");
        }

        // 3. Créer la commande
        Order order = new Order();

        order.setCustomerId(request.getCustomerId());
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(OrderStatus.PENDING);
        order.setPhase(OrderPhase.PROCESSING);

        BigDecimal total = BigDecimal.ZERO;

        // 4. Traiter chaque produit commandé
        for (OrderItemRequest item : request.getItems()) {

            // Récupérer le produit distant
            Product product = productRestClient.findById(
                    item.getProductId());

            if (product == null) {
                throw new IllegalArgumentException(
                        "Produit introuvable");
            }

            // Vérifier la disponibilité du stock
            Boolean available = productRestClient.isAvailable(
                    item.getProductId(),
                    item.getQuantity());

            if (!Boolean.TRUE.equals(available)) {
                throw new IllegalArgumentException(
                        "Stock insuffisant pour le produit "
                                + item.getProductId());
            }

            // Créer une ligne de commande
            OrderItem orderItem = new OrderItem();

            orderItem.setProductId(item.getProductId());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setUnitPrice(product.getPrice());

            // Établir la relation entre la ligne et la commande
            orderItem.setOrder(order);
            order.getItems().add(orderItem);

            // Calculer le sous-total
            BigDecimal subtotal = product.getPrice().multiply(
                    BigDecimal.valueOf(item.getQuantity()));

            total = total.add(subtotal);
        }

        // 5. Affecter le montant total
        order.setTotalAmount(total);

        // 6. Enregistrer la commande et ses lignes
        return repository.save(order);
    }

    // Créer et traiter une commande
    public synchronized Order createOrder(OrderRequest request) {

        // 1. Vérifier et enregistrer la commande en attente
        Order order = createPendingOrder(request);

        // Liste des produits dont le stock a été diminué
        List<OrderItem> updatedItems = new ArrayList<>();

        // 2. Diminuer le stock de chaque produit
        for (OrderItem item : order.getItems()) {

            try {

                productRestClient.decreaseStock(
                        item.getProductId(),
                        order.getId(),
                        item.getQuantity());

                // Mémoriser la diminution réussie
                updatedItems.add(item);

            } catch (FeignException e) {

                // Échec certain : produit absent ou stock insuffisant
                if (e.status() == 404 || e.status() == 409) {

                    // Enregistrer la phase avant la compensation
                    order.setPhase(OrderPhase.COMPENSATING);
                    order = repository.save(order);

                    // Restaurer les stocks déjà diminués
                    boolean restored = compensateStock(
                            order.getId(), updatedItems);

                    // Si toutes les restaurations ont réussi
                    if (restored) {
                        order.setStatus(OrderStatus.FAILED);
                        order.setPhase(OrderPhase.COMPLETED);
                    }
                }

                // Enregistrer l'état actuel de la commande
                return repository.save(order);

            } catch (RuntimeException e) {

                // Résultat incertain : conserver PENDING
                return repository.save(order);
            }
        }

        // 3. Toutes les diminutions ont réussi
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPhase(OrderPhase.COMPLETED);

        // 4. Enregistrer la commande
        return repository.save(order);
    }

    // Restaurer les stocks déjà diminués
    private boolean compensateStock(
            Long orderId, List<OrderItem> updatedItems) {

        boolean restored = true;

        for (OrderItem item : updatedItems) {

            try {

                // Restaurer le stock pour la commande concernée
                productRestClient.increaseStock(
                        item.getProductId(),
                        orderId,
                        item.getQuantity());

            } catch (RuntimeException e) {

                // Une restauration a échoué ou reste incertaine
                restored = false;
            }
        }

        return restored;
    }
    // Reprendre une compensation interrompue
    private Order resumeCompensation(Order order) {

        List<StockMovement> movements;

        try {

            // Récupérer les mouvements de stock de la commande
            movements = productRestClient.getStockMovements(
                    order.getId());

        } catch (RuntimeException e) {

            // Service inaccessible : conserver PENDING
            return order;
        }

        boolean restored = true;

        // Parcourir les mouvements de stock
        for (StockMovement movement : movements) {

            // Restaurer uniquement les stocks diminués
            if ("DECREASE".equals(movement.getMovementType())) {

                try {

                    productRestClient.increaseStock(
                            movement.getProductId(),
                            order.getId(),
                            movement.getQuantity());

                } catch (RuntimeException e) {

                    // Une restauration a échoué
                    restored = false;
                }
            }
        }

        // Si toutes les restaurations ont réussi
        if (restored) {

            order.setStatus(OrderStatus.FAILED);
            order.setPhase(OrderPhase.COMPLETED);
        }

        return repository.save(order);
    }
    // Reprendre le traitement d'une commande existante
    public synchronized Order retryOrder(Long orderId) {

        // 1. Rechercher la commande
        Order order = repository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Commande introuvable"));

        // 2. Ne pas modifier une commande déjà terminée
        if (order.getStatus() != OrderStatus.PENDING) {
            return order;
        }

        // 3. Vérifier que la phase est connue
        if (order.getPhase() == null) {
            throw new IllegalArgumentException(
                    "Phase de traitement inconnue");
        }

        // 4. Reprendre une compensation interrompue
        if (order.getPhase() == OrderPhase.COMPENSATING) {
            return resumeCompensation(order);
        }

        // 5. Vérifier la phase de traitement
        if (order.getPhase() != OrderPhase.PROCESSING) {
            throw new IllegalArgumentException(
                    "Phase de traitement invalide");
        }

        // 6. Reprendre les diminutions du stock
        for (OrderItem item : order.getItems()) {

            try {

                // L'idempotence empêche une double diminution
                productRestClient.decreaseStock(
                        item.getProductId(),
                        order.getId(),
                        item.getQuantity());

            } catch (FeignException e) {

                // Échec certain : commencer la compensation
                if (e.status() == 404 || e.status() == 409) {

                    order.setPhase(OrderPhase.COMPENSATING);
                    order = repository.save(order);

                    return resumeCompensation(order);
                }

                // Résultat incertain : conserver PENDING
                return repository.save(order);

            } catch (RuntimeException e) {

                return repository.save(order);
            }
        }

        // 7. Toutes les diminutions ont réussi
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPhase(OrderPhase.COMPLETED);

        return repository.save(order);
    }
}
