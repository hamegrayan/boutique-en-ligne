package org.example.customerservice.controller;

import org.example.customerservice.model.Customer;
import org.example.customerservice.service.CustomerService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/customers")
@RequiredArgsConstructor
public class CustomerRestController {

    private final CustomerService service;

    // Consulter ou rechercher des clients
    @GetMapping
    public List<Customer> findAll(
            @RequestParam(required = false) String name) {

        if (name != null) {
            return service.searchCustomers(name);
        }

        return service.findAll();
    }

    // Consulter un client par son identifiant
    @GetMapping("/{id}")
    public ResponseEntity<Customer> findById(
            @PathVariable Long id) {

        Customer customer = service.findById(id);

        if (customer == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(customer);
    }

    // Créer un client
    @PostMapping
    public ResponseEntity<Customer> create(
            @RequestBody Customer customer) {

        Customer savedCustomer =
                service.createCustomer(customer);

        return ResponseEntity
                .created(URI.create(
                        "/customers/" + savedCustomer.getId()))
                .body(savedCustomer);
    }

    // Modifier un client
    @PutMapping("/{id}")
    public ResponseEntity<Customer> update(
            @PathVariable Long id,
            @RequestBody Customer data) {

        Customer customer =
                service.updateCustomer(id, data);

        if (customer == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(customer);
    }

    // Supprimer un client
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        if (!service.deleteCustomer(id)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    // Gérer les erreurs de validation
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>>
    handleValidationException(IllegalArgumentException e) {

        return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
    }
}