package org.example.orderservice.model;

// Les différents états possibles d'une commande
public enum OrderStatus {

    PENDING,    // Commande en cours de traitement

    CONFIRMED,  // Commande confirmée avec succès

    FAILED      // Échec du traitement de la commande
}