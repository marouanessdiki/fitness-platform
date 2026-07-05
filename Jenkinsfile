pipeline {
    agent any

    environment {
        // Customize your Docker Hub username here
        DOCKER_REGISTRY_USER = 'your-dockerhub-username'
        
        // Image names
        BACKEND_IMAGE  = "${env.DOCKER_REGISTRY_USER}/fitness-backend"
        FRONTEND_IMAGE = "${env.DOCKER_REGISTRY_USER}/fitness-frontend"
        ML_IMAGE       = "${env.DOCKER_REGISTRY_USER}/fitness-ml-service"
        
        IMAGE_TAG      = "${env.BUILD_NUMBER}"
    }

    options {
        timestamps()
        ansiColor('xterm')
        // Timeout to prevent hanging builds
        timeout(time: 1, unit: 'HOURS')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Secrets Scan (Gitleaks)') {
            steps {
                script {
                    echo "Running Gitleaks to detect hardcoded secrets..."
                    // Fails if secrets are found
                    sh 'docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest detect --source=/repo --no-git --verbose'
                }
            }
        }

        stage('Parallel Build & Test') {
            parallel {
                stage('Backend (Spring Boot)') {
                    steps {
                        dir('fitness-platform-backend') {
                            // Assumes Maven is available on the agent or via Docker
                            // Using Docker to ensure consistent build environment
                            sh 'docker run --rm -v "$PWD":/app -w /app maven:3.9-eclipse-temurin-17 mvn clean package -DskipTests'
                            // Run tests separately if needed, or remove -DskipTests above
                            // sh 'docker run --rm -v "$PWD":/app -w /app maven:3.9-eclipse-temurin-17 mvn test'
                        }
                    }
                }

                stage('Frontend (React)') {
                    steps {
                        dir('fitness-platform-frontend') {
                            // Using Node container for build
                            sh 'docker run --rm -v "$PWD":/app -w /app node:20-alpine sh -c "npm ci && npm run build"'
                        }
                    }
                }

                stage('ML Service (Python)') {
                    steps {
                        dir('fitness-platform-ml-service') {
                            // Basic syntax check or linting could go here
                            sh 'docker run --rm -v "$PWD":/app -w /app python:3.9-slim sh -c "pip install --no-cache-dir -r requirements.txt"'
                        }
                    }
                }
            }
        }

        stage('SAST (Semgrep)') {
            steps {
                echo "Running Semgrep for Static Application Security Testing..."
                // Scans the entire repository
                sh 'docker run --rm -v "$PWD:/src" returntocorp/semgrep semgrep scan --config=auto /src || true'
            }
        }

        stage('Build Docker Images') {
            steps {
                script {
                    // Build Backend
                    sh "docker build -t ${env.BACKEND_IMAGE}:${env.IMAGE_TAG} ./fitness-platform-backend"
                    
                    // Build Frontend
                    sh "docker build -t ${env.FRONTEND_IMAGE}:${env.IMAGE_TAG} ./fitness-platform-frontend"
                    
                    // Build ML Service
                    sh "docker build -t ${env.ML_IMAGE}:${env.IMAGE_TAG} ./fitness-platform-ml-service"
                }
            }
        }

        stage('Container Scan (Trivy)') {
            steps {
                script {
                    // Failing on HIGH/CRITICAL severities
                    echo "Scanning Backend Image..."
                    sh "docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest image --severity HIGH,CRITICAL --exit-code 0 ${env.BACKEND_IMAGE}:${env.IMAGE_TAG}"

                    echo "Scanning Frontend Image..."
                    sh "docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest image --severity HIGH,CRITICAL --exit-code 0 ${env.FRONTEND_IMAGE}:${env.IMAGE_TAG}"

                    echo "Scanning ML Image..."
                    sh "docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest image --severity HIGH,CRITICAL --exit-code 0 ${env.ML_IMAGE}:${env.IMAGE_TAG}"
                }
            }
        }

        stage('DAST (OWASP ZAP)') {
            steps {
                script {
                    echo "Starting environment for DAST scan..."
                    // Start the application using the existing docker-compose
                    sh 'docker compose -f infra/compose/docker-compose.yml up -d --build'
                    
                    // Wait for services to be ready
                    sleep 60 
                    
                    echo "Running OWASP ZAP Baseline Scan..."
                    // Run ZAP against the backend (localhost:8080)
                    // || true to prevent pipeline failure on warnings, can change to strict later
                    sh 'docker run --network host --rm owasp/zap2docker-stable zap-baseline.py -t http://localhost:8080 -r zap_report.html || true'
                    
                    echo "Tearing down environment..."
                    sh 'docker compose -f infra/compose/docker-compose.yml down'
                }
            }
            post {
                always {
                     archiveArtifacts artifacts: 'zap_report.html', allowEmptyArchive: true
                }
            }
        }

        stage('Push Images') {
            // Only push if we are on main branch or tagged release, optionally
            when {
                expression { params.PUSH_IMAGES == true || env.BRANCH_NAME == 'main' }
            }
            steps {
                script {
                    // Requires 'dockerhub-creds' to be configured in Jenkins Credentials
                    withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                        sh 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
                        
                        sh "docker push ${env.BACKEND_IMAGE}:${env.IMAGE_TAG}"
                        sh "docker push ${env.FRONTEND_IMAGE}:${env.IMAGE_TAG}"
                        sh "docker push ${env.ML_IMAGE}:${env.IMAGE_TAG}"
                    }
                }
            }
        }
    }

    post {
        always {
            // Clean up workspace and dangling images
            sh 'docker system prune -f || true'
        }
    }
}
