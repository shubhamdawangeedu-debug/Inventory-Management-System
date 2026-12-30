package com.example.InverntoryManagement.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
@Entity
public class Warehouse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Size(min = 3, max = 100,
            message = "Warehouse name must be between 3 and 100 characters")
    @Column(nullable = false, unique = true)
    private String name;


    @Size(min = 3, max = 255,
            message = "Warehouse location must be between 3 and 255 characters")
    @Column(unique = true, nullable = false)
    private String location;


    @OneToMany(mappedBy = "warehouse")
    private List<Inventory> inventories;
}