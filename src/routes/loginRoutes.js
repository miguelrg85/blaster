import express from 'express';
import loginController from '../controllers/loginController';

const route = express.Router();

class LoginRoutes {
   constructor() {

      route.post('/', loginController.login);

      return route;
   }
}

export default new LoginRoutes();