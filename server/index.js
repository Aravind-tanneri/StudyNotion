const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const fileUpload = require("express-fileupload");
const cloudinary = require("./config/cloudinary");
const database = require("./config/database");

const userRoutes = require("./routes/User");
const courseRoutes = require("./routes/Course");
const paymentRoutes = require("./routes/Payments");
const profileRoutes = require("./routes/Profile");

const cors = require("cors");


const PORT = process.env.PORT || 4000;

database.connect();
cloudinary.cloudinaryConnect()
app.use(express.json());
app.use(cookieParser());
app.use(
    fileUpload({
        useTempFiles: true,
        tempFileDir: "/tmp",
    })
);

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
    })
);

app.use("/api/auth", userRoutes);
app.use("/api/course", courseRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/profile", profileRoutes);

app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "StudyNotion server is up and running perfectly! ",
    });
});

app.listen(PORT,"0.0.0.0", () => {
    console.log(`App is running successfully at port ${PORT}`);
});

module.exports = app;


//self ping (only for production on Render)
// const URL = "https://studynotion-ulxv.onrender.com";
// setInterval(() => {
//   fetch(URL)
//     .then(() => console.log("Self-ping successful! Server is awake."))
//     .catch((err) => console.error("Self-ping failed:", err.message));
// }, 14 * 60 * 1000);