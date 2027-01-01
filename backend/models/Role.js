
const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
    {
        roleName: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        permissions: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Permission"
            }
        ],

        isDefault: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true,
        collection: "roles"
    }
);

function getRoleModel(connection) {
    if (!connection) {
        throw new Error("Tenant database connection is required");
    }

    return (
        connection.models.Role ||
        connection.model("Role", roleSchema)
    );
}

module.exports = getRoleModel;
