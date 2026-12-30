package com.example.InverntoryManagement.repository;


import com.example.InverntoryManagement.dto.GetProductCategoryResponse;
import com.example.InverntoryManagement.entity.ProductCategory;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductCategoryRepository extends CrudRepository<ProductCategory, Integer> {


    @Query(
            value = "SELECT `id`, `name`,`description` FROM `product_category`",
            nativeQuery = true
    )

    public List<GetProductCategoryResponse> findAllProductCategory();
}
