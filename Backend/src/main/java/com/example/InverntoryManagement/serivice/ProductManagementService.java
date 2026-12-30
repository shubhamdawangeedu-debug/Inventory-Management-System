package com.example.InverntoryManagement.serivice;

import com.example.InverntoryManagement.controller.ProductController;
import com.example.InverntoryManagement.dto.AddProductCategoryRequest;
import com.example.InverntoryManagement.dto.AddProductRequest;
import com.example.InverntoryManagement.entity.Product;
import com.example.InverntoryManagement.entity.ProductCategory;
import com.example.InverntoryManagement.exception.ResourceNotFoundException;
import com.example.InverntoryManagement.repository.ProductCategoryRepository;
import com.example.InverntoryManagement.repository.ProductRepository;
import com.example.InverntoryManagement.utils.BarcodeGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;

@Service
public class ProductManagementService {

    private final ProductRepository productRepository;
    private final ProductCategoryRepository productCategoryRepository;
    private final FileStorageService fileStorageService;
    private final BarcodeGenerator barcodeGenerator;

    public ProductManagementService(ProductRepository productRepository, ProductCategoryRepository productCategoryRepository, FileStorageService fileStorageService, BarcodeGenerator barcodeGenerator) {
        this.productRepository = productRepository;
        this.productCategoryRepository = productCategoryRepository;
        this.fileStorageService = fileStorageService;
        this.barcodeGenerator = barcodeGenerator;

    }

    @Transactional
    public ResponseEntity<?> addProduct(AddProductRequest addProductRequest) {

        ProductCategory category = productCategoryRepository.findById(addProductRequest.getCategoryId()).orElseThrow(() ->
                new ResourceNotFoundException("there will be no category associated with id : "+ addProductRequest.getCategoryId())
        );

        Product product = new Product();

        product.setProductName(addProductRequest.getProductName());

        product.setProductDescription(addProductRequest.getProductDescription());

        product.setPurchasePrice(addProductRequest.getPurchasePrice());

        product.setSellingPrice(addProductRequest.getSellingPrice());

        product.setUnit(addProductRequest.getUnit());

        try {
            String url = fileStorageService.saveImage(addProductRequest.getProductImage());
            product.setProductImageUrl(url);
        } catch (IOException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error while saving image : "  + e.getMessage());
        }

        product.setCategory(category);


        product = productRepository.save(product);

        product.setBarcode(barcodeGenerator.generateBarcode(category.getName(), product.getProductName(), product.getId()));



        product =productRepository.save(product);


        return new ResponseEntity<>("Product Saved with id : "+ product.getId(), HttpStatus.OK);
    }

    @Transactional
    public ResponseEntity<?> addProductCategory(AddProductCategoryRequest addProductCategoryRequest) {
        ProductCategory category = new ProductCategory();
        category.setName(addProductCategoryRequest.getName());
        category.setDescription(addProductCategoryRequest.getDescription());
        if(productCategoryRepository.save(category) != null)
            return new ResponseEntity<>("Product Category Saved", HttpStatus.OK);
        else
            return new ResponseEntity<>("Product Category Not Saved", HttpStatus.INTERNAL_SERVER_ERROR);


    }
}
