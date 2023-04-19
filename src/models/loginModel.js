import db      from '../config/blasterDB';
import utils   from '../utils/utils';

class LoginModel {
   constructor() {}

   login = async (username, password) => {
      let conn = null;
      try {
         const query = `SELECT idUser, rol, username, password, name, lastname, email FROM users WHERE status = 1 AND username = '${username}'`;
         console.log(query)
         conn = await db.getConnection();
         const user = await conn.query(query);
         conn.end();

         const validPassword = await utils.comparePassword(password, user[0].password);
         console.log('VALID PASSWORD: ',validPassword) 
         if( validPassword )
            return {
               username: user[0].username, 
               rol: user[0].rol, 
               idUser: user[0].idUser, 
               name: user[0].name, 
               lastname: user[0].lastname, 
               email: user[0].email
            };
         else
            return false;
      } catch (error) {
         await utils.logger('error', 'loginModel', 'login', error);
         throw 'Error: no se puede hacer login';
      } finally {
         if( conn )
            conn.end();
      }
   }
}

export default new LoginModel();
