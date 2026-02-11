import { connect } from "mongoose";

const connectDB = async () => {
  await connect(process.env.DATABASE_URI);
};

export default connectDB;
