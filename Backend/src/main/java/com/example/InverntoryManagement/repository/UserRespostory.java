package com.example.InverntoryManagement.repository;

import com.example.InverntoryManagement.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.CrudRepository;

import java.util.Optional;

public interface UserRespostory extends CrudRepository<User, Long> {

    Optional<User> findByUsername(String username);


}
