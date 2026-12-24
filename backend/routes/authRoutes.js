const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const tenantMiddleware = require("../../middleware/tenantMiddleware");

const {
    connectTenantBySubdomain
} = require("../services/tenantConnectionService");

const getTenantUserModel = require("../models/User");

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

// Validate login details
function validateLoginBody(req, res, next) {
    const { email, password } = req.body || {};

    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address"
        });
    }

    if (
        typeof password !== "string" ||
        password.length < 1 ||
        password.length > 128
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid password"
        });
    }

    next();
}

// Apply tenant identification
router.use(tenantMiddleware);

// Login API
router.post(
    "/login",
    validateLoginBody,
    tenantDatabaseMiddleware,
    async (req, res) => {
        try {
            const { email, password } = req.body;

            const User = getTenantUserModel(
                req.tenantConnection
            );

            const user = await User.findOne({
                email: email.trim().toLowerCase(),
                status: "active"
            }).select("+passwordHash");

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            const passwordMatches = await bcrypt.compare(
                password,
                user.passwordHash
            );

            if (!passwordMatches) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            if (!process.env.JWT_SECRET) {
                console.error("JWT_SECRET is not configured");

                return res.status(500).json({
                    success: false,
                    message: "Authentication service is not configured"
                });
            }

            const token = jwt.sign(
                {
                    userId: user._id.toString(),
                    tenantId: req.tenantId,
                    role: user.role
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1h"
                }
            );

            return res.status(200).json({
                success: true,
                message: "Login successful",
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                organization: {
                    name: req.tenant.organizationName,
                    tenantId: req.tenantId
                }
            });

        } catch (error) {
            console.error("Login error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to process login"
            });
        }
    }
);

module.exports = router;