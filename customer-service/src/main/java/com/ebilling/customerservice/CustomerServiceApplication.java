package com.ebilling.customerservice;

import com.ebilling.customerservice.entities.Customer;
import com.ebilling.customerservice.repositories.CustomerRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class CustomerServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CustomerServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner init(CustomerRepository repo) {
        return args -> {
            repo.save(Customer.builder().nom("Hassen").cin("12345678")
                .telephone("22111222").email("hassen@mail.tn").build());
            repo.save(Customer.builder().nom("Amira").cin("87654321")
                .telephone("55333444").email("amira@mail.tn").build());
        };
    }
}