import { Router } from "express";
import { Prisma } from "../config/db.js";
import bcrypt from "bcrypt";

const userRoute = Router();

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     description: Retrieves all registered users.
 *     tags:
 *       - Users
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       404:
 *         description: No users found
 *       500:
 *         description: Server error
 */

userRoute.get("/", async (req, res) => {
  try {
    const users = await Prisma.user.findMany();
    if (!users.length) return res.status(404).json({ msg: "no users found" });

    return res
      .status(200)
      .json({ msg: "users retrieved succesfully", data: users });
  } catch (error) {
    return res.status(404).json({ msg: error.message });
  }
});

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Register a new user
 *     description: Creates a new user account.
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 example: "12345678"
 *     responses:
 *       201:
 *         description: User successfully created
 *       400:
 *         description: Email and password are required
 *       409:
 *         description: User already exists
 *       500:
 *         description: Server error
 */

// userRoute.post("/register", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password)
//       return res.status(400).json({ msg: "Email and password required" });

//     const existingUser = await Prisma.user.findUnique({
//       where: {
//         email,
//       },
//     });

//     if (existingUser)
//       return res.status(409).json({ msg: "user already exists" });

//     const hashedPassword = await bcrypt.hash(password, 10);

//     const user = await Prisma.user.create({
//       data: {
//         email,
//         password: hashedPassword,
//       },
//     });

//     return res.status(201).json({
//       msg: "user successfully created",
//       user: {
//         id: user.id,
//         email: user.email,
//         password: user.password,
//       },
//     });
//   } catch (error) {
//     return res.status(400).json({ msg: error.message });
//   }
// });

/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Login a user
 *     description: Authenticates a user using email and password.
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 example: "12345678"
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid credentials
 *       401:
 *         description: Invalid email or password
 *       500:
 *         description: Server error
 */

userRoute.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ msg: "Invalid credentials" });

    const user = await Prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) return res.status(401).json({ msg: "invalid email" });

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch)
      return res.status(401).json({ msg: "invalid email or password" });
    return res.status(200).json({
      msg: "Login successful",
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
});

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get a user
 *     description: Retrieves a user by their ID.
 *     tags:
 *       - Users
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The user's ID
 *         example: "8b7c1234-1234-1234-1234-123456789abc"
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *       400:
 *         description: User ID is required
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */

userRoute.get("/me", async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) {
      return res.status(400).json({ msg: "User ID is required" });
    }

    const user = await Prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
      },
    });
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    return res
      .status(200)
      .json({ msg: "User retrieved successfully", data: user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ msg: error.message });
  }
});

/**
 * @swagger
 * /users/change-password:
 *   post:
 *     summary: Change user password
 *     description: Changes a user's password after verifying the current password.
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               id:
 *                 type: string
 *                 example: "8b7c1234-1234-1234-1234-123456789abc"
 *               currentPassword:
 *                 type: string
 *                 example: "12345678"
 *               newPassword:
 *                 type: string
 *                 example: "newpassword123"
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Required fields are missing
 *       401:
 *         description: Current password is incorrect
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */

userRoute.post("/change-password", async (req, res) => {
  try {
    const { id, currentPassword, newPassword } = req.body;

    if (!id || !currentPassword || !newPassword) {
      return res.status(400).json({
        msg: "ID, current password and new password are required",
      });
    }

    const user = await Prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!user) {
      return res.status(404).json({
        msg: "User not found",
      });
    }

    const passwordMatch = await bcrypt.compare(currentPassword, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        msg: "Current password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await Prisma.user.update({
      where: {
        id,
      },
      data: {
        password: hashedPassword,
      },
    });

    return res.status(200).json({
      msg: "Password changed successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      msg: error.message,
    });
  }
});

export default userRoute;
