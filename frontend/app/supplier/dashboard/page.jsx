'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';

const SupplierDashboard = () => {

  const router = useRouter();
  const { user, loading } = useSelector(state => state.user);

  // 🔐 AUTH + ROLE CHECK
  useEffect(() => {

    if (loading) return; // wait until user loads

    if (!user) {
      router.replace('/login'); // ✅ better than push
      return;
    }

    if (user.role !== "supplier") {
      router.replace('/');
      return;
    }

    if (!user.isApprovedSupplier) {
      router.replace('/not-approved'); // optional
    }

  }, [user, loading, router]);

  // ⏳ Prevent flicker
  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold">
          Supplier Dashboard
        </h1>

        <span className="text-gray-600">
          Welcome, <strong>{user.name}</strong>
        </span>
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* PRODUCTS */}
        <div 
          onClick={() => router.push('/supplier/products')}
          className="cursor-pointer p-6 bg-white rounded-xl shadow hover:shadow-lg transition"
        >
          <h2 className="text-xl font-semibold mb-2">
            My Products
          </h2>
          <p className="text-gray-600">
            View and manage your products
          </p>
        </div>

        {/* ADD PRODUCT */}
        <div 
          onClick={() => router.push('/supplier/add-product')}
          className="cursor-pointer p-6 bg-green-600 text-white rounded-xl shadow hover:shadow-lg transition"
        >
          <h2 className="text-xl font-semibold mb-2">
            Add Product
          </h2>
          <p className="opacity-90">
            Upload new products to your store
          </p>
        </div>

      </div>

    </div>
  );
};

export default SupplierDashboard;