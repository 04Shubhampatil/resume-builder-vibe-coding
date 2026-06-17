import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import cookieParser from "cookie-parser";
import userRouter from "./routes/userroute.js";
import authRouter from "./routes/googleRouter.js";
import resumeRouter from "./routes/resumeroute.js"



const app = express();

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
app.use(cors({
    origin: clientUrl,
    credentials: true,
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/user", userRouter); 
app.use("/api/auth", authRouter);
app.use("/api/resume", resumeRouter);

app.get('/', (req, res) => {
    res.send('Hello World!');
});


export default app;
