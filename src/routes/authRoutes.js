import express from 'express';

import authMiddleware from '../middlewares/authMiddleware';

const route = express.Router();


class authRoutes {
   constructor() {

      route.get('/:token', authMiddleware.validToken);
      return route;
   }
}

export default new authRoutes();