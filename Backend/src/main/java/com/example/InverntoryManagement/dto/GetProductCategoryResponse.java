package com.example.InverntoryManagement.dto;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.ToString;


@AllArgsConstructor
@Getter
@ToString
public class GetProductCategoryResponse {

    private Integer id;

    private String name;

    private String description;
}
