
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

// Validate project request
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

// Identify tenant for all project routes
router.use(tenantMiddleware);

// Create project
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

// Get projects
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

module.exports = router;
