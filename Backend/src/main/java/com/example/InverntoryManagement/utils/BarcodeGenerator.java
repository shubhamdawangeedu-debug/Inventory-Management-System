package com.example.InverntoryManagement.utils;


import org.springframework.context.annotation.Bean;
import org.springframework.stereotype.Component;

@Component
public class BarcodeGenerator {

    private BarcodeGenerator() {}

    public static String formatName(String name) {

        String value = name.trim()
                .replaceAll("[^a-zA-Z0-9]", "")
                .toUpperCase();

        return value.substring(
                0, Math.min(value.length(), 4)
        ) + "X".repeat(Math.max(0, 4 - value.length()));
    }

    public static String generateBarcode(
            String category,
            String product,
            long uniqueId) {

        return String.format(
                "%s_%s_%06d",
                formatName(category),
                formatName(product),
                uniqueId
        );
    }
}