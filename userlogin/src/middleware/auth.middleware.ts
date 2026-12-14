import{NextFunction,Request,Response} from 'express'
import jwt,{JwtPayload} from 'jsonwebtoken'


export interface AuthTokenPayload extends JwtPayload{
    sub:string;
    email:string;
}

export interface AuthenticatedRequest extends Request{
    user?:AuthTokenPayload;
}

export function authenticateToken(
    req:AuthenticatedRequest,
    res:Response,
    next:NextFunction
):Response |void{
    const authHeader=req.headers['authorization'];
    const token= authHeader && authHeader.startsWith('Bearer')?authHeader.slice(7).trim:(null);

    if(!token){
        return res.status(401).json({
            success:false,
            message:`Access token missing`,
        })
    }
    const secret=process.env.JWT_SECRETE;
    if(!secret){
        return res.status(500).json({    
        success:false,
        message:'JWT_Secrete is not configured',
    })
}
try{
    const decoded =jwt.verify(token,secret)
    req.user=decoded;
    return next()
}
catch{
    return res.status(401).json({
        success:false,
        message:'Invalid or expired token'
    })
}


}

