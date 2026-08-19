import { Prisma } from "../config/db.js";
import bcrypt from "bcrypt";
import { generate_jwt } from "../middlewares/authMiddleware.js";

export const register = async (req, res) => {
  try {
    // get values from form
    const { name, email, password } = req.body;

    // validate for null values

    if (!name || !email || !password)
      return res
        .status(401)
        .json({ message: "name, email and password are required" });

    // save to db

    const exist_user = await prismaConfig.user.findUnique({ where: { email } });

    if (exist_user) return res.status(400).json({ msg: "user already exist" });

    const hashedPassword = await bcrypt.hash(password, 5);

    const user = await Prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    // send otp

    return res.sendStatus(201);
  } catch (error) {
    console.log("[/register] error: ", error.message);
    return res.status(500).json({ msg: error.message });
  }
};

//login endpoint
export const login = async (req, res) => {
  try {
    //get email and password
    const { email, password } = req.body;
    if (!email || !pasword) {
      return res
        .status(400)
        .json({ msg: "please provide, email and password" });
    }

    //check if user exists
    const exist_user = await prisma.user.findUnique({ where: { email } });
    if (!exist_user)
      return res.status(400).json({ message: "invalid credentials 1" });

    //compare password
    const is_password_match = await bcrypt.compare(
      password,
      exist_user.password,
    );
    if (!is_password_match)
      return res.status(400).json({ message: "invalid credentials 2" });

    //return mat. no (jwt token)
    const token = await generate_jwt({ user_id: exist_user.id });
    return res.status(200).json({ token });
  } catch (error) {
    console.log("[/login] error:", error.message);
    return res.sendStatus(500);
  }
};
