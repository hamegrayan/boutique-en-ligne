package org.example.orderservice.client;

import org.example.orderservice.model.Customer;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

// Définir le microservice distant à contacter
@FeignClient(name = "customer-service")
public interface CustomerRestClient {

    // Récupérer un client par son identifiant
    @GetMapping("/customers/{id}")
    Customer findById(@PathVariable("id") Long id);
}