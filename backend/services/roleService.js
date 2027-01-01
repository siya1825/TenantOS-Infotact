
const getRoleModel = require("../models/Role");
const getPermissionModel = require("../models/Permission");

async function createCustomRole(connection, roleData) {
    if (!connection || connection.readyState !== 1) {
        throw new Error("Active tenant database connection is required");
    }

    const { roleName, description = "", permissions = [] } = roleData;

if (typeof roleName !== "string" || !roleName.trim()) {
    throw new Error("Role name is required");
}

    if (!Array.isArray(permissions)) {
        throw new Error("Permissions must be an array");
    }

    const Role = getRoleModel(connection);
    const Permission = getPermissionModel(connection);

    const existingRole = await Role.findOne({
        roleName: roleName.trim()
    });

    if (existingRole) {
        throw new Error("Role already exists");
    }

    const validPermissions = await Permission.find({
        _id: { $in: permissions }
    });

    if (validPermissions.length !== new Set(permissions.map(String)).size) {
        throw new Error("One or more permissions are invalid");
    }

    return await Role.create({
        roleName: roleName.trim(),
        description,
        permissions,
        isDefault: false
    });
}

async function getAllRoles(connection) {
    if (!connection || connection.readyState !== 1) {
        throw new Error("Active tenant database connection is required");
    }

    const Role = getRoleModel(connection);

    return await Role.find().populate("permissions");
}

async function updateCustomRole(connection, roleId, updates) {
    if (!connection || connection.readyState !== 1) {
        throw new Error("Active tenant database connection is required");
    }

    const Role = getRoleModel(connection);
    const Permission = getPermissionModel(connection);

    const role = await Role.findById(roleId);

    if (!role) {
        throw new Error("Role not found");
    }

    if (role.isDefault) {
        throw new Error("Default roles cannot be modified");
    }

   if (updates.roleName !== undefined) {
    if (
        typeof updates.roleName !== "string" ||
        !updates.roleName.trim()
    ) {
        throw new Error("Role name is required");
    }
        const duplicate = await Role.findOne({
            roleName: updates.roleName.trim(),
            _id: { $ne: roleId }
        });

        if (duplicate) {
            throw new Error("Role name already exists");
        }

        role.roleName = updates.roleName.trim();
    }

    if (updates.description !== undefined) {
        role.description = updates.description;
    }

    if (updates.permissions !== undefined) {
        if (!Array.isArray(updates.permissions)) {
            throw new Error("Permissions must be an array");
        }

        const validPermissions = await Permission.find({
            _id: { $in: updates.permissions }
        });

        if (validPermissions.length !== new Set(updates.permissions.map(String)).size) {
            throw new Error("One or more permissions are invalid");
        }

        role.permissions = updates.permissions;
    }

    await role.save();

    return role;
}

async function deleteCustomRole(connection, roleId) {
    if (!connection || connection.readyState !== 1) {
        throw new Error("Active tenant database connection is required");
    }

    const Role = getRoleModel(connection);

    const role = await Role.findById(roleId);

    if (!role) {
        throw new Error("Role not found");
    }

    if (role.isDefault) {
        throw new Error("Default roles cannot be deleted");
    }

    await role.deleteOne();

    return { message: "Custom role deleted successfully" };
}

module.exports = {
    createCustomRole,
    getAllRoles,
    updateCustomRole,
    deleteCustomRole
};
