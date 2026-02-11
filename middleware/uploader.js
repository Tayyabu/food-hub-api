import multer, { diskStorage } from "multer";
import { extname as _extname, join } from "path";
import { __dirname } from "../config/__dirname.js";
function checkFileType(file, cb) {
  // Allowed ext
  const filetypes = /jpeg|jpg|png|gif/;
  // Check ext
  const extname = filetypes.test(_extname(file.originalname).toLowerCase());
  // Check mime
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true); // Accept the file
  } else {
    cb(new Error("Error: Images Only!")); // Reject the file with an error message
  }
}

const getUploader = (folderName) => {
  const storage = diskStorage({
    destination: join(__dirname, "..", "public", folderName),
    filename: function (req, file, cb) {
      const uniquePrefix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniquePrefix + "-" + file.originalname);
    },
  });

  return multer({
    storage,
    fileFilter: function (req, file, cb) {
      checkFileType(file, cb);
    },
  });
};

export { getUploader };
