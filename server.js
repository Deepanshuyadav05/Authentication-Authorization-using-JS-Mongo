import 'dotenv/config';
import app from './app.js';
import connectDB from './src/common/config/db.config.js';

const start = async () => {
    await connectDB()

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`Listening to the server on port ${PORT} in ${process.env.NODE_ENV} environment`);
    })
}
start().catch((err) => {
    console.log("failed to start the server" , err.message);
    process.exit(1)
})


