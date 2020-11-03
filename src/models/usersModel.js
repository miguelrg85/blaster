import db      from '../config/blasterDB';
import utils   from '../utils/utils';


class UsersModel {
   constructor() {}
   
   addUser = async (data) => {
      try {
         const {username, password, name, lastname, email, rol} = data;
         const query = `INSERT INTO users (username, password, name, lastname, email, status, rol, dateCreated) VALUES ('${username}', '${password}', '${name}', '${lastname}', '${email}', 1, '${rol}', NOW())`;

         const conn = await db.getConnection();
         const user = await conn.query(query);
         conn.end();

         if( user.insertId )
            return true;
         else
            return false;

      } catch (error) {
         utils.logger('error', 'usersModel', 'addUsers', error);
         throw `Error: no se puede agregar el usuario`;
      }
   }

   getUsers = async (rol) => {
      try {
         let query = '';
         if( rol == 1 )
            query = `SELECT username, name, lastname, email, status, dateCreated, rol, dateUpdated, userUpdate FROM users`;
         else
            query = `SELECT username, name, lastname, email, dateCreated, rol FROM users WHERE status = 1 AND rol <> 'admin'`;
         console.log(query);
         const conn = await db.getConnection();
         const users = await conn.query(query);
         conn.end();
         
         if(users.length > 0 )
            return users;
         else
            return false;
      } catch (error) {
         utils.logger('error', 'usersModel', 'getUsers', error);
         throw `Error: No se pueden obtener la lista de usuarios`;
      }
   }

   updateUser = async (username, password, name, lastname, email, rol, status, id, userUpdate) => {
      try {
         password = await utils.decrypt(password);
         password = await utils.encrypt(password);

         const query = `UPDATE users SET username = '${username}', password = '${password}', name = '${name}', lastname = '${lastname}', email = '${email}', rol = '${rol}', status = '${status}', userUpdate = '${userUpdate}', dateUpdated = NOW() WHERE idUser = '${id}'`;
         const conn = await db.getConnection();
         const users = await conn.query(query);
         conn.end();
         
         if(users.affectedRows > 0 )
            return true;
         else
            return false;
      } catch (error) {
         utils.logger('error', 'usersModel', 'updateUsers', error);
         throw `Error: No se puede actualizar el usuario`;
      }
   }
   
   deleteUser = async (idUser) => {
      try {
         const query = `UPDATE users SET status = 0 WHERE idUser = '${idUser}'`;
         const conn = await db.getConnection();
         const users = await conn.query(query);
         conn.end();
         
         if(users.affectedRows > 0 )
            return true;
         else
            return false;
      } catch (error) {
         utils.logger('error', 'usersModel', 'deleteUsers', error);
         throw `Error: No se puede actualizar el usuario`;
      }
   }
}

export default new UsersModel();