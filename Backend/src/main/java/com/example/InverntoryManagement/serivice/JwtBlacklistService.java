
package com.example.InverntoryManagement.serivice;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;

@Service
public class JwtBlacklistService {

    private final StringRedisTemplate redisTemplate;

    public JwtBlacklistService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void revokeToken(Jwt jwt) {

        String jti = jwt.getId();
        Instant expiration = jwt.getExpiresAt();

        if (jti == null || expiration == null) {
            throw new IllegalArgumentException(
                    "JWT ID or expiration is missing"
            );
        }

        Duration remainingTime =
                Duration.between(Instant.now(), expiration);

        if (remainingTime.isNegative() || remainingTime.isZero()) {
            return;
        }

        redisTemplate.opsForValue().set(
                "blacklist:" + jti,
                "revoked",
                remainingTime
        );
    }

    public boolean isTokenRevoked(String jti) {

        if (jti == null) {
            return true;
        }

        return Boolean.TRUE.equals(
                redisTemplate.hasKey("blacklist:" + jti)
        );
    }
}
