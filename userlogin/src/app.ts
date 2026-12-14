import {NextFunction,Request,Response} from "express"
import {auth.routes} from "./routes"
import { AppError } from "./services/auth.service"
import express from "express"

const app=express();

app.set('trust proxy',1);
app.use(express.json())

app.use('/api/auth',authRoutes);

app.use((_req:Request,res:Response)=>{
    res.status(404).json({success:false, message:'Route not found'})
})

app.use(
    (err:AppError,_req:Request,res:Response,_next:NextFunction)=>{
    const statusCode=err.statusCode||500;
    res.status(statusCode).json({
        success:false,
        message:err.message ||'internal server errror'
    })
})


export default app

