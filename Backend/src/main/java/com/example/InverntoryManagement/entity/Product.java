
package com.example.InverntoryManagement.entity;

import com.example.InverntoryManagement.enums.ProductStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Entity
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Product name is required")
    @Size(min = 3, max = 50,
            message = "Product name should be between 3 and 50 characters")
    private String productName;

    @NotBlank(message = "Product description is required")
    @Size(min = 3, max = 500,
            message = "Description should be between 3 and 500 characters")
    private String productDescription;

    @NotNull(message = "Purchase price is required")
    @DecimalMin(value = "0.01",
            message = "Purchase price must be greater than 0")
    private Double purchasePrice;

    @NotNull(message = "Selling price is required")
    @DecimalMin(value = "0.01",
            message = "Selling price must be greater than 0")
    private Double sellingPrice;

    @NotNull(message = "Product unit is required")
    @Positive(message = "Product unit must be greater than 0")
    private Long unit;

    private String productImageUrl;

    @NotNull(message = "Product category is required")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private ProductCategory category;

    @NotBlank(message = "Barcode is required")
    @Column(unique = true)
    private String barcode;

    @OneToMany(mappedBy = "product")
    private List<Inventory> inventories;

    @NotNull(message = "Product status is required")
    @Enumerated(EnumType.STRING)
    private ProductStatus status;


}
