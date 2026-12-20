
# TenantOS - Master Database Design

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
- Storing tenant branding information.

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
| branding | Tenant logo and theme colors |
| createdAt | Automatically generated creation date |
| updatedAt | Automatically generated update date |

The `createdAt` and `updatedAt` fields are managed through Mongoose timestamps.

## 6. Tenant Lookup Workflow

1. A user accesses TenantOS using an organization subdomain.
2. The Express backend identifies the subdomain.
3. The backend passes the subdomain to the Master Database Mapping service.
4. The service searches the Master Database's `tenants` collection.
5. It validates the subdomain and checks whether the tenant exists and is active.
6. The service returns the tenant details, including `databaseName` and branding.
7. The backend uses the database name to connect to the corresponding tenant database.
8. The tenant connection is reused when an active connection is already available.

## 7. Tenant Database Mapping

Each tenant has a separate database.

| Subdomain | Database Name |
|---|---|
| companyA | tenant_companyA |
| companyB | tenant_companyB |

The database name retrieved from the Master Database determines which tenant database the backend should use.

## 8. Mongoose Connection Pooling Implementation

Status: Implemented

- Maintain a separate Mongoose connection for each tenant database.
- Use the database name retrieved from the Master Database.
- Reuse existing connections instead of creating a new connection for every request.
- Maintain a connection cache mapped by tenant database name.
- Validate database names before creating connections.
- Check connection readiness before reusing cached connections.
- Remove failed connections from the cache.
- Configure connection pooling using Mongoose connection options.
- Keep Master Database operations separate from tenant database operations.

## 9. Tenant Data Isolation

Status: Implemented

- Each organization has its own separate MongoDB database.
- Tenant database selection is based on the subdomain-to-database mapping.
- Tenant middleware identifies the requested tenant.
- Inactive tenants are prevented from accessing their tenant database.
- Tenant connections are maintained separately.
- One tenant's database connection must not be used to retrieve another tenant's data.

## 10. Basic Test Cases

The following scenarios are covered by the tenant lookup and related tests:

1. Existing active tenant: return tenant details and database name.
2. Non-existing tenant: return a tenant-not-found error.
3. Inactive tenant: reject access with an inactive-tenant error.
4. Reserved subdomain: reject reserved names.
5. Invalid subdomain: reject invalid formats.
6. Uppercase subdomain: normalize it to lowercase.
7. Tenant database connection: validate database name and connection readiness.

## 11. Technologies

- MongoDB Atlas
- Node.js
- Express.js
- Mongoose
- JavaScript
- Git and GitHub

## 12. Current Module Status

The Master Database Mapping module includes:

- Master Database setup.
- Tenant schema and model.
- Subdomain-based tenant lookup.
- Active and inactive tenant validation.
- Reserved and invalid subdomain validation.
- Tenant database connection management.
- Connection caching and readiness checks.
- Tenant branding support.
- Automated tests for tenant lookup and validation.

Connection pooling and tenant database isolation have been implemented as part of the backend integration work.
