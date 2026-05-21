import multer from 'multer';
import * as path from "node:path";


//disk storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads')
    },
    //giving a unique name to each file to avoid clashes between names when multiple user upload a file with same name
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        ////The path.extname() method returns the extension of the path, from the last occurrence of the '.'
        const ext = path.extname(file.originalname)
        cb(null, file.fieldname + '-' + uniqueSuffix + ext)
    }
})
//const storage = multer.memoryStorage()

const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, and JPG are allowed.'));
    }
}


const upload = multer({
    storage,
    limit:{
        fileSize: 1024 * 1024 * 2,  //2mb
    },
    fileFilter: fileFilter
});

export {upload};