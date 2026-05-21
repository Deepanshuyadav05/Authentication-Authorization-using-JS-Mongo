import 'dotenv/config'
import mongoose from 'mongoose';

const connectDB = async () => {
    console.log("connecting to db...");
    const connecting = await mongoose.connect(process.env.MONGO_URI);
    console.log("connected to db", connecting.connection.host);
}
export default connectDB;