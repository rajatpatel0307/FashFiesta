'use client'

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { updateSupplierProduct, getproductDetails } from '../../features/products/productSlice';

const EditProduct = () => {

  const { id } = useParams();
  const router = useRouter();
  const dispatch = useDispatch();

  const { productDetails } = useSelector(state => state.product);

  const [form, setForm] = useState({
    name: '',
    price: '',
    stock: '',
    description: ''
  });

  // 🔥 Fetch product details
  useEffect(() => {
    if (id) {
      dispatch(getproductDetails(id));
    }
  }, [id, dispatch]);

  // 🔥 Fill form when data arrives
  useEffect(() => {
    if (productDetails) {
      setForm({
        name: productDetails.name || '',
        price: productDetails.price || '',
        stock: productDetails.stock || '',
        description: productDetails.description || ''
      });
    }
  }, [productDetails]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    await dispatch(updateSupplierProduct({ id, data: form }));

    router.push('/supplier/products');
  };

  return (
    <div className="p-10">
      <h2 className="text-2xl mb-4">Edit Product</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">

        <input
          placeholder="Name"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
        />

        <input
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={e => setForm({ ...form, price: e.target.value })}
        />

        <input
          type="number"
          placeholder="Stock"
          value={form.stock}
          onChange={e => setForm({ ...form, stock: e.target.value })}
        />

        <textarea
          placeholder="Description"
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
        />

        <button className="bg-blue-600 text-white p-2 rounded">
          Update Product
        </button>

      </form>
    </div>
  );
};

export default EditProduct;