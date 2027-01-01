
const getRoleModel = require("../models/Role");
const getPermissionModel = require("../models/Permission");

const defaultRoles = {
    Admin: [
        "users:create",
        "users:read",
        "users:update",
        "users:delete",
        "roles:create",
        "roles:read",
        "roles:update",
        "roles:delete",
        "reports:create",
        "reports:read",
        "reports:update",
        "reports:delete",
        "settings:create",
        "settings:read",
        "settings:update",
        "settings:delete"
    ],

    Manager: [
        "users:create",
        "users:read",
        "users:update",
        "reports:read",
        "settings:read"
    ],

    Viewer: [
        "users:read",
        "reports:read"
    ]
};

async function initializeDefaultRoles(connection) {
    if (!connection || connection.readyState !== 1) {
        throw new Error("Active tenant database connection is required");
    }

    const Role = getRoleModel(connection);
    const Permission = getPermissionModel(connection);

    const permissionMap = {};

    // Create or retrieve all required permissions
    for (const permissionList of Object.values(defaultRoles)) {
        for (const permissionKey of permissionList) {
            if (permissionMap[permissionKey]) {
                continue;
            }

            const [resource, action] = permissionKey.split(":");

            let permission = await Permission.findOne({
                permissionName: permissionKey
            });

            if (!permission) {
                permission = await Permission.create({
                    permissionName: permissionKey,
                    resource,
                    action,
                    description: `${action} ${resource}`
                });
            }

            permissionMap[permissionKey] = permission._id;
        }
    }

    const createdRoles = [];

    // Create default roles if they do not already exist
    for (const [roleName, permissionKeys] of Object.entries(defaultRoles)) {
        const permissions = permissionKeys.map(
            key => permissionMap[key]
        );

        let role = await Role.findOne({
            roleName,
            isDefault: true
        });

        if (!role) {
            role = await Role.create({
                roleName,
                description: `${roleName} default role`,
                permissions,
                isDefault: true
            });
        }

        createdRoles.push(role);
    }

    return createdRoles;
}

module.exports = {
    initializeDefaultRoles,
    defaultRoles
};
