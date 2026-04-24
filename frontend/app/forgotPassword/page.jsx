'use client'

import React, { useEffect, useState } from 'react';
import { IconMail, IconCheck } from '@tabler/icons-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  removeError,
  removeSuccess,
  requestResetPassword
} from '../features/user/userSlice';
import { useRouter } from 'next/navigation';

const ForgotPassword = () => {

  const [email, setEmail] = useState('');
  const dispatch = useDispatch();
  const router = useRouter();

  const { loading, error, success, message } = useSelector(state => state.user);

  // 🔥 email validation
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const forgotPasswordEmail = (e) => {
    e.preventDefault();

    if (!email || !isValidEmail(email)) {
      return toast.error("Please enter a valid email");
    }

    const formData = new FormData();
    formData.append('email', email);

    dispatch(requestResetPassword(formData));
  };


  useEffect(() => {

    if (error) {
      toast.error(typeof error === 'string' ? error : error.message || 'Something went wrong');
      dispatch(removeError());
    }

    if (success) {
      toast.success(message || 'Reset link sent to your email');

      // ✅ clear input
      setEmail('');

      dispatch(removeSuccess());

      // ✅ optional redirect
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    }

  }, [error, success, message, dispatch]);


  return (
    <div className="min-h-screen flex justify-center items-center px-4 bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300">

      <div className="w-full max-w-md p-8 rounded-2xl shadow-2xl bg-white/60 backdrop-blur-md">

        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">
          Reset Your Password
        </h2>

        <form className="space-y-5" onSubmit={forgotPasswordEmail}>

          {/* Email */}
          <div>
            <label className="block text-sm mb-1">Email Address</label>

            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-600 outline-none"
                placeholder="Enter your registered email"
              />

              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                <IconMail size={20} />
              </div>
            </div>
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading || !email}
            className={`w-full py-3 rounded-lg text-white flex items-center justify-center gap-2
              ${loading ? 'bg-gray-400' : 'bg-gray-800 hover:bg-black'}`}
          >
            <IconCheck size={20} />
            {loading ? "Sending..." : "Send Reset Link"}
          </button>

        </form>

      </div>
    </div>
  );
};

export default ForgotPassword;