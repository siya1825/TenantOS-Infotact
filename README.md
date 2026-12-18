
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

## Week 2 – Tenant Database Isolation and Project APIs

### Backend Implementation

The following features have been implemented:

- Configured Mongoose tenant database connections.
- Added connection pooling with a maximum pool size of 10.
- Implemented tenant database connection caching and reuse.
- Added handling for concurrent database connection requests.
- Added connection validation and retry handling after failed connections.
- Created a tenant-specific Project model.
- Implemented APIs to create and retrieve projects from individual tenant databases.

### Project APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tenant` | Identifies the tenant and connects its database. |
| POST | `/api/projects` | Creates a project in the current tenant database. |
| GET | `/api/projects` | Retrieves projects from the current tenant database. |

### Testing

- Verified successful tenant identification for Company A.
- Successfully connected to Company A's tenant database.
- Tested project creation and retrieval.
- Verified that inactive tenant access is rejected.
- Existing automated backend tests: 22 passed.

### Pending Work

- Complete Company A and Company B data isolation testing.
- Verify that one tenant cannot retrieve another tenant's projects.
- Complete integration and security testing.
