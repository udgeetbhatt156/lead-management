import jwt from 'jsonwebtoken';
import { JwtPayload } from '@/types/auth';

const JWT_SECRET =  process.env.JWT_SECRET

export function generateToken(payload: JwtPayload): string {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '25h' });
}

//  verify token 
export function verifyToken(token: string): JwtPayload | null {
    try{
        if (!JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }
        const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
        return decoded; 
    }catch(error){
        console.error('Error verifying token:', error);
        return null;
    }
  }

//    Get Token From Request Header 
export function getTokenFromHeader(req: Request): string | null {
  const authHeader = req.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null
  return authHeader.split(' ')[1]
}