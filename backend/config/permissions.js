
const permissions = {
    PROJECTS_VIEW: "projects.view",
    PROJECTS_CREATE: "projects.create",
    PROJECTS_EDIT: "projects.edit",
    PROJECTS_DELETE: "projects.delete",

    USERS_INVITE: "users.invite",
    ROLES_MANAGE: "roles.manage"
};

const rolePermissions = {
    admin: Object.values(permissions),

    manager: [
        permissions.PROJECTS_VIEW,
        permissions.PROJECTS_CREATE,
        permissions.PROJECTS_EDIT
    ],

    viewer: [
        permissions.PROJECTS_VIEW
    ]
};

module.exports = {
    permissions,
    rolePermissions
};
