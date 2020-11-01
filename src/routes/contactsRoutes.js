import express from 'express';
import contactsController from '../controllers/contactsController';

const route = express.Router();

class ContactsRoutes {
   constructor() {
      route.post(`/`, contactsController.populateDatabase);
      route.post(`/append`, contactsController.appendContacts);
      route.post(`/answers`, contactsController.updateCallStatus);

      return route;
   }

}

export default new ContactsRoutes();