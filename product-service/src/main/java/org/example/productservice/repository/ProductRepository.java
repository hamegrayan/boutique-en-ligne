package org.example.productservice.repository;

import org.example.productservice.model.Product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

import java.util.Optional;

// Interface permettant d'accéder aux produits dans la base de données
public interface ProductRepository
        extends JpaRepository<Product, Long> {

    // Rechercher les produits par nom sans tenir compte
    // des majuscules et des minuscules
    List<Product> findByNameContainingIgnoreCase(String name);

    // Indique que la requête modifie les données
    // clearAutomatically permet de vider le contexte de
    // persistance après la modification pour éviter
    // de conserver des données obsolètes
    @Modifying(clearAutomatically = true)

    // Requête JPQL permettant de diminuer le stock
    @Query("UPDATE Product p " +

            // Soustraire la quantité commandée du stock actuel
            "SET p.stock = p.stock - :quantity " +

            // Vérifier que le produit existe et que
            // son stock est suffisant
            "WHERE p.id = :id AND p.stock >= :quantity " +

            // Vérifier que la quantité commandée est positive
            "AND :quantity > 0")

    // Retourne 1 si le stock a été modifié
    // Retourne 0 si aucune modification n'a été effectuée
    int decreaseStock(

            // Identifiant du produit concerné
            @Param("id") Long id,

            // Quantité à retirer du stock
            @Param("quantity") Integer quantity);


    // Restaurer la quantité dans le stock du produit
    @Modifying(clearAutomatically = true)
    @Query("UPDATE Product p " +
            "SET p.stock = p.stock + :quantity " +
            "WHERE p.id = :id AND :quantity > 0")
    int increaseStock(
            @Param("id") Long id,
            @Param("quantity") Integer quantity);

    // Verrouiller le produit pendant la transaction
    @Query(value = "SELECT * FROM product WHERE id = :id FOR UPDATE",
            nativeQuery = true)
    Optional<Product> findByIdForUpdate(@Param("id") Long id);
}