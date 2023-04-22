import loginModel from '../models/loginModel';
import utils      from '../utils/utils';

class LoginController {
   constructor() {}

   login = async (req, res) => {
      try {
         let {username, password} = req.body;
         password = await utils.decrypt(password);
         const user = await loginModel.login(username, password);

         if( user ) {
            const token = await utils.generateToken(user);
            let response = {
               token:      token, 
               username:   user.username,
               name:       user.name,
               lastname:   user.lastname, 
               email:      user.email, 
               rol:        user.rol, 
               idUser:     user.idUser 
            }
            utils.logger('success', 'loginController', 'login', `Usuario ${username} logueado correctamente`);
            res.send({ success: true, message: 'Usuario autenticados', data: response});
         } else {
            utils.logger('success', 'loginController', 'login', `No se pudo loguear el usuario ${username}`)
            res.send({ success: false, message: 'Usuario y/o contraaseña incorrectos', data: []});
         }
      } catch (error) {
         utils.logger('error', 'loginController', 'login', error);
         res.status(500).send(error);
      }
   }
}

export default new LoginController();
