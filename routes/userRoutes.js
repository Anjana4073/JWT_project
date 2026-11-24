import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import user from '../models/user.js';
import User from '../models/user.js';

const router = express.Router();

//register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await user.find({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "user already exists"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const User = new User({
            name,
            email,
            password: hashedPassword
        });
        await User.save();
        res.status(201).json({
            message: "Registration successfully"
        })
    } catch (err) {
        res.status(500).json({
            message: err.message
        })
    }
})

//login
router.post('/login', async(req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }
        //for create a token we use jwt.sign() function...
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
        );
        res.json({
            message: "Login successful",
            token
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})
export default router;