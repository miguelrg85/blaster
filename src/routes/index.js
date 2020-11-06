import express          from 'express';
import blasterRoutes    from './blasterRoutes';
import campaignsRoutes  from './campaignsRoutes';
import contactsRoutes   from './contactsRoutes';
import datacardRoutes   from './datacardRoutes';
import loginRoutes      from './loginRoutes';
import usersRoutes      from './usersRoutes';

const router = express.Router();

class AllRoutes {

   static routes() {
      const prefix = `/api/v1`;

      router.use(`${prefix}/blaster`,     blasterRoutes);
      router.use(`${prefix}/campaigns`,   campaignsRoutes);
      router.use(`${prefix}/contacts`,    contactsRoutes);
      router.use(`${prefix}/datacard`,    datacardRoutes);
      router.use(`${prefix}/login`,       loginRoutes);
      router.use(`${prefix}/users`,       usersRoutes);
      
      return router;
   }
}

export default AllRoutes.routes();