
const test = require("node:test");
const assert = require("node:assert/strict");

const getTenantProjectModel = require("../models/TenantProject");

// Create a fake tenant database connection for testing
function createFakeConnection(databaseName) {
    return {
        name: databaseName,
        readyState: 1,
        models: {},

        model(modelName, schema) {
            const model = {
                modelName,
                schema,
                db: this
            };

            this.models[modelName] = model;
            return model;
        }
    };
}

test("Different tenants should have separate project models", () => {
    const companyAConnection =
        createFakeConnection("tenant_companyA");

    const companyBConnection =
        createFakeConnection("tenant_companyB");

    const companyAProject =
        getTenantProjectModel(companyAConnection);

    const companyBProject =
        getTenantProjectModel(companyBConnection);

    assert.notEqual(companyAProject, companyBProject);

    assert.equal(companyAProject.db, companyAConnection);
    assert.equal(companyBProject.db, companyBConnection);

    assert.equal(
        companyAConnection.models.TenantProject,
        companyAProject
    );

    assert.equal(
        companyBConnection.models.TenantProject,
        companyBProject
    );
});

test("Same tenant should reuse its project model", () => {
    const connection = createFakeConnection("tenant_companyA");

    const firstModel = getTenantProjectModel(connection);
    const secondModel = getTenantProjectModel(connection);

    assert.equal(firstModel, secondModel);
});

test("Project model should reject a missing connection", () => {
    assert.throws(
        () => getTenantProjectModel(null),
        { message: "Tenant database connection is required" }
    );
});

test("Project model should reject an inactive connection", () => {
    const connection = createFakeConnection("tenant_companyA");
    connection.readyState = 0;

    assert.throws(
        () => getTenantProjectModel(connection),
        { message: "Tenant database connection is not ready" }
    );
});
