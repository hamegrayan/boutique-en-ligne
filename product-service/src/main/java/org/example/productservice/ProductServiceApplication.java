package org.example.productservice;

import org.example.productservice.model.Product;
import org.example.productservice.repository.ProductRepository;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;

import java.math.BigDecimal;

@SpringBootApplication
public class ProductServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                ProductServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner initProducts(ProductRepository repository) {
        return args -> {

            if (repository.count() == 0) {

                repository.save(new Product(
                        null,
                        "PC portable Acer",
                        "32 Go RAM, SSD 1 To",
                        new BigDecimal("280000.00"),
                        10));

                repository.save(new Product(
                        null,
                        "Souris Logitech",
                        "Souris sans fil",
                        new BigDecimal("3500.00"),
                        20));

                repository.save(new Product(
                        null,
                        "Clavier mécanique",
                        "Clavier AZERTY RGB",
                        new BigDecimal("7500.00"),
                        15));

                repository.save(new Product(
                        null,
                        "Ecran Samsung",
                        "Ecran Full HD 27 pouces",
                        new BigDecimal("35000.00"),
                        5));

                repository.save(new Product(
                        null,
                        "Casque JBL",
                        "Casque Bluetooth",
                        new BigDecimal("12000.00"),
                        0));
            }
        };
    }
}