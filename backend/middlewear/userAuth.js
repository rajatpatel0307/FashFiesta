import HandleError from "../utils/handleError.js";
import handleasyncError from "./handleasyncError.js";
import jwt from "jsonwebtoken";
import User from "../model/usermodel.js";


// ================= VERIFY USER =================
const verifyUserAuth = handleasyncError(async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return next(new HandleError('Authentication is missing! Please login to continue.', 401));
  }

  try {
    const decodedData = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = await User.findById(decodedData.id);
    next();
  } catch (error) {
    return next(new HandleError('Invalid or expired token. Please login again.', 401));
  }
});


// ================= ROLE BASED =================
const rolebasedAccess = (...roles) => {
  return (req, res, next) => {

    if (!roles.includes(req.user.role)) {
      return next(new HandleError(`Role '${req.user.role}' not allowed`, 403));
    }

    // 🔥 supplier approval check
    if (req.user.role === "supplier" && !req.user.isApprovedSupplier) {
      return next(new HandleError("Supplier not approved yet", 403));
    }

    next();
  };
};


// ================= SUPPLIER CHECK =================
const isSupplier = (req, res, next) => {
  if (req.user.role !== "supplier") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Supplier only."
    });
  }
  next();
};


// ✅ EXPORT (ES MODULE STYLE ONLY)
export { verifyUserAuth, rolebasedAccess, isSupplier };