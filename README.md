# Tickets | DevOps Project

An academic full-stack ticketing project focused on the development and deployment lifecycle of a containerized web application.

## Project scope
- Separate frontend and backend applications
- Containerized local development with Docker Compose
- Kubernetes deployment configurations using Helm
- CI/CD configuration with GitHub Actions and Jenkins

The project also explores container security scanning, application monitoring and GitOps deployment.

The detailed project documentation below describes the original infrastructure and deployment steps. These are historical coursework examples; verify paths, namespaces and resource names in your own environment before running commands.

## Objectives

- Containerize the web application with Docker.
- Deploy it to a local Kubernetes cluster (Minikube, Kind or k3s).
- Implement continuous integration with Jenkins.
- Monitor application metrics with Prometheus and Grafana.
- Optional extension: deploy to a managed cluster (AKS or EKS).

## Project components

### Web application
- Frontend and backend; container-compatible architecture.

### Containerization
- Dockerfiles for components and services.
- Docker Compose for local development.

### Continuous integration
- Jenkins pipeline for building Docker images, scanning with Trivy and pushing images to Docker Hub.

### Kubernetes deployment
- Local cluster using Minikube or Kind.
- Deployment, Service and ConfigMap configurations.
- Helm charts to organize deployments; ArgoCD for GitOps.

### Monitoring
- Prometheus for metrics collection.
- Grafana for dashboards and visualization.

## Installation and deployment

Prerequisites: Docker and Docker Compose, local Kubernetes, Jenkins, Prometheus and Grafana.

### Steps
1. **Clone the repository:**
   ```bash
   git clone https://github.com/oussamadhraief/tickets.git
   cd tickets
   ```

2. **Configure Docker Compose:**
   ```bash
   docker-compose up
   ```

3. **Configure the Kubernetes cluster:**
   - Create a local Minikube cluster:
     ```bash
     minikube start
     ```
   - Apply frontend Kubernetes manifests (verify their locations):
     ```bash
     kubectl apply -f frontend-deployment.yaml
     kubectl apply -f frontend-service.yaml
     ```
   - Apply backend Kubernetes manifests (verify their locations):
     ```bash
     kubectl apply -f backend-deployment.yaml
     kubectl apply -f backend-service.yaml
     ```

4. **Set up the Jenkins pipeline:**
   - Configure the **Jenkinsfile** for CI/CD.

5. **Configure Prometheus and Grafana:**
   - Apply the monitoring configuration to the cluster:
     ```bash
     kubectl apply -f monitoring/
     ```

6. **Startup and visualization**
   - Start Minikube and prepare the development environment:
     ```bash
     minikube start
     ```
   - Configure port forwarding for the relevant services. The following use example resource names from the original coursework:
     - **Prometheus (Monitoring)** :
       ```bash
       kubectl port-forward -n monitoring prometheus-server-dc8d896f6-j4j6w 9090:9090
       ```
     - **Node Exporter (Metrics)** :
       ```bash
       kubectl port-forward prometheus-prometheus-node-exporter-t9jj6 9100:9100 -n default
       ```
     - **Grafana (Visualisation)** :
       ```bash
       kubectl port-forward svc/grafana 3000:80 -n default
       ```
     - **Alertmanager** :
       ```bash
       kubectl port-forward -n monitoring prometheus-alertmanager-0 9093:9093
       ```
     - **Pushgateway** :
       ```bash
       kubectl port-forward -n monitoring prometheus-prometheus-pushgateway-67d658d945-rpcsz 9091:9091
       ```
     - **Prometheus (Service)** :
       ```bash
       kubectl port-forward svc/prometheus-service 9090:9090 -n monitoring &
       ```
     - **Grafana (Service)** :
       ```bash
       kubectl port-forward svc/grafana-service 3000:3000 -n monitoring &
       ```
     - **ArgoCD (GitOps Management)** :
       ```bash
       kubectl port-forward svc/argocd-server -n argocd 8081:443
       ```

---

### Operating system
- The original project was created and tested on **Ubuntu**.

---

## Author
- **Oussama Dhraief**
- Academic mini-project completed as part of the **DevOps 2024–25** course with Dr. Salah Gontara.

## Screenshots

Local frontend demo with synthetic support tickets and mocked API responses.

![Tickets dashboard](docs/screenshots/tickets-dashboard.png)

![Submitted ticket list](docs/screenshots/tickets-list.png)
