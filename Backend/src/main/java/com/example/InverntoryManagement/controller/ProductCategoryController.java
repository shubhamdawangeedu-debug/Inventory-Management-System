package com.example.InverntoryManagement.controller;


import com.example.InverntoryManagement.dto.AddProductCategoryRequest;
import com.example.InverntoryManagement.dto.GetProductCategoryResponse;
import com.example.InverntoryManagement.entity.ProductCategory;
import com.example.InverntoryManagement.repository.ProductCategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
public class ProductCategoryController {

    private final ProductCategoryRepository productCategoryRepository;

    public ProductCategoryController(ProductCategoryRepository productCategoryRepository) {
        this.productCategoryRepository = productCategoryRepository;
    }

    @PostMapping
    public ResponseEntity<String> createProductCategory(@RequestBody AddProductCategoryRequest  addProductCategoryRequest) {

        ProductCategory productCategory = new ProductCategory();
        productCategory.setName(addProductCategoryRequest.getName());
        productCategory.setDescription(addProductCategoryRequest.getDescription());

        productCategory =  productCategoryRepository.save(productCategory);

        if(productCategory != null){
            return ResponseEntity.status(HttpStatus.CREATED).body("Product Category saved : " + productCategory.getId());
        }

        else{
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Unable to create Product Category");
        }
    }

    @GetMapping
    public ResponseEntity<List<GetProductCategoryResponse>> getAllProductCategories() {

        List<GetProductCategoryResponse> productCategoryResponseList = productCategoryRepository.findAllProductCategory();

        if(productCategoryResponseList.isEmpty()){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ArrayList<>());
        }

        return ResponseEntity.status(HttpStatus.OK).body(productCategoryResponseList);
    }
}
