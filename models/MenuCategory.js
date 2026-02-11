import mongoose from "mongoose";
const Schema = mongoose.Schema;
const menuCategorySchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
});

export default mongoose.model("MenuCategory", menuCategorySchema);
