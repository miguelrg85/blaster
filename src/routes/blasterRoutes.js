import express             from 'express';

import authMiddleware      from '../middlewares/authMiddleware';
import blasterController   from '../controllers/blasterController';

const route = express.Router();

class BlasterRoutes {
   constructor() {
      
      route.get('/blacklists/:idUser', authMiddleware.ensureAuth, blasterController.getBlacklists);
      route.get('/cids/:idUser',       authMiddleware.ensureAuth, blasterController.getCids);
      route.get('/contexts/:idUser',   authMiddleware.ensureAuth, blasterController.getAsteriskContexts);
      route.get('/towns/:city',        authMiddleware.ensureAuth, blasterController.getTowns);
      route.get('/report',             authMiddleware.ensureAuth, blasterController.getReport);

      return route;
   }
}

export default new BlasterRoutes();