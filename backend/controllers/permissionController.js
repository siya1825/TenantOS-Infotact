
const {
    createPermission,
    getAllPermissions,
    updatePermission,
    deletePermission
} = require("../services/permissionService");

async function create(req, res, next) {
    try {
        const permission = await createPermission(
            req.tenantConnection,
            req.body
        );

        res.status(201).json({
            success: true,
            message: "Permission created successfully",
            data: permission
        });
    } catch (error) {
        next(error);
    }
}

async function getAll(req, res, next) {
    try {
        const permissions = await getAllPermissions(
            req.tenantConnection
        );

        res.status(200).json({
            success: true,
            data: permissions
        });
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const permission = await updatePermission(
            req.tenantConnection,
            req.params.permissionId,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Permission updated successfully",
            data: permission
        });
    } catch (error) {
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        const result = await deletePermission(
            req.tenantConnection,
            req.params.permissionId
        );

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    create,
    getAll,
    update,
    remove
};
