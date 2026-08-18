import { Prisma } from "../config/db.js";
import bcrypt from "bcrypt";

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

    const exist_user = await prismaConfig.user.findUnique({where:{email}})

    if (exist_user) return res.status(400).json({msg:"user already exist"})

        const hashedPassword = await bcrypt.hash(password, 5);

    const user = await Prisma.user.create({ data: { name, email, password: hashedPassword } });

    // send otp

    return res.sendStatus(201);
  } catch (error) {
    console.log("[/register] error: ", error.message);
    return res.status(500).json({ msg: error.message });
  }
};
