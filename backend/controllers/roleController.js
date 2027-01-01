
const {
    createCustomRole,
    getAllRoles,
    updateCustomRole,
    deleteCustomRole
} = require("../services/roleService");

async function createRole(req, res, next) {
    try {
        const role = await createCustomRole(
            req.tenantConnection,
            req.body
        );

        res.status(201).json({
            success: true,
            message: "Role created successfully",
            data: role
        });
    } catch (error) {
        next(error);
    }
}

async function getRoles(req, res, next) {
    try {
        const roles = await getAllRoles(req.tenantConnection);

        res.status(200).json({
            success: true,
            data: roles
        });
    } catch (error) {
        next(error);
    }
}

async function updateRole(req, res, next) {
    try {
        const role = await updateCustomRole(
            req.tenantConnection,
            req.params.roleId,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Role updated successfully",
            data: role
        });
    } catch (error) {
        next(error);
    }
}

async function deleteRole(req, res, next) {
    try {
        await deleteCustomRole(
            req.tenantConnection,
            req.params.roleId
        );

        res.status(200).json({
            success: true,
            message: "Role deleted successfully"
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createRole,
    getRoles,
    updateRole,
    deleteRole
};
