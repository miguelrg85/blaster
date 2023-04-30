import express             from 'express';
import authMiddleware      from '../middlewares/authMiddleware';
import contactsController  from '../controllers/contactsController';

const route = express.Router();

class ContactsRoutes {
   constructor() {
      route.post(`/`,         authMiddleware.ensureAuth, contactsController.populateDatabase);
      route.post(`/append`,   authMiddleware.ensureAuth, contactsController.appendContacts);
      route.post(`/answers`,  contactsController.updateCallStatus);
      route.get(`/pnn`,       authMiddleware.ensureAuth, contactsController.queryContact);
      route.patch(`/update `, authMiddleware.ensureAuth, contactsController.updateContact);
      route.put(`/recycleDB`, authMiddleware.ensureAuth, contactsController.recycleDB);

      return route;
   }

}

export default new ContactsRoutes();