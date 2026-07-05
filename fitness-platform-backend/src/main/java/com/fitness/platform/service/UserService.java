package com.fitness.platform.service;

import com.fitness.platform.entity.UserRole;

import com.fitness.platform.dto.*;
import com.fitness.platform.entity.User;
import com.fitness.platform.mapper.UserMapper;
import com.fitness.platform.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

@Service
public class UserService {

    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    private final UserRepository repo;
    private final PasswordEncoder passwordEncoder;
    private final com.fitness.platform.mapper.UserMapper userDTOMapper;

    public UserService(UserRepository repo, PasswordEncoder passwordEncoder,
            com.fitness.platform.mapper.UserMapper userDTOMapper) {
        this.repo = repo;
        this.passwordEncoder = passwordEncoder;
        this.userDTOMapper = userDTOMapper;
        logger.info("UserService initialized");
    }

    @Transactional
    public UserResponse create(UserCreateRequest req) {
        logger.debug("Creating user with email: {}", req.email());

        if (repo.existsByEmail(req.email())) {
            logger.warn("Attempt to create user with existing email: {}", req.email());
            throw new DataIntegrityViolationException("Email already in use");
        }

        User u = new User();
        u.setEmail(req.email());
        u.setPasswordHash(passwordEncoder.encode(req.password()));
        u.setFirstName(req.firstName());
        u.setLastName(req.lastName());
        u.setBirthDate(req.birthDate());
        u.setGender(req.gender());
        u.setWeight(req.weight());
        u.setHeight(req.height());
        u.setExperienceLevel(req.experienceLevel());
        u.setPrimaryGoal(req.primaryGoal());
        u.setRole(req.role() != null ? req.role() : UserRole.USER);

        User saved = repo.save(u);
        logger.info("User created successfully with ID: {}", saved.getId());
        return UserMapper.toResponse(saved);
    }

    public UserResponse get(UUID id) {
        logger.debug("Fetching user with ID: {}", id);
        User u = repo.findById(id).orElseThrow(() -> notFound(id));
        logger.debug("User found: {}", id);
        return UserMapper.toResponse(u);
    }

    public UserDTO getUserProfile(UUID id) {
        logger.debug("Fetching user profile with ID: {}", id);
        User u = repo.findById(id).orElseThrow(() -> notFound(id));
        logger.debug("User profile found: {}", id);
        return userDTOMapper.toDTO(u);
    }

    public Page<UserResponse> list(Pageable pageable) {
        logger.debug("Fetching users with pageable: page={}, size={}",
                pageable.getPageNumber(), pageable.getPageSize());
        Page<UserResponse> result = repo.findAll(pageable).map(UserMapper::toResponse);
        logger.debug("Found {} users", result.getTotalElements());
        return result;
    }

    @Transactional
    public UserResponse update(UUID id, UserUpdateRequest req) {
        logger.debug("Updating user with ID: {}", id);
        User u = repo.findById(id).orElseThrow(() -> notFound(id));

        // handle unique email
        if (!u.getEmail().equals(req.email()) && repo.existsByEmail(req.email())) {
            logger.warn("Attempt to update user {} with existing email: {}", id, req.email());
            throw new DataIntegrityViolationException("Email already in use");
        }

        u.setEmail(req.email());
        if (req.password() != null && !req.password().isBlank()) {
            logger.debug("Updating password for user: {}", id);
            u.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        u.setFirstName(req.firstName());
        u.setLastName(req.lastName());
        u.setBirthDate(req.birthDate());
        u.setGender(req.gender());
        u.setWeight(req.weight());
        u.setHeight(req.height());
        u.setExperienceLevel(req.experienceLevel());
        u.setPrimaryGoal(req.primaryGoal());
        if (req.role() != null)
            u.setRole(req.role());
        if (req.isActive() != null)
            u.setActive(req.isActive());
        if (req.emailVerified() != null)
            u.setEmailVerified(req.emailVerified());

        User updated = repo.save(u);
        logger.info("User updated successfully: {}", id);
        return UserMapper.toResponse(updated);
    }

    @Transactional
    public void delete(UUID id) {
        logger.debug("Deleting user with ID: {}", id);
        if (!repo.existsById(id))
            throw notFound(id);
        repo.deleteById(id);
        logger.info("User deleted successfully: {}", id);
    }

    private EntityNotFoundException notFound(UUID id) {
        return new EntityNotFoundException("User %s not found".formatted(id));
    }
}
