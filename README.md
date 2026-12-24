
# TenantOS - Multi-Tenant B2B SaaS Platform

## About the Project

TenantOS is a multi-tenant B2B SaaS platform developed as part of the Infotact Solutions internship project.

The main goal is to build a platform where multiple organizations (tenants) can use the same application while keeping their data, users, permissions, and branding separate.

## Project Objectives

- Implement tenant identification using subdomains.
- Maintain separate data access for different tenants.
- Develop Role-Based Access Control (RBAC).
- Support tenant-specific branding and customization.
- Integrate usage tracking and subscription-based billing.

## Technology Stack

- Frontend: React.js
- Backend: Node.js and Express.js
- Database: MongoDB
- ODM: Mongoose
- Authentication: JWT
- Billing: Stripe

## Key Features

- Multi-tenant architecture
- Tenant detection and isolation
- User authentication
- Role-Based Access Control
- Customizable tenant branding
- Usage tracking and billing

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

## Note

This project is developed for the Infotact Solutions internship program.
