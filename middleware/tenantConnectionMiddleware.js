const {
    connectTenantBySubdomain
} = require("../backend/services/tenantConnectionService");

async function tenantConnectionMiddleware(req, res, next) {
    try {
        const { tenant, connection } =
            await connectTenantBySubdomain(req.tenantId);

        req.tenant = tenant;
        req.tenantConnection = connection;

        next();
    } catch (error) {
        next(error);
    }
}

module.exports = tenantConnectionMiddleware;