
# TenantOS – Master Database Design

## 1. Module Name
Master Database Mapping

## 2. Project Overview
TenantOS is a multi-tenant B2B SaaS application. Multiple organizations use one application, while each organization stores its data in a separate MongoDB database.

## 3. Architecture
TenantOS follows the Database-per-Tenant architecture.

- One common MongoDB Atlas cluster is used.
- A Master Database stores tenant information and database mappings.
- Each organization has its own separate tenant database.
- The Master Database maps each subdomain to its corresponding database name.
- Tenant data must remain isolated from other tenants.

Example:

- Master Database: `tenantOS_master`
- Organization A database: `tenant_companyA`
- Organization B database: `tenant_companyB`

## 4. Master Database Responsibilities
The Master Database is responsible for:

- Storing tenant information.
- Mapping subdomains to database names.
- Checking tenant status.
- Providing tenant details to the backend.
- Helping the backend identify the correct tenant database.

## 5. Tenant Collection Schema

Collection name: `tenants`

| Field | Description |
|---|---|
| tenantId | Unique tenant identifier |
| organizationName | Organization name |
| subdomain | Unique organization subdomain |
| databaseName | Name of the tenant's separate database |
| status | Active or inactive |
| plan | Subscription plan |
| createdAt | Automatically generated creation date |
| updatedAt | Automatically generated update date |

The `createdAt` and `updatedAt` fields are managed through Mongoose timestamps.

## 6. Tenant Lookup Workflow

1. A user accesses TenantOS using an organization subdomain.
2. The Express backend identifies the subdomain.
3. The backend passes the subdomain to the Master Database Mapping service.
4. The service searches the Master Database's `tenants` collection.
5. It checks whether the tenant exists and is active.
6. The service returns the tenant details, including `databaseName`.
7. The backend uses the database name to connect to the corresponding tenant database.

## 7. Tenant Database Mapping

Each tenant has a separate database.

Example:

| Subdomain | Database Name |
|---|---|
| companyA | tenant_companyA |
| companyB | tenant_companyB |

The database name retrieved from the Master Database determines which tenant database the backend should use.

## 8. Mongoose Connection Pooling Plan

Target: 23 December

- Maintain a separate Mongoose connection for each tenant database.
- Use the database name retrieved from the Master Database.
- Reuse an existing connection for the same tenant instead of creating a new connection for every request.
- Maintain a connection cache mapped by tenant database name.
- Keep Master Database operations separate from tenant database operations.
- Use tenant-specific models and connections for tenant data.
- Never use one tenant's connection to query another tenant's data.
- Handle connection errors and inactive tenant requests safely.

## 9. Basic Test Cases

1. Existing active tenant: return tenant details and database name.
2. Non-existing tenant: return a tenant-not-found error.
3. Inactive tenant: reject access with an inactive-tenant error.

## 10. Technologies

- MongoDB Atlas
- Node.js
- Express.js
- Mongoose
- JavaScript
- Git and GitHub

## 11. Current Module Scope

The Master Database Mapping module includes tenant schema design, subdomain-based tenant lookup, and basic test cases.

Connection pooling and tenant isolation implementation are planned for the next development phase, targeted for 23 December.
