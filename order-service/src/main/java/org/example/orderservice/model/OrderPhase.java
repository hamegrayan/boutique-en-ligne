package org.example.orderservice.model;

public enum OrderPhase {

    PROCESSING,     // Diminution du stock en cours

    COMPENSATING,   // Restauration du stock en cours

    COMPLETED       // Traitement terminé
}