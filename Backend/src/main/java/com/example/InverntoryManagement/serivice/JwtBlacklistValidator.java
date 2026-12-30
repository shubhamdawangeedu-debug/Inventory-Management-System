
package com.example.InverntoryManagement.serivice;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

@Component
public class JwtBlacklistValidator
        implements OAuth2TokenValidator<Jwt> {

    private final JwtBlacklistService blacklistService;

    public JwtBlacklistValidator(
            JwtBlacklistService blacklistService) {
        this.blacklistService = blacklistService;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt jwt) {

        if (blacklistService.isTokenRevoked(jwt.getId())) {

            OAuth2Error error = new OAuth2Error(
                    "invalid_token",
                    "JWT has been revoked",
                    null
            );

            return OAuth2TokenValidatorResult.failure(error);
        }

        return OAuth2TokenValidatorResult.success();
    }
}
