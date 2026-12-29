import express from "express"
import { register , login } from "../controllers/authController.js"
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

router.post('/register' , register)
router.post('/login' , login);
router.get("/me" , authenticate , (req , res) => {
    res.status(200).json({ user : req.user })
})

router.get("/admin-only" , authenticate , authorize("admin") , (req , res) => {
    res.status(200).json({ message : "Welcome admin!", user : req.user })
})


export default router;