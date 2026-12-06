
# Load Balancer Visualizer

An interactive, real-time distributed systems project demonstrating
load balancing, fault tolerance, observability and service recovery
using React, Node.js, NGINX, Docker and WebSockets.

![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933)
![NGINX](https://img.shields.io/badge/NGINX-Load_Balancer-009639)
![Docker](https://img.shields.io/badge/Docker-Containerization-2496ED)
![WebSocket](https://img.shields.io/badge/WebSocket-Real_Time-8B5CF6)

## Project Overview

What happens when a backend server suddenly becomes unavailable?

This project demonstrates how a load-balanced system can continue
processing requests when an individual backend server fails.

It combines three containerized backend instances, an NGINX load
balancer, a real-time monitoring service and an interactive React
dashboard to visualize actual system behaviour.

All displayed performance metrics are collected from real HTTP
requests generated within the local demonstration environment.

## Key Features

- NGINX round-robin load balancing
- Three containerized Node.js backend instances
- Real-time WebSocket communication
- Animated HTTP request routing visualization
- Live server health monitoring
- Response latency and throughput measurement
- Successful and failed request tracking
- Real-time traffic distribution charts
- Interactive fault injection controls
- Server failure and recovery detection
- System event timeline
- Live request activity logs
- Responsive, full-screen monitoring dashboard

## System Architecture

```mermaid
flowchart TD
    M[Node.js Monitoring Service]
    N[NGINX Load Balancer]
    S1[Server-01]
    S2[Server-02]
    S3[Server-03]
    R[React Dashboard]
    D[Docker Compose]

    M -->|HTTP Requests| N
    N --> S1
    N --> S2
    N --> S3

    M -.->|Health Checks| S1
    M -.->|Health Checks| S2
    M -.->|Health Checks| S3

    M -->|WebSocket Metrics| R
    R -->|Fault Control API| M
    M -->|Stop / Start| D
    D --> S2
```

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Interactive monitoring dashboard |
| Vite | Frontend development and build tooling |
| Node.js | Backend and monitoring services |
| Express.js | REST API development |
| NGINX | Reverse proxy and load balancing |
| Docker | Backend containerization |
| Docker Compose | Multi-container management |
| WebSockets | Real-time metrics communication |
| Recharts | Performance data visualization |
| SVG and CSS | Animated network architecture |
| Lucide React | Interface icons |

## Fault Injection Demonstration

The dashboard allows users to deliberately stop and restore Server-02.

### Normal Operation

- All three backend servers are available.
- NGINX distributes incoming HTTP requests.
- Performance metrics update continuously.

### Server Failure

- Server-02 is stopped through Docker Compose.
- The monitoring service detects its unavailability.
- The dashboard marks Server-02 as offline.
- NGINX redirects eligible requests to available backend instances.
- The system event timeline records the observed failure.

### Server Recovery

- Server-02 is restarted.
- Health monitoring detects its availability.
- Server-02 eventually resumes processing requests.
- Recovery events are displayed in real time.

## Observed Performance

One recorded local monitoring session produced the following results:

| Metric | Observed Result |
|---|---:|
| Total Requests | 4,642 |
| Successful Requests | 4,642 |
| Failed Requests | 0 |
| Success Rate | 100% |
| Average Response Time | 6.02 ms |
| Successful Throughput | 2 requests/sec |
| Backend Instances | 3 |

These results represent a specific local demonstration session,
not a production performance benchmark or a guarantee of
zero request failures.

Earlier experiments recorded temporary timeouts and latency spikes,
which informed subsequent NGINX configuration improvements.

## Getting Started

### Prerequisites

- Node.js and npm
- Docker Desktop with Docker Compose
- Git

### 1. Build the Backend Docker Image

From the project root:

```bash
docker build -t load-balancer-backend:1.0 ./backend
```

### 2. Start the Infrastructure

```bash
docker compose up -d
docker compose ps
```

### 3. Start the Monitoring Service

Open a separate terminal:

```bash
cd monitoring
npm ci
node monitoring.js
```

### 4. Start the React Dashboard

Open another terminal from the project root:

```bash
cd frontend
npm ci
npm run dev
```

### 5. Open the Dashboard

http://127.0.0.1:5173/

## Service Ports

| Service | Host Port |
|---|---:|
| Server-01 | 3000 |
| Server-02 | 3001 |
| Server-03 | 3002 |
| NGINX Load Balancer | 8080 |
| Monitoring Service | 4000 |
| React Dashboard | 5173 |

## Testing

The following manual functionality tests were completed:

- [x] Normal operation
- [x] Backend server failure
- [x] Backend server recovery
- [x] Repeated failure and recovery cycles
- [x] WebSocket disconnection and reconnection
- [x] Metrics and request-count consistency

## Engineering Concepts Demonstrated

- Distributed systems
- Horizontal scaling principles
- Reverse proxy architecture
- Round-robin load balancing
- Fault tolerance and resilience
- Passive upstream failure detection
- Health monitoring
- Observability
- Event-driven communication
- Containerization
- Fault injection testing

## Limitations and Security

This project is intended for local educational and portfolio use.

The fault injection API executes predefined Docker commands and
must not be exposed publicly.

The system uses a single NGINX instance and is not a fully
high-availability production architecture.

Metrics and browser event histories are stored in memory.
The request animations represent observed completed requests,
not actual network packet captures.

## Future Enhancements

- Automatic WebSocket reconnection
- Persistent metrics storage
- Additional load balancing algorithms
- Configurable traffic generation
- Automated integration testing
- Prometheus and Grafana integration
- Kubernetes-based deployment

## Author

**Gargee Kadam**

Software Engineer | Backend & Full-Stack Development |
Cloud & DevOps

[LinkedIn](https://www.linkedin.com/in/gargeekadam/)
