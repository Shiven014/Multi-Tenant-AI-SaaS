import User from "../models/User.js";
import Tenant from "../models/Tenant.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"


const generateToken = (user) => {
    return jwt.sign(
    {
        userId : user._id,
        tenantId : user.tenantId,
        role : user.role
    },
    process.env.JWT_SECRET_KEY,
    {
        expiresIn : "7d"
    }
);
};

export const register = async (req , res) => {
    try{
        const { companyName , name , email , password } = req.body;
        if( !companyName || !name || !email || !password ) return res.status(400).json({ message : "All fields are required."})
        
        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(409).json({ message : "Email already registered." })
        }   

        const tenant = await Tenant.create({ name : companyName })

        // First user will be craeted with admin role.
        const user = await User.create({
            name,
            email,
            password,
            role : "admin",
            tenantId : tenant._id
        });

        const token = generateToken(user)

        res.status(201).json({
            token,
            user : {
                id : user._id,
                name : user.name,
                email : user.email,
                role : user.role,
                tenantId : user.tenantId,
                companyName : tenant.name,
            },
        });
    } catch (error){
        return res.status(500).json({ message : "Registeration failed." , error : error.message });

    }
};

export const login = async(req , res) => {
    try {
        const {email , password} = req.body;

        if(!email || !password) return res.status(400).json({ message : "Email and password are required." })

        const user = await User.findOne({email})
        if(!user) return res.status(401).json({ message : "Invalid credentials." })
            
        const isMatch = await bcrypt.compare(password , user.password); 
        if(!isMatch) return res.status(401).json({ message : "Invalid password." })   

        const token = generateToken(user);

    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};    

