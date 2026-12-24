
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
- **Authentication:** JWT and bcrypt
- **Billing:** Stripe

## Key Features

- Multi-tenant architecture
- Dynamic tenant routing
- Secure tenant database isolation
- JWT-based user authentication
- Tenant-specific authorization
- Customizable tenant branding
- Connection pooling and caching
- Usage tracking and subscription-based billing (planned)

## Master Database Mapping

The master database stores tenant information and maps each tenant's subdomain to its respective database.

Current implementation includes:

- Tenant Mongoose schema.
- Tenant identification using subdomains.
- Database name mapping for each tenant.
- Active and inactive tenant validation.
- Subdomain format validation.
- Automated unit tests for tenant lookup.

Master Database: `tenantOS_master`

Collection: `tenants`

## Team Members

- Siya Dhamija - Team Leader
- Drishti Bauddh - Team Member
- Gayathri - Team Member
- Nisha Prasad - Team Member

## Project Duration

5 December 2026 - 5 January 2027

## Project Status

Currently in development.

## Repository Structure

The project is being developed collaboratively using individual Git branches for each team member.

---

# Backend Development – Tenant Identification & Connection Management

## Overview

The backend identifies tenants through their subdomains and connects each organization to its respective MongoDB database using the Master Database mapping.

## Completed Work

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

## Testing

- Verified MongoDB Atlas Master Database connection.
- Verified active tenant lookup.
- Verified inactive tenant rejection.
- Verified active tenant database connection.
- Tested tenant middleware with valid and invalid subdomains.

## Current Status

Initial backend tenant identification, Master Database mapping and tenant database connection functionality have been implemented and tested.

---

# Week 2 – Backend Tenant Isolation and Project API

## 1. Tenant Database Connection Management

- Implemented a reusable tenant database connection manager.
- Configured MongoDB connection pooling using `maxPoolSize: 10`.
- Added connection caching to reuse existing tenant database connections.
- Implemented concurrent request handling to avoid creating duplicate connections.
- Added connection validation and retry handling for failed connections.
- Ensured different tenants use separate database connections.

## 2. Tenant-Specific Project APIs

- Created a tenant-specific `TenantProject` model.
- Configured project models to use their respective tenant database connections.
- Implemented API to create projects in the current tenant database.
- Implemented API to retrieve projects from the current tenant database.
- Added project name validation and error handling.

## 3. Tenant Data Isolation

- Verified that Company A and Company B use separate tenant databases.
- Created and retrieved projects independently for both tenants.
- Confirmed that Company A can only retrieve its own projects.
- Confirmed that Company B can only retrieve its own projects.
- Verified that creating a project for one tenant does not affect the other tenant's data.

## 4. Automated Testing

- Added `tenantProjectIsolation.test.js`.
- Tested separate project models for different tenants.
- Tested project model reuse for the same tenant.
- Tested missing tenant database connection handling.
- Tested inactive tenant database connection handling.
- Existing middleware, tenant lookup and database connection tests also passed.

### Backend Test Results

- **Total automated tests:** 35
- **Passed:** 35
- **Failed:** 0

---

# Week 2 – JWT Authentication and Frontend Integration

## 1. Backend Authentication

- Implemented tenant-specific user authentication.
- Created a User model using the tenant database connection.
- Implemented user registration and login APIs.
- Integrated bcrypt for password hashing and password verification.
- Implemented JWT token generation during successful login.
- Added authentication middleware to verify JWT tokens.
- Added tenant ID verification to prevent cross-tenant token access.

## 2. Authentication Security Testing

Verified the following scenarios:

- Successful user registration.
- Duplicate user registration rejection.
- Successful login with valid credentials.
- Invalid password rejection.
- Missing authentication token rejection.
- Invalid JWT token rejection.
- Unauthorized cross-tenant access rejection.
- Same email address can be registered independently in separate tenant databases.
- Tenant-specific user authentication.

## 3. Frontend Login Integration

- Integrated the existing React login interface into the Siya-Dhamija branch.
- Connected the login form to the backend `/api/auth/login` endpoint.
- Configured Vite development proxy for backend API requests.
- Implemented frontend login error handling and loading states.
- Added JWT token and user information storage.
- Integrated Remember Me functionality using Local Storage and Session Storage.
- Verified successful Company A login through the frontend.

## 4. Authentication Verification

- Verified tenant detection through the frontend subdomain.
- Verified successful communication between frontend and backend.
- Verified successful login using existing tenant credentials.
- Verified JWT token and user information storage in browser storage.
- Verified tenant-specific authentication behavior through backend testing.
