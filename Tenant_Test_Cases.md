
# Tenant Master Database - Test Cases

## 1. Purpose

To verify tenant lookup, tenant database connection management, and tenant isolation support in the TenantOS backend.

## 2. Master Database Test Cases

| Test Case | Input | Expected Result |
|---|---|---|
| Existing active tenant | companyA | Return tenant details and databaseName |
| Non-existing tenant | unknownCompany | Tenant not found error |
| Inactive tenant | companyB | Tenant is inactive error |
| Empty subdomain | Empty value | Subdomain is required error |
| Uppercase subdomain | COMPANYA | Normalize to lowercase and find tenant |
| Reserved subdomain | admin | Reject reserved subdomain |

## 3. Tenant Connection Manager Test Cases

| Test Case | Expected Result | Status |
|---|---|---|
| Reuse connected connection | Return cached connection | PASS |
| Stale disconnected connection | Close old connection and create new connection | PASS |
| Concurrent requests | Share one connection creation | PASS |
| Inactive tenant | Reject connection request | PASS |
| Failed connection attempt | Remove failed promise from cache and allow retry | PASS |

## 4. Middleware Test Cases

Tenant middleware tests are maintained separately in:

`tests/tenantMiddleware.test.js`

These tests should be executed as part of the complete backend test suite.

## 5. Testing Status

- Tenant connection manager tests: 5 passed.
- Tenant middleware tests: 14 passed.
- Master Database Atlas integration tests: Passed.
- Complete backend test suite: 31 passed, 0 failed.

All backend tests completed successfully using `npm test`.

## 6. Expected Outcome

The backend should:

- Identify tenants using their subdomains.
- Return only active tenant details.
- Map each tenant to its correct databaseName.
- Reuse healthy database connections.
- Replace stale or disconnected connections.
- Handle concurrent connection requests safely.
- Prevent inactive tenants from accessing their databases.

## 7. Final Verification

Run the following command from the backend project root:

`npm test`

Confirm that Master Database connectivity, tenant lookup, tenant connection management, and middleware tests pass in the configured environment.
