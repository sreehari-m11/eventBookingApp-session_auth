import mongoose from "mongoose";
import User from "../models/User.js";
import Booking from "../models/Booking.js";



const register = async (req, res) => {
    const { name, password, email } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(401).json({
                message: "Email already registered"
            })
        }
        const newUser = {
            name,
            password,
            email
        }
        const user = new User(newUser);
        await user.save();
        res.status(201).json({
            message: "Created new user",
            user
        })
    } catch (err) {
        res.status(500).json({
            message: "User creation failed",
            errorMessage: err.message
        })
    }
}


const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "There is no user registered with this email"
            })
        }

        if (password === user.password) {
            req.session.userId = user._id;
            res.json({
                message: "Login Successful",
            })
        } else {
            res.status(401).json({
                message: "Username or password is incorrect"
            })
        }
    } catch (err) {
        res.status(500).json({
            message: "Login failed due to an error",
            errorMessage: err.message
        })
    }
}


const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                message: "Logout failed"
            })
        }
        res.clearCookie('connect.sid');
        res.json({
            message: "Logged out!"
        })
    })
}

const getDashboard = async (req, res) => {
    const id = req.session.userId;

    if (!id) {
        return res.status(401).json({
            message: "You need to log in"
        })
    }

    try {
        let total = 0;
        let confirmed = 0;
        let cancelled = 0;
        let pending = 0;

        const user = await User.findById(id);
        const bookings = await Booking.find({ user: id });

        bookings.forEach((booking) => {
            if (booking.status === "confirmed") {
                confirmed++
            } else if (booking.status === "pending") {
                pending++
            } else {
                cancelled++;
            }
        })

        total = bookings.length;

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            })
        }
        res.status(200).json({
            name: user.name,
            email: user.email,
            bookings,
            confirmed,
            pending,
            cancelled,
            total
        })
    } catch (error) {
        res.status(500).json({
            message: "Failed fetching details"
        })
    }
}

const addBooking = async (req, res) => {
    const id = req.session.userId;

    if (!id) {
        return res.status(401).json({
            message: "You need to log in"
        })
    }

    const { eventName, eventDate, location, ticketCount, status } = req.body;

    if (!eventName || !eventDate || !location || !ticketCount || !status) {
        return res.status(400).json({
            message: "All fields are required"
        })
    }

    const user = req.session.userId;

    const newBooking = {
        eventName,
        eventDate,
        location,
        ticketCount,
        status,
        user
    }

    try {
        const booking = new Booking(newBooking);
        await booking.save()

        res.status(201).json({
            message: "Booking created successfuly"
        })
    } catch (err) {
        res.status(500).json({
            message: err.message
        })
    }
}


const editBooking = async (req, res) => {

    const uid = req.session.userId;

    if (!uid) {
        return res.status(401).json({
            message: "You need to log in"
        })
    }

    const { id } = req.params;
    const { eventName, eventDate, location, ticketCount, status } = req.body;

    if (!eventName || !eventDate || !location || !ticketCount || !status) {
        return res.status(400).json({
            message: "All fields are required"
        })
    }

    const updatedData = {
        eventName,
        eventDate,
        location,
        ticketCount,
        status,
    }

    try {
        await Booking.findByIdAndUpdate(id, updatedData)
        res.status(200).json({
            message: "Booking details updated successfuly"
        })
    } catch (err) {
        res.status(500).json({
            message: "Booking updation failed"
        })
    }
}

const viewBooking = async (req, res) => {

    const uid = req.session.userId;

    if (!uid) {
        return res.status(401).json({
            message: "You need to log in"
        })
    }

    const { id } = req.params;

    try {
        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(400).json({
                message: "Booking not found"
            })
        }

        res.status(200).json({
            message: "Fetched booking details",
            booking
        })
    } catch (err) {
        res.status(500).json({
            message: "Error occured"
        })
    }
}


const deleteBooking = async (req, res) => {
    const uid = req.session.userId;

    if (!uid) {
        return res.status(401).json({
            message: "You need to log in"
        })
    }

    const { id } = req.params;
    try {
        await Booking.findByIdAndDelete(id);
        res.status(200).json({
            message: "Booking deleted successfuly"
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        })
    }
}

export { login, register, logout, getDashboard, addBooking, editBooking, viewBooking, deleteBooking }