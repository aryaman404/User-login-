import {Request,Response,NextFunction} from "express"
import { loginAttemps } from "../store/memoryStore"

const Window_ms=60*1000
const max_attempts=5

function getclientIp(req:Request):string{
    const forwaded=req.headers['x-forwaded-for']
    if(typeof forwaded ==='string' && forwaded.length >0){
        return forwaded.split(',')[0]?.trim();
    }
    return req.ip || req.socket?.remoteAddress ||'unknown'
}

export function loginRateLimiter(
    req:Request,
    res:Response,
    next:NextFunction
) :Response |void{
    const ip=getclientIp(req);
    const now=Date.now();

    let record =loginAttemps.find((entry)=>entry.ip ===ip)
    if(!record){
        record ={ip,timestamp:[]};
        loginAttemps.push(record)
    }

    record.timestamps=record?.timestamps.filter((ts)=> now-ts<Window_ms)
    record?.timestamps.push(now)

    const count =record?.timestamps.length;
    const olderTs=record?.timestamps[0]

    const retryAfterseconds=Math.max(1,Math.ceil((Window_ms-(now-olderTs))/1000))

    res.setHeader(`X-rateLimite-Limit`,max_attempts)
    res.setHeader(`X-rateLimite-Remaining`,Math.max(0,max_attempts-count))

if(count>max_attempts){
    res.setHeader(`Retry-After`,retryAfterSeconds)
    return res.status(429).json({
        success:false,
        message:`too many atempts ${retryAfterseconds}`,retryAfterseconds
    })
}
    return next()
}