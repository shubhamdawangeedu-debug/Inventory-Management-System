package com.example.InverntoryManagement.controller;


import com.example.InverntoryManagement.dto.AddProductRequest;
import com.example.InverntoryManagement.entity.Product;
import com.example.InverntoryManagement.repository.ProductRepository;
import com.example.InverntoryManagement.repository.UserRespostory;
import com.example.InverntoryManagement.serivice.JwtBlacklistService;
import com.example.InverntoryManagement.serivice.ProductManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductManagementService productManagementService;

    public ProductController(ProductManagementService productManagementService) {
        this.productManagementService = productManagementService;
    }

    @PostMapping
    public ResponseEntity<?> addProduct(@Valid @RequestBody AddProductRequest addProductRequest) {

        return productManagementService.addProduct(addProductRequest);


    }




}
