import mongoose from "mongoose";
const DB_Connection = async (URI)=>{
    try {
        const conn = await mongoose.connect(URI)
        console.log(`database connected:${conn.connection.host}`);
    } catch (error) {
        console.log('error while db connection');
        console.log(error);
        process.exit();
    }
}

export default DB_Connection;