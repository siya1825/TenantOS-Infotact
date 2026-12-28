
const express = require("express");

const tenantMiddleware = require("../../middleware/tenantMiddleware");
const authMiddleware = require("../../middleware/authMiddleware");
const requirePermission = require("../../middleware/roleMiddleware");

const {
    permissions
} = require("../config/permissions");

const {
    connectTenantBySubdomain
} = require("../services/tenantConnectionService");

const getTenantProjectModel = require("../models/TenantProject");

const router = express.Router();

// Connect to the correct tenant database
async function tenantDatabaseMiddleware(req, res, next) {
    try {
        const { tenant, connection } =
            await connectTenantBySubdomain(req.tenantId);

        req.tenant = tenant;
        req.tenantConnection = connection;

        next();
    } catch (error) {
        console.error("Tenant database error:", error.message);

        if (error.message === "Tenant not found") {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        if (
            error.message === "Tenant is inactive" ||
            error.message === "Invalid or inactive tenant"
        ) {
            return res.status(403).json({
                success: false,
                message: "Tenant is inactive or unavailable"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to connect to tenant database"
        });
    }
}

// Validate project creation request
function validateProjectBody(req, res, next) {
    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
    ) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a valid JSON object"
        });
    }

    const { name, description } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Project name is required"
        });
    }

    if (
        description !== undefined &&
        typeof description !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Project description must be a string"
        });
    }

    next();
}

// Validate project update request
function validateProjectUpdate(req, res, next) {
    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
    ) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a valid JSON object"
        });
    }

    const allowedFields = ["name", "description", "status"];

    const fields = Object.keys(req.body);

    if (fields.length === 0) {
        return res.status(400).json({
            success: false,
            message: "At least one field is required for update"
        });
    }

    const invalidFields = fields.filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid project fields",
            invalidFields
        });
    }

    const { name, description, status } = req.body;

    if (
        name !== undefined &&
        (typeof name !== "string" || !name.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Project name must be a non-empty string"
        });
    }

    if (
        description !== undefined &&
        typeof description !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Project description must be a string"
        });
    }

    if (
        status !== undefined &&
        !["active", "completed"].includes(status)
    ) {
        return res.status(400).json({
            success: false,
            message: "Project status must be active or completed"
        });
    }

    next();
}

// Identify tenant for all project routes
router.use(tenantMiddleware);

// CREATE PROJECT
router.post(
    "/",
    validateProjectBody,
    tenantDatabaseMiddleware,
    authMiddleware,
    requirePermission(permissions.PROJECTS_CREATE),
    async (req, res) => {
        try {
            const { name, description } = req.body;

            const Project = getTenantProjectModel(
                req.tenantConnection
            );

            const project = await Project.create({
                name: name.trim(),
                description: description ? description.trim() : ""
            });

            return res.status(201).json({
                success: true,
                message: "Project created successfully",
                project
            });

        } catch (error) {
            console.error("Create project error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to create project"
            });
        }
    }
);

// GET ALL PROJECTS
router.get(
    "/",
    tenantDatabaseMiddleware,
    authMiddleware,
    requirePermission(permissions.PROJECTS_VIEW),
    async (req, res) => {
        try {
            const Project = getTenantProjectModel(
                req.tenantConnection
            );

            const projects = await Project.find().sort({
                createdAt: -1
            });

            return res.status(200).json({
                success: true,
                count: projects.length,
                projects
            });

        } catch (error) {
            console.error("Get projects error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to retrieve projects"
            });
        }
    }
);

// UPDATE PROJECT
router.put(
    "/:id",
    validateProjectUpdate,
    tenantDatabaseMiddleware,
    authMiddleware,
    requirePermission(permissions.PROJECTS_EDIT),
    async (req, res) => {
        try {
            const Project = getTenantProjectModel(
                req.tenantConnection
            );

            const updateData = { ...req.body };

            if (updateData.name !== undefined) {
                updateData.name = updateData.name.trim();
            }

            if (updateData.description !== undefined) {
                updateData.description = updateData.description.trim();
            }

            const project = await Project.findByIdAndUpdate(
                req.params.id,
                updateData,
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!project) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Project updated successfully",
                project
            });

        } catch (error) {
            if (error.name === "CastError") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid project ID"
                });
            }

            console.error("Update project error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to update project"
            });
        }
    }
);

// DELETE PROJECT
router.delete(
    "/:id",
    tenantDatabaseMiddleware,
    authMiddleware,
    requirePermission(permissions.PROJECTS_DELETE),
    async (req, res) => {
        try {
            const Project = getTenantProjectModel(
                req.tenantConnection
            );

            const project = await Project.findByIdAndDelete(
                req.params.id
            );

            if (!project) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Project deleted successfully"
            });

        } catch (error) {
            if (error.name === "CastError") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid project ID"
                });
            }

            console.error("Delete project error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to delete project"
            });
        }
    }
);

module.exports = router;
