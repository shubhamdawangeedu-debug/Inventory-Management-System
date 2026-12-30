package com.example.InverntoryManagement.serivice;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadPath;

    public FileStorageService(Path uploadPath) {
        this.uploadPath = uploadPath;
    }

    public String saveImage(MultipartFile image)
            throws IOException {

        if (image == null || image.isEmpty()) {
            throw new IllegalArgumentException(
                    "Image is required"
            );
        }

        String originalName = image.getOriginalFilename();

        String extension = originalName.substring(
                originalName.lastIndexOf(".")
        ).toLowerCase();

        if (!List.of(".jpg", ".jpeg", ".png", ".webp")
                .contains(extension)) {
            throw new IllegalArgumentException(
                    "Invalid image format"
            );
        }

        String fileName = UUID.randomUUID() + extension;

        Path targetPath = uploadPath.resolve(fileName)
                .normalize();

        if (!targetPath.startsWith(uploadPath)) {
            throw new IllegalArgumentException(
                    "Invalid file path"
            );
        }

        Files.copy(
                image.getInputStream(),
                targetPath
        );

        return "/uploads/products/" + fileName;
    }
}