package com.fitness.platform.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id = UUID.randomUUID();

    @Email
    @NotBlank
    @Column(unique = true, nullable = false)
    private String email;

    @Column(name = "password_hash")
    private String passwordHash;

    @NotBlank
    @Column(name = "first_name", nullable = false)
    private String firstName;

    @NotBlank
    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Column(name = "birth_date")
    private LocalDate birthDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender")
    private Gender gender;

    @Column(precision = 5, scale = 2)
    private BigDecimal weight;

    @Column(precision = 5, scale = 2)
    private BigDecimal height;

    @Enumerated(EnumType.STRING)
    @Column(name = "experience_level")
    private ExperienceLevel experienceLevel;

    @Enumerated(EnumType.STRING)
    @Column(name = "primary_goal")
    private PrimaryGoal primaryGoal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role = UserRole.USER;

    @Column(name = "oauth_provider")
    private String oauthProvider;

    @Column(name = "oauth_id")
    private String oauthId;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified = false;

    @Column(name = "profile_completed", nullable = false)
    private boolean profileCompleted = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, nullable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    // TODO: Uncomment when WorkoutProgram entity is created
    // @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    // private List<WorkoutProgram> workoutPrograms = new ArrayList<>();

    // TODO: Uncomment when UserProgress entity is created
    // @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    // private List<UserProgress> userProgress = new ArrayList<>();

    // Custom getters for boolean fields (Lombok generates isActive() and isEmailVerified())
    // Custom setter for isActive to match the field name
    public void setActive(boolean active) {
        this.isActive = active;
    }

    // TODO: Uncomment when WorkoutProgram entity is created
    // public List<WorkoutProgram> getWorkoutPrograms() {
    //     return workoutPrograms;
    // }

    // public void setWorkoutPrograms(List<WorkoutProgram> workoutPrograms) {
    //     this.workoutPrograms = workoutPrograms;
    // }

    // TODO: Uncomment when UserProgress entity is created
    // public List<UserProgress> getUserProgress() {
    //     return userProgress;
    // }

    // public void setUserProgress(List<UserProgress> userProgress) {
    //     this.userProgress = userProgress;
    // }

    // TODO: Uncomment when WorkoutProgram and UserProgress entities are created
    // Helper methods
    // public void addWorkoutProgram(WorkoutProgram workoutProgram) {
    //     workoutPrograms.add(workoutProgram);
    //     workoutProgram.setUser(this);
    // }

    // public void removeWorkoutProgram(WorkoutProgram workoutProgram) {
    //     workoutPrograms.remove(workoutProgram);
    //     workoutProgram.setUser(null);
    // }

    // public void addUserProgress(UserProgress progress) {
    //     userProgress.add(progress);
    //     progress.setUser(this);
    // }

    // public void removeUserProgress(UserProgress progress) {
    //     userProgress.remove(progress);
    //     progress.setUser(null);
    // }

    public boolean isOAuthUser() {
        return oauthProvider != null && oauthId != null;
    }

    public String getFullName() {
        return firstName + " " + lastName;
    }
}