package org.example.orderservice.exception;

import feign.FeignException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Traiter les erreurs de validation
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleValidation(
            IllegalArgumentException e) {

        return ResponseEntity.badRequest()
                .body(e.getMessage());
    }

    // Traiter les ressources distantes inexistantes
    @ExceptionHandler(FeignException.NotFound.class)
    public ResponseEntity<String> handleNotFound(
            FeignException.NotFound e) {

        return ResponseEntity.status(404)
                .body("Client ou produit introuvable");
    }

    // Traiter les autres erreurs de communication
    @ExceptionHandler(FeignException.class)
    public ResponseEntity<String> handleFeign(
            FeignException e) {

        return ResponseEntity.status(502)
                .body("Erreur de communication entre les services");
    }
}