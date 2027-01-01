
const getPermissionModel = require("../models/Permission");
const getRoleModel = require("../models/Role");

const allowedActions = ["create", "read", "update", "delete"];

function validateConnection(connection) {
    if (!connection || connection.readyState !== 1) {
        throw new Error("Active tenant database connection is required");
    }
}

async function createPermission(connection, data) {
    validateConnection(connection);

    const { permissionName, resource, action, description = "" } = data || {};

    if (
        typeof permissionName !== "string" ||
        !permissionName.trim()
    ) {
        throw new Error("Permission name is required");
    }

    if (typeof resource !== "string" || !resource.trim()) {
        throw new Error("Permission resource is required");
    }

    if (
        typeof action !== "string" ||
        !allowedActions.includes(action.toLowerCase())
    ) {
        throw new Error("Invalid permission action");
    }

    const Permission = getPermissionModel(connection);

    const normalizedName = permissionName.trim();
    const normalizedResource = resource.trim().toLowerCase();
    const normalizedAction = action.toLowerCase();

    const existing = await Permission.findOne({
        permissionName: normalizedName
    });

    if (existing) {
        throw new Error("Permission already exists");
    }

    return Permission.create({
        permissionName: normalizedName,
        resource: normalizedResource,
        action: normalizedAction,
        description
    });
}

async function getAllPermissions(connection) {
    validateConnection(connection);

    const Permission = getPermissionModel(connection);

    return Permission.find().sort({ resource: 1, action: 1 });
}

async function updatePermission(connection, permissionId, updates) {
    validateConnection(connection);

    const Permission = getPermissionModel(connection);

    const permission = await Permission.findById(permissionId);

    if (!permission) {
        throw new Error("Permission not found");
    }

    if (updates.permissionName !== undefined) {
        if (
            typeof updates.permissionName !== "string" ||
            !updates.permissionName.trim()
        ) {
            throw new Error("Permission name is required");
        }

        const name = updates.permissionName.trim();

        const duplicate = await Permission.findOne({
            permissionName: name,
            _id: { $ne: permissionId }
        });

        if (duplicate) {
            throw new Error("Permission already exists");
        }

        permission.permissionName = name;
    }

    if (updates.resource !== undefined) {
        if (
            typeof updates.resource !== "string" ||
            !updates.resource.trim()
        ) {
            throw new Error("Permission resource is required");
        }

        permission.resource = updates.resource.trim().toLowerCase();
    }

    if (updates.action !== undefined) {
        if (
            typeof updates.action !== "string" ||
            !allowedActions.includes(updates.action.toLowerCase())
        ) {
            throw new Error("Invalid permission action");
        }

        permission.action = updates.action.toLowerCase();
    }

    if (updates.description !== undefined) {
        permission.description = updates.description;
    }

    await permission.save();

    return permission;
}

async function deletePermission(connection, permissionId) {
    validateConnection(connection);

    const Permission = getPermissionModel(connection);
    const Role = getRoleModel(connection);

    const permission = await Permission.findById(permissionId);

    if (!permission) {
        throw new Error("Permission not found");
    }

    const assignedRole = await Role.findOne({
        permissions: permissionId
    });

    if (assignedRole) {
        throw new Error(
            "Cannot delete a permission assigned to a role"
        );
    }

    await permission.deleteOne();

    return {
        message: "Permission deleted successfully"
    };
}

module.exports = {
    createPermission,
    getAllPermissions,
    updatePermission,
    deletePermission
};
