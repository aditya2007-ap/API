import mongoose from "mongoose"

const database = async () => {
  const connection = await mongoose.connect('mongodb://localhost:27017/zentora')
  if (connection) {
    console.log("Database is connected ");

  }
}



export default database;