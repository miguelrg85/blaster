import express from 'express';
import contactsController from '../controllers/contactsController';

const route = express.Router();

class ContactsRoutes {
   constructor() {
      route.post(`/`, contactsController.populateDatabase);

      return route;
   }

}

export default new ContactsRoutes();