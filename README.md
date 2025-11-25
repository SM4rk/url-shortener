# URL shortener

A simple URL shortener using Bun, Elysia framework, DynamoDB, OpenSearch, LocalStack, and Terraform.

## Architecture diagram

Simplified architecture diagram of the service:
```mermaid
graph TD;
Backend-->DynamoDB;
Backend-->OpenSearch;

DynamoDB-->DDB_Stream-->OpenSearch;

TTL_Trigger-->DynamoDB
```

## Local Development Setup

### Prerequisites

- Docker and Docker Compose
- (Optional) Bun for local development

### Running with Docker Compose

```bash
docker-compose up
```

This will:
1. Start LocalStack (AWS services emulator) on port 4566
2. Run Terraform to provision infrastructure
3. Start the application on port 3000
4. Start DynamoDB Admin UI on port 8001

### Services

- **Application**: http://localhost:3000
- **OpenAPI**: http://localhost:3000/openapi
- **DynamoDB Admin UI**: http://localhost:8001
- **OpenSearch**: http://localhost:4566/opensearch/us-east-1/url-opensearch/url-index/_search

Endpoints can be easily called with OpenAPI or with [client.http](client.http).
