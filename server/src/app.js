import express from 'express';
import compression from 'compression'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import cors from 'cors'
import authRouter from './routes/auth.route.js';
import taskRouter from './routes/task.route.js';
import inqueryRoute from './routes/inquiry.route.js';

const app = express();
app.use(helmet())
app.use(cors({
    origin:"http://localhost:8443",
    credentials:true

}))
app.use(express.json())
app.use(cookieParser());
app.use(compression())


//authRoute

app.use("/api/v1/auth", authRouter)

//taskRoute
app.use("/api/v1/auth", taskRouter)

//inqueryRoute
app.use("/api/v1/user", inqueryRoute)

export default app;



