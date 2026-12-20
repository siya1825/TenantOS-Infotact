# Tenant Master Database - Test Cases

## 1. Purpose

To verify that the TenantOS backend correctly identifies tenants using their subdomains, retrieves tenant information from the Master Database, establishes tenant-specific database connections and maintains data isolation between tenants.

## 2. Tenant Lookup Test Cases

| Test Case | Input | Expected Result |
|---|---|---|
| Existing active tenant | companyA | Return tenant details and databaseName |
| Non-existing tenant | unknownCompany | Return Tenant not found error |
| Inactive tenant | companyB | Reject the tenant connection |
| Empty subdomain | Empty value | Return Subdomain is required error |
| Uppercase subdomain | COMPANYA | Normalize to lowercase and find the tenant |
| Invalid subdomain | Invalid characters | Reject the subdomain |
| Reserved subdomain | admin, api, www | Reject the reserved subdomain |
| Invalid domain | google.com | Return Invalid tenant domain error |

## 3. Tenant Database Connection Test Cases

| Test Case | Expected Result |
|---|---|
| Connect to an active tenant database | Successfully establish a database connection |
| Repeated connection request | Reuse the existing tenant connection |
| Concurrent connection requests | Avoid creating duplicate connections |
| Invalid database name | Reject the database connection |
| Failed connection | Handle the error and remove the failed connection from the cache |
| Inactive tenant | Prevent database connection |

## 4. Tenant Data Isolation Test Cases

| Test Case | Expected Result |
|---|---|
| Retrieve Company A projects | Return only Company A projects |
| Retrieve Company B projects | Return only Company B projects |
| Create a project for Company A | Store the project in Company A's database |
| Create a project for Company B | Store the project in Company B's database |
| Access a missing tenant connection | Reject the operation |
| Use an inactive tenant connection | Reject the operation |

## 5. API Validation and Error Handling

| Test Case | Expected Result |
|---|---|
| Create project with an empty name | Return HTTP 400 |
| Create project with spaces-only name | Return HTTP 400 |
| Create project without a name | Return HTTP 400 |
| Send a non-string description | Return HTTP 400 |
| Send an array as request body | Return HTTP 400 |
| Send a null request body | Return HTTP 400 |
| Send malformed JSON | Return HTTP 400 with an error message |
| Access an unknown route | Return HTTP 404 |

## 6. Expected Outcome

The backend should correctly identify active tenants through their subdomains and retrieve their database mapping from the Master Database.

Each tenant should use its own database connection, and project data should remain isolated between different tenants.

Invalid requests, inactive tenants and incorrect subdomains should be rejected with appropriate error responses.

## 7. Testing Status

- Tenant lookup and subdomain validation tested.
- Master Database connection verified.
- Active and inactive tenant handling verified.
- Tenant database connection and connection reuse tested.
- Tenant-specific project APIs tested.
- Company A and Company B project data isolation manually verified.
- API validation and error handling tested.
- Automated test suite: 35