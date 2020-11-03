import authMiddleware from '../middlewares/authMiddleware';
import express from 'express';
import usersController from '../controllers/usersController';

const route = express.Router();

class UsersClass {
   constructor() {
      route.get('/:rol',   authMiddleware.ensureAuth, usersController.getUsers);
      route.post('/',      authMiddleware.ensureAuth, usersController.addUser);
      route.put('/',       authMiddleware.ensureAuth, usersController.updateUser);
      route.delete('/:id', authMiddleware.ensureAuth, usersController.deleteUser);

      return route;
   }
}

export default new UsersClass();