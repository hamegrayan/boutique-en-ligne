package org.example.customerservice;

import org.example.customerservice.model.Customer;
import org.example.customerservice.repository.CustomerRepository;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class CustomerServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                CustomerServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner initCustomers(CustomerRepository repository) {
        return args -> {

            if (repository.count() == 0) {

                repository.save(new Customer(
                        null, "Rayan",
                        "rayan@example.test",
                        "0550000001", "Tizi Ouzou"));

                repository.save(new Customer(
                        null, "Wissem",
                        "wissem@example.test",
                        "0550000002", "Alger"));

                repository.save(new Customer(
                            null, "Melissa",
                        "melissa@example.test",
                        "0550000003", "Bejaia"));
            }
        };
    }
}