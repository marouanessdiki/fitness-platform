# Deployment Guide

Complete guide for deploying the Fitness Platform to production environments.

---

## Table of Contents

1. [Deployment Options](#deployment-options)
2. [Docker Compose Deployment](#docker-compose-deployment)
3. [Kubernetes Deployment](#kubernetes-deployment)
4. [ArgoCD GitOps](#argocd-gitops)
5. [CI/CD Pipeline](#cicd-pipeline)
6. [Environment Configuration](#environment-configuration)
7. [Health Monitoring](#health-monitoring)
8. [Scaling](#scaling)
9. [Backup & Recovery](#backup--recovery)
10. [Troubleshooting](#troubleshooting)

---

## Deployment Options

| Method | Best For | Complexity | Scalability |
|--------|----------|------------|-------------|
| **Docker Compose** | Development, small deployments | Low | Limited |
| **Kubernetes** | Production, enterprise | Medium | High |
| **ArgoCD + K8s** | GitOps, continuous deployment | Medium | High |

---

## Docker Compose Deployment

### Prerequisites

- Docker Engine 24.0+
- Docker Compose 2.20+
- 4GB RAM minimum
- 20GB disk space

### Step-by-Step Deployment

#### 1. Clone and Configure

```bash
# Clone repository
git clone https://github.com/marouanessdiki/fitness-platform.git
cd fitness-platform

# Create environment file
cat > infra/compose/.env << 'EOF'
# Database
POSTGRES_DB=fitness_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password_here
POSTGRES_PORT=5433

# ML Service
GEMINI_API_KEY=your_gemini_api_key
FLASK_ENV=production
ML_SERVICE_PORT=5050

# Backend  
SPRING_PROFILE=prod

# Frontend
REACT_APP_API_URL=http://your-domain.com:8080
FRONTEND_PORT=3000
EOF
```

#### 2. Build and Start Services

```bash
cd infra/compose

# Build all images
docker compose build

# Start in detached mode
docker compose up -d

# Verify all services are running
docker compose ps
```

**Expected Output:**
```
NAME                          STATUS          PORTS
fitness-platform-backend      Up (healthy)    8080->8080/tcp
fitness-platform-frontend     Up (healthy)    3000->80/tcp
fitness-platform-ml-service   Up (healthy)    5050->5000/tcp
fitness-platform-db           Up (healthy)    5433->5432/tcp
```

#### 3. Verify Deployment

```bash
# Check all health endpoints
curl http://localhost:3000                     # Frontend
curl http://localhost:8080/actuator/health     # Backend
curl http://localhost:5050/health              # ML Service

# View logs
docker compose logs -f                         # All services
docker compose logs -f backend                 # Specific service
```

### Managing Docker Compose

| Command | Description |
|---------|-------------|
| `docker compose up -d` | Start all services |
| `docker compose down` | Stop all services |
| `docker compose down -v` | Stop and remove volumes (data loss!) |
| `docker compose restart backend` | Restart specific service |
| `docker compose logs -f --tail=100` | View last 100 log lines |
| `docker compose pull` | Pull latest images |
| `docker compose up -d --build` | Rebuild and restart |

---

## Kubernetes Deployment

### Prerequisites

- Kubernetes cluster (1.25+)
  - Options: minikube, kind, EKS, GKE, AKS
- kubectl configured
- NGINX Ingress Controller installed
- Container registry access (GHCR, DockerHub, etc.)

### Cluster Setup (Minikube Example)

```bash
# Start minikube
minikube start --cpus=4 --memory=8192

# Enable ingress addon
minikube addons enable ingress

# Verify cluster
kubectl cluster-info
kubectl get nodes
```

### Step-by-Step Deployment

#### 1. Build and Push Docker Images

```bash
# Set your registry
export REGISTRY=ghcr.io/marouanessdiki

# Build images
docker build -t $REGISTRY/fitness-frontend:latest ./fitness-platform-frontend
docker build -t $REGISTRY/fitness-backend:latest ./fitness-platform-backend
docker build -t $REGISTRY/fitness-ml:latest ./fitness-platform-ml-service

# Push to registry
docker push $REGISTRY/fitness-frontend:latest
docker push $REGISTRY/fitness-backend:latest
docker push $REGISTRY/fitness-ml:latest
```

#### 2. Configure Secrets

**⚠️ IMPORTANT:** Edit `secrets.yaml` with your actual values before applying!

```bash
cd infra/k8s/base

# Encode your secrets
echo -n 'your_db_password' | base64
# Output: eW91cl9kYl9wYXNzd29yZA==

echo -n 'your_gemini_api_key' | base64
# Output: eW91cl9nZW1pbmlfYXBpX2tleQ==

# Edit secrets.yaml with encoded values
# Then apply:
kubectl apply -f secrets.yaml
```

#### 3. Deploy All Resources

```bash
cd infra/k8s/base

# Apply in order (dependencies first)
kubectl apply -f namespace.yaml    # Create namespace
kubectl apply -f configmap.yaml    # Configuration
kubectl apply -f secrets.yaml      # Secrets (already done above)
kubectl apply -f postgres.yaml     # Database first
kubectl apply -f ml.yaml           # ML service
kubectl apply -f backend.yaml      # Backend (depends on postgres, ml)
kubectl apply -f frontend.yaml     # Frontend (depends on backend)
kubectl apply -f ingress.yaml      # Ingress routing

# Or apply all at once
kubectl apply -f .
```

#### 4. Verify Deployment

```bash
# Check namespace
kubectl get all -n fitness-platform

# Expected output:
# NAME                              READY   STATUS    RESTARTS   AGE
# pod/backend-xxxxx-xxxxx           1/1     Running   0          5m
# pod/frontend-xxxxx-xxxxx          1/1     Running   0          5m
# pod/ml-service-xxxxx-xxxxx        1/1     Running   0          5m
# pod/postgres-xxxxx-xxxxx          1/1     Running   0          5m

# Check services
kubectl get svc -n fitness-platform

# Check ingress
kubectl get ingress -n fitness-platform

# View pod logs
kubectl logs -f deployment/backend -n fitness-platform
```

#### 5. Access the Application

**For Minikube:**
```bash
# Get minikube IP
minikube ip
# Example: 192.168.49.2

# Add to /etc/hosts (or C:\Windows\System32\drivers\etc\hosts)
192.168.49.2 fitness-platform.local
192.168.49.2 api.fitness-platform.local
```

Then open: http://fitness-platform.local

### Kubernetes Resource Limits

| Service | CPU Request | CPU Limit | Memory Request | Memory Limit |
|---------|-------------|-----------|----------------|--------------|
| Frontend | 100m | 200m | 128Mi | 256Mi |
| Backend | 250m | 500m | 512Mi | 1Gi |
| ML Service | 250m | 1000m | 512Mi | 2Gi |
| PostgreSQL | 100m | 500m | 256Mi | 512Mi |

---

## ArgoCD GitOps

ArgoCD enables GitOps-style continuous deployment where Git is the source of truth.

### Install ArgoCD

```bash
# Create namespace
kubectl create namespace argocd

# Install ArgoCD
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Wait for pods to be ready
kubectl wait --for=condition=Ready pods --all -n argocd --timeout=300s
```

### Access ArgoCD UI

```bash
# Get initial admin password
kubectl -n argocd get secret argocd-initial-admin-secret \
  -o jsonpath="{.data.password}" | base64 -d

# Port forward to access UI
kubectl port-forward svc/argocd-server -n argocd 8080:443

# Open browser: https://localhost:8080
# Username: admin
# Password: (output from above command)
```

### Deploy Application via ArgoCD

```bash
# Apply ArgoCD application manifest
kubectl apply -f infra/argocd/app-dev.yaml

# Check application status
kubectl get applications -n argocd
```

### ArgoCD Application Structure

```yaml
# infra/argocd/app-dev.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: fitness-platform-dev
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/marouanessdiki/fitness-platform.git
    targetRevision: develop          # Branch to track
    path: infra/k8s/base             # Path to manifests
  destination:
    server: https://kubernetes.default.svc
    namespace: fitness-platform
  syncPolicy:
    automated:
      prune: true                    # Delete removed resources
      selfHeal: true                 # Revert manual changes
```

### GitOps Workflow

1. **Developer** pushes code to `develop` branch
2. **CI Pipeline** builds and pushes new Docker images
3. **Developer** updates image tags in `infra/k8s/base/*.yaml`
4. **ArgoCD** detects changes and syncs to cluster
5. **Cluster** rolls out new deployments

---

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) automates building, testing, and deploying.

### Pipeline Stages

```
┌─────────┐    ┌──────────┐    ┌──────────┐    ┌─────────────┐    ┌───────────┐
│ Trigger │───▶│  Build   │───▶│   Test   │───▶│   Docker    │───▶│ Security  │
│  (push) │    │ Services │    │ Services │    │ Build/Push  │    │   Scan    │
└─────────┘    └──────────┘    └──────────┘    └─────────────┘    └───────────┘
```

### Jobs Overview

| Job | Runs On | Actions |
|-----|---------|---------|
| **backend** | ubuntu-latest | Maven build, unit tests, integration tests |
| **frontend** | ubuntu-latest | npm install, lint, test, build |
| **ml-service** | ubuntu-latest | pip install, flake8, pytest |
| **docker-build** | ubuntu-latest | Build & push to GHCR (main/develop only) |
| **security-scan** | ubuntu-latest | Trivy vulnerability scanning |

### Required GitHub Secrets

Navigate to: Repository → Settings → Secrets and variables → Actions

| Secret | Required | Description |
|--------|----------|-------------|
| `GITHUB_TOKEN` | Auto | Automatically provided for GHCR |
| `GEMINI_API_KEY` | Optional | For ML service integration tests |

### Manual Deployment Trigger

You can add a workflow dispatch trigger for manual deployments:

```yaml
on:
  workflow_dispatch:
    inputs:
      environment:
        description: 'Environment to deploy'
        required: true
        default: 'staging'
        type: choice
        options:
          - staging
          - production
```

---

## Environment Configuration

### Production Checklist

- [ ] **Secrets:** Never commit real secrets to Git
- [ ] **HTTPS:** Enable SSL/TLS certificates
- [ ] **Database:** Use managed PostgreSQL (RDS, Cloud SQL)
- [ ] **Backup:** Configure automated database backups
- [ ] **Logging:** Centralize logs (ELK, CloudWatch, etc.)
- [ ] **Monitoring:** Set up health checks and alerts
- [ ] **Scaling:** Configure horizontal pod autoscaling

### Environment-Specific Configs

| Environment | SPRING_PROFILE | FLASK_ENV | Replicas |
|-------------|----------------|-----------|----------|
| Development | dev | development | 1 |
| Staging | staging | production | 2 |
| Production | prod | production | 3+ |

---

## Health Monitoring

### Health Check Endpoints

| Service | Endpoint | Expected Response |
|---------|----------|-------------------|
| Backend | `GET /actuator/health` | `{"status":"UP"}` |
| Frontend | `GET /` | HTTP 200 |
| ML Service | `GET /health` | `{"status":"healthy"}` |
| PostgreSQL | `pg_isready` | Exit code 0 |

### Kubernetes Probes

All deployments include liveness and readiness probes:

```yaml
livenessProbe:              # Restart if fails
  httpGet:
    path: /actuator/health
    port: 8080
  initialDelaySeconds: 60   # Wait for app startup
  periodSeconds: 10         # Check every 10s

readinessProbe:             # Remove from load balancer if fails
  httpGet:
    path: /actuator/health
    port: 8080
  initialDelaySeconds: 30
  periodSeconds: 5
```

### Monitoring Stack (Optional)

Deploy Prometheus + Grafana for metrics:

```bash
# Add Prometheus community Helm repo
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts

# Install kube-prometheus-stack
helm install monitoring prometheus-community/kube-prometheus-stack \
  --namespace monitoring --create-namespace
```

---

## Scaling

### Docker Compose Scaling

```bash
# Scale backend to 3 instances
docker compose up -d --scale backend=3

# Note: Requires load balancer (nginx) configuration
```

### Kubernetes Manual Scaling

```bash
# Scale deployment
kubectl scale deployment backend --replicas=3 -n fitness-platform

# Verify
kubectl get pods -n fitness-platform -l app=backend
```

### Kubernetes Autoscaling (HPA)

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
  namespace: fitness-platform
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

---

## Backup & Recovery

### PostgreSQL Backup

```bash
# Create backup
kubectl exec -n fitness-platform deployment/postgres -- \
  pg_dump -U postgres fitness_db > backup_$(date +%Y%m%d).sql

# Restore backup
kubectl exec -i -n fitness-platform deployment/postgres -- \
  psql -U postgres fitness_db < backup_20240129.sql
```

### Automated Backup CronJob

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: postgres-backup
  namespace: fitness-platform
spec:
  schedule: "0 2 * * *"  # Daily at 2 AM
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: backup
              image: postgres:16-alpine
              command: ["/bin/sh", "-c"]
              args:
                - pg_dump -h postgres -U postgres fitness_db | gzip > /backups/backup-$(date +%Y%m%d).sql.gz
          restartPolicy: OnFailure
```

---

## Troubleshooting

### Common Issues

| Issue | Diagnosis | Solution |
|-------|-----------|----------|
| **Pod CrashLoopBackOff** | `kubectl logs <pod>` | Check application errors, missing env vars |
| **ImagePullBackOff** | `kubectl describe pod <pod>` | Check image name, registry auth |
| **Service unreachable** | `kubectl get endpoints` | Verify pod labels match service selector |
| **Ingress not working** | `kubectl describe ingress` | Check ingress controller, TLS certs |
| **Database connection refused** | `kubectl logs backend` | Verify postgres service, credentials |

### Debugging Commands

```bash
# Get pod details
kubectl describe pod <pod-name> -n fitness-platform

# Interactive shell in pod
kubectl exec -it <pod-name> -n fitness-platform -- /bin/sh

# Check service endpoints
kubectl get endpoints -n fitness-platform

# Test internal DNS
kubectl run -it --rm debug --image=busybox -- nslookup backend.fitness-platform.svc.cluster.local

# Check resource usage
kubectl top pods -n fitness-platform
```

### Rollback Deployment

```bash
# View rollout history
kubectl rollout history deployment/backend -n fitness-platform

# Rollback to previous version
kubectl rollout undo deployment/backend -n fitness-platform

# Rollback to specific revision
kubectl rollout undo deployment/backend --to-revision=2 -n fitness-platform
```

---

## Next Steps

- Set up [SSL/TLS with cert-manager](https://cert-manager.io/docs/)
- Configure [external-dns](https://github.com/kubernetes-sigs/external-dns) for automatic DNS
- Implement [Velero](https://velero.io/) for cluster backup
- Add [Istio](https://istio.io/) service mesh for advanced traffic management
