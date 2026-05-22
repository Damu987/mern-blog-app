const User = require("../models/User");
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");


//@desc Get all users
//@route GET /users
//@access Private

const getAllUsers = asyncHandler(async (req, res) => {

    // Get all users from MongoDB
    const users = await User.find().select("-password").lean();

    // If no users
    if (!users?.length) {
        return res.status(400).json({ message: "No users found" });
    }

    res.json(users);
});


//@desc Create new user
//@route POST /users
//@access Private

const createNewUser = asyncHandler(async (req, res) => {

    const { username, email, password } = req.body;

    // Confirm data
    if (!username ||!email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // Check for duplicate username
    const duplicate = await User.findOne({ username }).lean().exec();

    if (duplicate) {
        return res.status(409).json({
            message: "Duplicate username"
        });
    }

      // Check duplicate email
    const duplicateEmail = await User.findOne({ email }).lean().exec();

    if (duplicateEmail) {
        return res.status(409).json({
            message: "Duplicate email"
        });
    }

    // Hash password
    const hashedPwd = await bcrypt.hash(password, 10);

    const userObject = {
        username,
        email,
        password: hashedPwd
    };

    // Create and store new user
    const user = await User.create(userObject);

    if (user) {
        res.status(201).json({
            message: `New user ${username} created`
        });
    } else {
        res.status(400).json({
            message: "Invalid user data received"
        });
    }
});


//@desc Update a user
//@route PATCH /users
//@access Private

const updateUser = asyncHandler(async (req, res) => {

    const { id, username, roles, active, password } = req.body;

    // Confirm data
    if (
        !id ||
        !username ||
        !Array.isArray(roles) ||
        !roles.length ||
        typeof active !== "boolean"
    ) {
        return res.status(400).json({
            message: "All fields except password are required"
        });
    }

    // Does the user exist?
    const user = await User.findById(id).exec();

    if (!user) {
        return res.status(400).json({
            message: "User not found"
        });
    }

    // Check for duplicate username
    const duplicate = await User.findOne({ username }).lean().exec();

    // Allow updates to original user
    if (duplicate && duplicate?._id.toString() !== id) {
        return res.status(409).json({
            message: "Duplicate username"
        });
    }

    user.username = username;
    user.roles = roles;
    user.active = active;

    // Hash password if updated
    if (password) {
        user.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await user.save();

    res.json({
        message: `${updatedUser.username} updated`
    });
});

 //@desc Delete a user
 //@route DELETE /users
 //@access Private

const deleteUser = asyncHandler(async (req, res) => {

    const { id } = req.body;

    // Confirm data
    if (!id) {
        return res.status(400).json({
            message: "User ID required"
        });
    }

    // Confirm user exists
    const user = await User.findById(id).exec();

    if (!user) {
        return res.status(400).json({
            message: "User not found"
        });
    }

    // Delete user
    const result = await user.deleteOne();

    const reply = `Username ${result.username} with ID ${result._id} deleted`;

    res.json(reply);
});

// Export controllers

module.exports = {
    getAllUsers,
    createNewUser,
    updateUser,
    deleteUser
};