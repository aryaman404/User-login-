import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import jwt,{SignOptions} from 'jsonwebtoken'

import { safeUser,UserRecord,users } from '../store/memoryStore'

const SALT_ROUNDS=10

export interface AppError extends Error{
    statusCode?:number;
}
function createError(message:string,statusCode:number):AppError{
    const error:AppError=new Error(message);
    error.statusCode=statusCode;
    return error
}

function signToken(User:safeUser):string{
    const secrete= process.env.JWT_SECRETE;
    if(!secrete){
        throw createError('JWT_SECRETE is not configured',500)
    }

    const expiresIn=(process.env.JWT_EXPIRES_IN || '1h') as SignOptions['expiresIn']

    return jwt.sign({sub:User.id,email:User.email},secrete,{
        expiresIn
    })
}

function toSafeUser(user:UserRecord):SafeUser{
    return{
        id:user.id,
        name:user.name,
        email:user.email        
    }
}
export async function registerUser(input:{
    name?:string,
    email:string,
    password:string,
}):Promise<{user:safeUser,token:string}>{
    const normaliedEmail=input.email.trim().toLowerCase()
    const existingUser=users.find((u)=>u.email===normaliedEmail)
    if(existingUser){
        throw createError('User with this email already exist',409)
    }
    const hashPassword=await bcrypt.hash(input.password,SALT_ROUNDS);

    const newUser:UserRecord={
        id:crypto.randomUUID(),
        name:input.name?input.name.trim():null,
        email:normaliedEmail,
        password:hashPassword,
        createdAt:new Date().toISOString()
    }
    users.push(newUser);

    const safeUser=toSafeUser(newUser);
    const token =signToken(safeUser)
    return {user:safeUser,token}

}
export async function loginUser(input:{
    email:string;
    password:String,
}):Promise<{user:safeUser,token:string}>{
    const normaliedEmail=input.email.trim().toLowerCase();
    const user=users.find((u)=>u.email===normaliedEmail)

    if(!user){
        throw createError('Invalid email or password',401)
    }
    const  isMatch=await bcrypt.compare(input.password,user.password)
    if(!isMatch){
        throw createError('Invalid email or password',401)
    }
    const safeUser=toSafeUser(user);
    const token=signToken(safeUser)
     return {user:safeUser,token}
}

export function getUserProfile(userId:string):safeUser{
    const user=users.find((u)=>u.id===userId)
    if(!user){
        throw createError('User not found',404)

    }
    return toSafeUser(user)
}