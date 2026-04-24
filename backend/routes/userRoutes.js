import express from 'express';
const router = express.Router();

import {
  userRegister,
  loginUser,
  logOut,
  requestresetpassword,
  resetPassword,
  getUserDetails,
  updatePassword,
  updateProfile,
  getUsersList,
  getSingleUser,
  updateUserRole,
  deleteUser
} from '../controller/userController.js';

import { verifyUserAuth, rolebasedAccess } from '../middlewear/userAuth.js';


// ================= AUTH ROUTES =================

// register
router.post('/auth/register', userRegister);

// login
router.post('/auth/login', loginUser);

// logout
router.post('/auth/logout', logOut);

// forgot password
router.post('/auth/password/forgot', requestresetpassword);

// reset password
router.put('/auth/password/reset/:token', resetPassword);


// ================= USER ROUTES =================

// current user profile
router.get('/me', verifyUserAuth, getUserDetails);

// update password
router.put('/me/password', verifyUserAuth, updatePassword);

// update profile
router.put('/me/profile', verifyUserAuth, updateProfile);


// ================= ADMIN ROUTES =================

// get all users
router.get('/admin/users',
  verifyUserAuth,
  rolebasedAccess('admin'),
  getUsersList
);

// get single user
router.get('/admin/user/:id',
  verifyUserAuth,
  rolebasedAccess('admin'),
  getSingleUser
);

// update role (admin or supplier)
router.put('/admin/user/:id/role',
  verifyUserAuth,
  rolebasedAccess('admin'),
  updateUserRole
);

// delete user
router.delete('/admin/user/:id',
  verifyUserAuth,
  rolebasedAccess('admin'),
  deleteUser
);


// ================= SUPPLIER APPROVAL =================

// approve supplier
router.put('/admin/user/:id/approve-supplier',
  verifyUserAuth,
  rolebasedAccess('admin'),
  async (req, res) => {
    const user = await (await import('../model/usermodel.js')).default.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.isApprovedSupplier = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Supplier approved successfully"
    });
  }
);

export default router;