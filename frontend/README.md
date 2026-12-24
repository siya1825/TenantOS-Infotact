# TenantOS – Multi-Tenant B2B SaaS Platform

## Project Overview

TenantOS is a Multi-Tenant B2B SaaS platform developed as part of the Infotact Solutions internship project.

The goal is to build a secure platform where multiple organizations (tenants) can use the same application while keeping their data, users, permissions, and branding separate.

## Project Objectives

- Build a scalable multi-tenant SaaS application.
- Provide secure tenant database isolation.
- Implement user authentication and authorization.
- Support tenant-specific branding.
- Manage subscriptions and billing.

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

- Siya Dhamija – Team Leader
- Drishti Bauddh – Team Member
- Gayathri – Team Member
- Nisha Prasad – Team Member

## Project Duration

Infotact Internship Project
