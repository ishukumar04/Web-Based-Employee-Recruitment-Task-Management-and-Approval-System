const mogoose = require('mongoose');
require('dotenv').config();
const connectDB = async () =>{
    try{
        await mogoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected successfully');
        }catch(err){
            console.log("MongoDb connection failed",err);
            process.exit(1); 
        };
    };

module.exports = connectDB;