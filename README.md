# TenantOS — Data Isolation Strategy (MongoDB)

## Architecture (Database-per-Tenant)
- **master_db (`tenants`):** Stores tenant registry, unique `subdomain`, and mapped `dbName` (`tenant_companyA`, `tenant_companyB`).
- **tenant_companyA (Apex Cloud):** Isolated collections — `users`, `tasks`, `audit_logs`.
- **tenant_companyB (Vertex FinTech):** Isolated collections — `users`, `tasks`, `audit_logs`.

## Security & Validation
- **Unique Indexes:** On `master_db.tenants.subdomain` and each tenant's `users.email`.
- **JSON Schema Validation:** Enforced on `users` (`name`, `email`, `role` required as strings).
