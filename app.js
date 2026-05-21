import express from 'express';
import authRoutes from "./src/module/auth/auth.routes.js";
import cookieParser from "cookie-parser";
import ApiResponse from "./src/common/utils/api-response.js";


const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.text())
app.use(cookieParser())

app.use('/api/auth', authRoutes)

/*app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    res.status(statusCode).json({ success: false, message });
});*/









/*
app.post('/upload', upload.single('file'), (req, res) => {   //arguemnts: endpoint,  upload.single("name of field"), callback
    console.log(req.file)
    // console.log(req.file.buffer)


    ApiResponse.ok(res, "File uploaded successfully")
})
*/










export default app