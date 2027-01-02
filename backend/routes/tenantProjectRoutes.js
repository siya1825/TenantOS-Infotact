
const express = require("express");
const mongoose = require("mongoose");

const tenantMiddleware = require("../../middleware/tenantMiddleware");
const authMiddleware = require("../../middleware/authMiddleware");

const {
    connectTenantBySubdomain
} = require("../services/tenantConnectionService");

const getTenantProjectModel = require("../models/TenantProject");

const router = express.Router();

// Identify tenant and connect its database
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

// Validate project creation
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

// Validate project updates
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

    if (
        fields.length === 0 ||
        fields.some(field => !allowedFields.includes(field))
    ) {
        return res.status(400).json({
            success: false,
            message: "Provide valid project fields to update"
        });
    }

    const { name, description, status } = req.body;

    if (
        name !== undefined &&
        (typeof name !== "string" || !name.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Project name cannot be empty"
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
            message: "Status must be active or completed"
        });
    }

    next();
}

// Validate project ID
function validateProjectId(req, res, next) {
    if (!mongoose.Types.ObjectId.isValid(req.params.projectId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID"
        });
    }

    next();
}

// Identify the tenant for all project routes
router.use(tenantMiddleware);

// CREATE PROJECT
router.post(
    "/",
    validateProjectBody,
    tenantDatabaseMiddleware,
    authMiddleware,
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

// UPDATE PROJECT DETAILS OR STATUS
router.patch(
    "/:projectId",
    validateProjectId,
    validateProjectUpdate,
    tenantDatabaseMiddleware,
    authMiddleware,
    async (req, res) => {
        try {
            const Project = getTenantProjectModel(
                req.tenantConnection
            );

            const updates = { ...req.body };

            if (updates.name !== undefined) {
                updates.name = updates.name.trim();
            }

            if (updates.description !== undefined) {
                updates.description = updates.description.trim();
            }

            const project = await Project.findByIdAndUpdate(
                req.params.projectId,
                { $set: updates },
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
    "/:projectId",
    validateProjectId,
    tenantDatabaseMiddleware,
    authMiddleware,
    async (req, res) => {
        try {
            const Project = getTenantProjectModel(
                req.tenantConnection
            );

            const project = await Project.findByIdAndDelete(
                req.params.projectId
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
            console.error("Delete project error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to delete project"
            });
        }
    }
);

module.exports = router;
