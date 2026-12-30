package com.example.InverntoryManagement.controller;


import com.example.InverntoryManagement.dto.AddProductCategoryRequest;
import com.example.InverntoryManagement.entity.ProductCategory;
import com.example.InverntoryManagement.serivice.ProductManagementService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin")
public class AdminController {
    private final ProductManagementService productManagementService;

    public AdminController(ProductManagementService productManagementService) {
        this.productManagementService = productManagementService;
    }

    @PostMapping("addProductCategory")
    public ResponseEntity<?> addProductCategory(@RequestBody AddProductCategoryRequest productCategory) {
        return productManagementService.addProductCategory(productCategory);
    }
}
