
package com.example.InverntoryManagement.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;

@Data
public class AddProductRequest {

    @NotBlank(message = "Product name is required")
    @Size(min = 2, max = 100,
            message = "Product name must be between 2 and 100 characters")
    private String productName;


    @NotBlank(message = "Product description is required")
    @Size(min = 10, max = 500,
            message = "Product description must be between 10 and 500 characters")
    private String productDescription;


    @NotNull(message = "Purchase price is required")
    @DecimalMin(value = "0.01",
            message = "Purchase price must be greater than 0")
    @Digits(integer = 8, fraction = 2,
            message = "Purchase price can have maximum 8 integer digits and 2 decimal places")
    private Double purchasePrice;


    @NotNull(message = "Selling price is required")
    @DecimalMin(value = "0.01",
            message = "Selling price must be greater than 0")
    @Digits(integer = 8, fraction = 2,
            message = "Selling price can have maximum 8 integer digits and 2 decimal places")
    private Double sellingPrice;


    @NotNull(message = "Product image is required")
    @NotEmpty(message = "Product image cannot be empty")
    private MultipartFile productImage;


    @NotNull(message = "Category ID is required")
    @Positive(message = "Category ID must be a positive number")
    private Integer categoryId;

    private Long unit;

}
