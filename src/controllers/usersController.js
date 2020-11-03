import usersModel from '../models/usersModel';
import utils      from '../utils/utils';

class UsersController {
   constructor() {}

   addUser = async (req, res) => {
      try {
         req.body.password = await utils.decrypt(req.body.password);
         req.body.password = await utils.encrypt(req.body.password);
         const insertUser = await usersModel.addUser(req.body);
         
         if( insertUser )
            res.send({succes: true, message: 'El usuario fue agregado correctamente', data: []});
         else
            res.status(500).send({succes: false, message: 'Error al crear un usuario', data: []});

      } catch (error) {
         res.status(500).send({succes: false, message: error, data: []});   
      }
   }

   getUsers = async (req, res) => {
      try {
         console.log(req.params);
         const users = await usersModel.getUsers(req.params.rol);
         
         if( users )
            res.send({succes: true, message: '', data: users});
         else
            res.satatus(500).send({succes: false, message: 'No se pueden listar los usurios', data: []});
         
      } catch (error) {
         res.status(500).send({succes: false, message: error, data: []});         
      }
   }

   updateUser = async (req, res) => {
      try {
         const {username, password, name, lastname, email, rol, status, id, userUpdate} = req.body;
         const updateUser = await usersModel.updateUser(username, password, name, lastname, email, rol, status, id, userUpdate);
         if( updateUser )
            res.send({succes: true, message: 'Usuario actualizado correctamente', data: []});
         else
            res.send({succes: false, message: 'Error: no se pudo actualizar el usuario', data: []});
      } catch (error) {
         res.status(500).send({succes: false, message: error, data: []});
      }
   }
   
   deleteUser = async (req, res) => {
      try {
         const deleteUser = await usersModel.deleteUser(req.params.id);
         if( deleteUser )
            res.send({succes: true, message: 'Usuario borrado correctamente', data: []});
         else
            res.send({succes: false, message: 'Error: no se pudo borrar el usuario', data: []});
      } catch (error) {
         res.status(500).send({succes: false, message: error, data: []});
      }
   }
}

export default new UsersController();