import loginModel from '../models/loginModel';
import utils      from '../utils/utils';

class LoginController {
   constructor() {}

   login = async (req, res) => {
      try {
         req.body.password = await utils.decrypt(req.body.password);
         const user = await loginModel.login(req.body.username, req.body.password);

         if( user ) {
            const token = await utils.generateToken(user);
            res.send({ success: true, message: 'Usuario autenticado', data: {token: token, username: user.username, rol: user.rol, idUser: user.idUser } });
         } else {
            res.send({ success: false, message: 'Usuario y/o contraaseña incorrectos', data: []});
         }
      } catch (error) {
         utils.logger('error', 'loginController', 'login', error);
         throw error;
      }
   }
}

export default new LoginController();