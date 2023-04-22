import env     from 'dotenv';
import jwt     from 'jsonwebtoken';
import moment  from 'moment';
import path    from 'path';
import utils   from '../utils/utils';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: path.join(__dirname, `../../.env.${NODE_ENV}`)
});

class AuthMiddleware {
   constructor() {}

   ensureAuth = async (req, res, next) => {
      try {
         if (!req.headers.authorization) {
            await utils.logger('error', 'authMiddleware', 'ensureAuth', 'No existe el token');
            return res.status(403).send({ message: 'Permiso denegado' })
         }

         let token = req.headers.authorization.replace(/['"]+/g, '');
         
         let payload = jwt.verify(token.split(' ')[1], process.env.KEY);
         console.log(payload)
         if (payload.exp <= moment().unix()) {
            await utils.logger('error', 'authMiddleware', 'ensureAuth', 'El token ha expirado');
            res.status(401).send({ success: false, message: 'El token ha expirado', data: [] });
         } 

         await utils.logger('success', 'authMiddleware', 'ensureAuth', 'Token valido');
         req.user = payload;
         next();

      } catch (error) {
         await utils.logger('error', 'authMiddleware', 'ensureAuth', error);
         return res.status(401).send({ success: false, message: 'Token invalido', data: [] })
      }
   }
}

export default new AuthMiddleware();