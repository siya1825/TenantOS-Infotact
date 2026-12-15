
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
This module handles tenant identification and prepares the backend to connect each organization to its own separate database.

### Responsibilities
- Identify tenant subdomains using Express middleware.
- Validate tenant IDs and reject invalid or reserved subdomains.
- Prepare tenant-specific MongoDB database connections.
- Reuse existing database connections through connection caching.
- Support database-per-tenant architecture.

### Current Implementation
- Tenant identification middleware.
- Subdomain validation.
- Automated middleware tests (14 test cases passed).
- Initial tenant database connection configuration.
- Initial tenant connection service with connection caching.

### Pending Work
- Configure MongoDB Atlas connection credentials.
- Integrate the Master Database mapping module.
- Verify actual tenant database connections.
- Test connection reuse and tenant isolation.

**Note:** Tenant database connection and pooling functionality is currently under development and has not yet been verified against MongoDB Atlas.

