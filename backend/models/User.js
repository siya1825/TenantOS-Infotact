const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            unique: true
        },
        password: {
            type: String,
            required: true,
            minlength: 8
        },
        role: {
            type: String,
            enum: ["admin", "user"],
            default: "user"
        }
    },
    {
        timestamps: true,
        collection: "users"
    }
);

// Get or create User model on the tenant's database connection
function getUserModel(connection) {
    if (!connection) {
        throw new Error("Tenant database connection is required");
    }

    return connection.models.User ||
        connection.model("User", userSchema);
}

module.exports = getUserModel;