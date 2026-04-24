'use client'

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createProduct, removeError, removeSuccess } 
from '../../features/products/productSlice';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

const AddProduct = () => {

  const dispatch = useDispatch();
  const router = useRouter();

  const { createLoading, createSuccess, error } = useSelector(state => state.product);

  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    stock: '',
    category: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await dispatch(createProduct(form));
  };

  useEffect(() => {

    if (error) {
      toast.error(error);
      dispatch(removeError());
    }

    if (createSuccess) {
      toast.success("Product Created Successfully");
      dispatch(removeSuccess());
      router.push('/supplier/products');
    }

  }, [error, createSuccess]);

  return (
    <div className="p-10">
      <h2 className="text-2xl mb-4">Add Product</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">

        <input
          placeholder="Name"
          onChange={e => setForm({ ...form, name: e.target.value })}
        />

        <input
          type="number"
          placeholder="Price"
          onChange={e => setForm({ ...form, price: e.target.value })}
        />

        <input
          type="number"
          placeholder="Stock"
          onChange={e => setForm({ ...form, stock: e.target.value })}
        />

        <input
          placeholder="Category"
          onChange={e => setForm({ ...form, category: e.target.value })}
        />

        <textarea
          placeholder="Description"
          onChange={e => setForm({ ...form, description: e.target.value })}
        />

        <button className="bg-green-600 text-white p-2 rounded">
          {createLoading ? "Adding..." : "Add Product"}
        </button>

      </form>
    </div>
  );
};

export default AddProduct;