
const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema(
  {
    tenantId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    organizationName: {
      type: String,
      required: true,
      trim: true
    },

    subdomain: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    databaseName: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },

    plan: {
      type: String,
      required: true,
      trim: true
    }
  },
  {
    timestamps: true,
    collection: "tenants"
  }
);

module.exports =
  mongoose.models.Tenant ||
  mongoose.model("Tenant", tenantSchema);
