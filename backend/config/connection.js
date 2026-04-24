import mongoose from 'mongoose';

const connectDb = () => {
    mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅ DB connected");
    })
    .catch((err) => {
        console.log("❌ DB error:", err.message);
    });
};

export default connectDb;