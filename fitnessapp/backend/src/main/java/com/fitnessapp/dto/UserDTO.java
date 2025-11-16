package com.fitnessapp.dto;

import com.fitnessapp.entity.User;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class UserDTO {
    private UUID id;
    private String email;
    private String firstName;
    private String lastName;
    private LocalDate birthDate;
    private User.Gender gender;
    private BigDecimal weight;
    private BigDecimal height;
    private User.ExperienceLevel experienceLevel;
    private User.Goal primaryGoal;
    private User.UserRole role;
    private Boolean emailVerified;
    private String fullName;

    public UserDTO() {}

    public UserDTO(User user) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.firstName = user.getFirstName();
        this.lastName = user.getLastName();
        this.birthDate = user.getBirthDate();
        this.gender = user.getGender();
        this.weight = user.getWeight();
        this.height = user.getHeight();
        this.experienceLevel = user.getExperienceLevel();
        this.primaryGoal = user.getPrimaryGoal();
        this.role = user.getRole();
        this.emailVerified = user.getEmailVerified();
        this.fullName = user.getFullName();
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public LocalDate getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(LocalDate birthDate) {
        this.birthDate = birthDate;
    }

    public User.Gender getGender() {
        return gender;
    }

    public void setGender(User.Gender gender) {
        this.gender = gender;
    }

    public BigDecimal getWeight() {
        return weight;
    }

    public void setWeight(BigDecimal weight) {
        this.weight = weight;
    }

    public BigDecimal getHeight() {
        return height;
    }

    public void setHeight(BigDecimal height) {
        this.height = height;
    }

    public User.ExperienceLevel getExperienceLevel() {
        return experienceLevel;
    }

    public void setExperienceLevel(User.ExperienceLevel experienceLevel) {
        this.experienceLevel = experienceLevel;
    }

    public User.Goal getPrimaryGoal() {
        return primaryGoal;
    }

    public void setPrimaryGoal(User.Goal primaryGoal) {
        this.primaryGoal = primaryGoal;
    }

    public User.UserRole getRole() {
        return role;
    }

    public void setRole(User.UserRole role) {
        this.role = role;
    }

    public Boolean getEmailVerified() {
        return emailVerified;
    }

    public void setEmailVerified(Boolean emailVerified) {
        this.emailVerified = emailVerified;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }
}