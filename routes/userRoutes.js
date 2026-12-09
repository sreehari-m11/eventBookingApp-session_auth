import express from 'express';
import { register, login, logout, getDashboard, addBooking, editBooking, viewBooking, deleteBooking } from '../controllers/userController.js'

const router = express.Router();

router.post('/register', register)
router.post('/login', login);
router.get('/dashboard', getDashboard)
router.post('/booking', addBooking);
router.put('/booking/:id', editBooking);
router.get('/booking/:id', viewBooking);
router.delete('/booking/:id', deleteBooking);
router.post('/logout', logout);

export default router;