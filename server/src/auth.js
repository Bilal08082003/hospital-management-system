import jwt from 'jsonwebtoken';
export function auth(req,res,next){const h=req.get('authorization')||'';const t=h.startsWith('Bearer ')?h.slice(7):'';try{if(!t)throw Error();req.user=jwt.verify(t,process.env.JWT_SECRET);next()}catch{res.status(401).json({error:'Authentication required'})}}
export const allow=(...roles)=>(req,res,next)=>roles.includes(req.user?.role)?next():res.status(403).json({error:'You do not have access to this resource'});
