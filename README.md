
# TenantOS – Multi-Tenant B2B SaaS Platform

## Project Overview

TenantOS is a Multi-Tenant B2B SaaS platform developed as part of the Infotact Solutions internship project.

The goal is to build a secure platform where multiple organizations (tenants) can use the same application while keeping their data, users, permissions, and branding separate.

## Project Objectives

- Implement tenant identification using subdomains.
- Maintain secure data isolation between tenants.
- Develop Role-Based Access Control (RBAC).
- Support tenant-specific branding and customization.
- Integrate usage tracking and subscription-based billing.

## Technology Stack

- **Frontend:** React.js
- **Backend:** Node.js and Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT
- **Billing:** Stripe

## Key Features

- Multi-tenant architecture
- Dynamic tenant routing
- Secure data isolation
- User authentication
- Role-Based Access Control
- Customizable tenant branding
- Usage tracking and billing

## Team Members

- Siya Dhamija – Team Leader
- Drishti Bauddh – Team Member
- Gayathri – Team Member
- Nisha Prasad – Team Member

## Project Duration

5 December 2026 – 5 January 2027

## Project Status

Currently in development.

## Repository Structure

The project is being developed collaboratively using individual Git branches for each team member.

## Note

This project is developed as part of the Infotact Solutions internship program.


## Backend Development – Tenant Identification & Connection Management

### Overview

The backend identifies tenants through their subdomains and connects each organization to its respective MongoDB database using the Master Database mapping.

### Completed Work

- Express server setup and health check API.
- Tenant identification middleware.
- Subdomain validation and reserved subdomain rejection.
- Master Database connection using MongoDB Atlas.
- Tenant model and tenant lookup service.
- Tenant database connection configuration.
- Tenant connection caching for connection reuse.
- Express API integration for tenant identification and database connection.
- Automated middleware and database connection tests.
- Active and inactive tenant lookup verification.

### Testing

- Verified MongoDB Atlas Master Database connection.
- Verified active tenant lookup.
- Verified inactive tenant rejection.
- Verified active tenant database connection.
- Tested tenant middleware with valid and invalid subdomains.

### Pending Work

- Complete active-tenant data isolation testing.
- Verify that one tenant cannot access another tenant's data.
- Further improve connection pooling and tenant-specific API handling.
- Implement tenant-specific branding and frontend integration.

### Current Status

Initial backend tenant identification, Master Database mapping and tenant database connection functionality have been implemented and tested. Active-tenant data isolation testing remains pending.
#### Week 2 – Backend Development

**Completed Work:**
- Implemented tenant database connection management.
- Configured MongoDB connection pooling using `maxPoolSize: 10`.
- Implemented connection caching to reuse existing tenant database connections.
- Added support for handling concurrent requests for the same tenant.
- Added connection validation and retry handling when a connection fails.
- Added automated tests for connection reuse, concurrent requests, tenant separation, inactive tenants, and failed connection retries.

**Testing Results:**
- All 22 automated tests passed.
- Master database connection verified.
- Active and inactive tenant lookup verified.
- Tenant database connection verified.
- Tenant middleware validation verified.
- Connection reuse and concurrent request handling verified.

**Pending Work:**
- Tenant-specific Mongoose models.
- Tenant-specific APIs and CRUD operations.
- Actual tenant data isolation.
- Cross-tenant access prevention and security testing.
- JWT-based tenant security audit after authentication integration.