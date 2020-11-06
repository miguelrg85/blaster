import express         from 'express';
import datacardController from '../controllers/datacardController.js';

const route = express.Router();

class DatacardRoutes {
   constructor() {
      route.get('/states', datacardController.getDatacard);

      return route;
   }
}

export default new DatacardRoutes();