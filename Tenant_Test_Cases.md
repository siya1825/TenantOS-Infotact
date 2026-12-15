# Tenant Master Database - Test Cases

## 1. Purpose
To verify that the tenant lookup service correctly identifies tenants using their subdomains.

## 2. Test Cases

| Test Case | Input | Expected Result |
|---|---|---|
| Existing active tenant | companyA | Return tenant details and databaseName |
| Non-existing tenant | unknownCompany | Tenant not found error |
| Inactive tenant | inactiveCompany | Tenant is inactive error |
| Empty subdomain | Empty value | Subdomain is required error |
| Uppercase subdomain | COMPANYA | Normalize to lowercase and find tenant |

## 3. Expected Outcome
The lookup service should return only active tenant details from the Master Database.

It should identify the correct databaseName for the tenant and prevent incorrect tenant mapping.

## 4. Testing Status
Test cases documented. Execution pending Master Database connection integration.