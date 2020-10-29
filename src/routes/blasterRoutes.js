import express             from 'express';
import blasterController   from '../controllers/blasterController';

const route = express.Router();

class BlasterRoutes {
   constructor() {
      
      route.get('/blacklists/:idUser', blasterController.getBlacklists);
      route.get('/cids/:idUser',       blasterController.getCids);
      route.get('/contexts/:idUser',   blasterController.getAsteriskContexts);

      return route;
   }
}

export default new BlasterRoutes();