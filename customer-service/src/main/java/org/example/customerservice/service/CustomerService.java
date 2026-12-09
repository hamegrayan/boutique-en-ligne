package org.example.customerservice.service;

import org.example.customerservice.model.Customer;
import org.example.customerservice.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

import java.util.List;

@Service
@RequiredArgsConstructor   // génère automatiquement un constructeur pour les attributs final non initialisés.
public class CustomerService {

    private final CustomerRepository repository;

    // Consulter tous les clients
    public List<Customer> findAll() {
        return repository.findAll();
    }

    // Consulter un client par son identifiant
    public Customer findById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // Ajouter un client
    public Customer createCustomer(Customer customer) {

        validateCustomer(customer);

        customer.setId(null);

        return repository.save(customer);
    }

    // Modifier un client
    public Customer updateCustomer(Long id, Customer data) {

        Customer customer = findById(id);

        if (customer == null) {
            return null;
        }

        validateCustomer(data);

        customer.setName(data.getName());
        customer.setEmail(data.getEmail());
        customer.setPhone(data.getPhone());
        customer.setAddress(data.getAddress());

        return repository.save(customer);
    }

    // Supprimer un client
    public boolean deleteCustomer(Long id) {

        if (!repository.existsById(id)) {
            return false;
        }

        repository.deleteById(id);

        return true;
    }

    // Rechercher des clients par nom
    public List<Customer> searchCustomers(String name) {

        if (name == null || name.trim().length() < 3) {
            throw new IllegalArgumentException(
                    "Saisir au moins 3 caractères");
        }

        return repository.findByNameContainingIgnoreCase(
                name.trim());
    }

    // Validation des données du client
    private void validateCustomer(Customer customer) {

        if (customer.getName() == null ||
                customer.getName().isBlank()) {

            throw new IllegalArgumentException(
                    "Le nom du client est obligatoire");
        }

        if (customer.getEmail() == null ||
                customer.getEmail().isBlank()) {

            throw new IllegalArgumentException(
                    "L'adresse email est obligatoire");
        }
    }
}