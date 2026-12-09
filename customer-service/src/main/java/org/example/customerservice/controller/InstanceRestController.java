package org.example.customerservice.controller;

import org.springframework.core.env.Environment;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class InstanceRestController {

    private final Environment environment;

    public InstanceRestController(Environment environment) {
        this.environment = environment;
    }

    @GetMapping("/customers/instance")
    public String instance() {
        return "customer-service sur le port "
                + environment.getProperty("local.server.port");
    }
}