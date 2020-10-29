import express          from 'express';
import blasterRoutes    from './blasterRoutes';
import contactsRoutes   from './contactsRoutes';
import campaignsRoutes  from './campaignsRoutes';

const router = express.Router();

class AllRoutes {

   static routes() {
      const prefix = `/api/v1`;

      router.use(`${prefix}/blaster`,     blasterRoutes);
      router.use(`${prefix}/contacts`,    contactsRoutes);
      router.use(`${prefix}/campaigns`,   campaignsRoutes);
      
      return router;
   }
}

export default AllRoutes.routes();