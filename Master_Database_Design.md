# TenantOS – Master Database Design

## 1. Module Name
Master Database Mapping

## 2. Project Overview
TenantOS is a multi-tenant B2B SaaS application that allows multiple businesses to use one application while keeping their data separate.

## 3. Objective
The Master Database Mapping module maintains tenant information and helps the backend identify the correct tenant.

## 4. Proposed Tenant Fields

| Field | Description |
|---|---|
| tenantId | Unique tenant identifier |
| tenantName | Company name |
| subdomain | Unique company subdomain |
| status | Active or inactive |
| createdAt | Tenant creation date |
| updatedAt | Last update date |

## 5. Main Responsibilities
- Maintain tenant information.
- Identify tenants using subdomains.
- Retrieve tenant details.
- Validate tenant status.
- Support backend integration.
- Help maintain tenant data isolation.

## 6. Proposed Workflow
1. A user accesses the application using a company subdomain.
2. The Express backend receives the tenant identifier.
3. The backend looks up the tenant in the Master Database.
4. The tenant information and status are validated.
5. The backend accesses the correct tenant data according to the agreed architecture.

## 7. Pending Team Decisions
- Database-per-tenant or shared database.
- MongoDB Atlas configuration.
- Final tenant schema.
- Backend connection structure.
- Tenant identification and API contract.

## 8. Technologies
- MongoDB
- Node.js
- Express.js
- Mongoose
- Git and GitHub