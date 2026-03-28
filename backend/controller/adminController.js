import Admin from "../modal/admin.js";
import bcrypt from "bcryptjs";
import { createAdminToken } from "../middleware/adminAuth.js";
// admin login controller
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(400).json({ msg: "Invalid email" });
    }

    const isHashedPassword = admin.password.startsWith("$2");
    const isValidPassword = isHashedPassword
      ? await bcrypt.compare(password, admin.password)
      : admin.password === password;

    if (!isValidPassword) {
      return res.status(400).json({ msg: "Invalid password" });
    }

    return res.json({
      msg: "Login success",
      admin: admin.email,
      token: createAdminToken(admin.email),
    });

  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};
