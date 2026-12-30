package com.example.InverntoryManagement.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "Username is Required")
    @Size(min = 3, message = "Minimum 3 character Username is required")
    private String username;
    @NotBlank(message = "Password is Required")
    @Size(min = 3, message = "Minimum 3 character Password is required")
    private String password;
}
