
# Tenant Master Database - Test Cases

## 1. Purpose

To verify that the TenantOS backend correctly identifies tenants using their subdomains, retrieves tenant information from the Master Database, establishes tenant-specific database connections and maintains data isolation between tenants.

## 2. Master Database and Tenant Lookup Test Cases

| Test Case | Input | Expected Result |
|---|---|---|
| Existing active tenant | companyA | Return tenant details and databaseName |
| Non-existing tenant | unknownCompany | Return Tenant not found error |
| Inactive tenant | companyB | Return Tenant is inactive error |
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
| Concurrent connection requests | Share one connection creation |
| Different tenants | Create separate database connections |
| Invalid database name | Reject the database connection |
| Failed connection | Remove the failed connection from the cache and allow retry |
| Stale disconnected connection | Close the old connection and create a new connection |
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

## 5. Middleware Test Cases

Tenant middleware tests are maintained separately in:

`tests/tenantMiddleware.test.js`

These tests verify:

- Valid Company A and Company B subdomains.
- Rejection of reserved subdomains.
- Rejection of invalid domains.
- Rejection of special characters.
- Rejection of short and excessively long tenant IDs.
- Rejection of nested subdomains.
- Rejection of tenant IDs starting or ending with a hyphen.
- Correct handling of uppercase hostnames.

## 6. API Validation and Error Handling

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

## 7. Expected Outcome

The backend should:

- Identify tenants using their subdomains.
- Retrieve tenant information from the Master Database.
- Return only active tenant details.
- Map each tenant to its correct databaseName.
- Reuse healthy database connections.
- Replace stale or disconnected connections.
- Handle concurrent connection requests safely.
- Keep each tenant's project data isolated.
- Reject inactive tenants and invalid requests with appropriate error responses.

## 8. Testing Status

The following areas have been covered by the existing test cases and manual verification:

- Tenant lookup and subdomain validation.
- Master Database Atlas connectivity.
- Active and inactive tenant handling.
- Tenant database connection and connection reuse.
- Concurrent connection requests.
- Failed connection retry handling.
- Stale connection replacement.
- Tenant-specific project APIs.
- Company A and Company B project data isolation.
- API validation and error handling.
- Middleware validation.

**Final test count:** To be confirmed after running the complete test suite following the merge.

## 9. Final Verification

Run the following command from the backend project root:

`npm test`

Confirm that Master Database connectivity, tenant lookup, tenant connection management, middleware, project isolation and API validation tests pass in the configured environment.
