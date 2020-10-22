import contactsModel from '../models/contactsModel';

class ContactsController {
   constructor() {}

   populateDatabase = async ( req, res ) => {
      try {

         const result = await contactsModel.generateDatabase(req.body);         
         
         res.send(result);

      } catch (error) {
         
         res.status(500).send(error);
      }
   }
};

export default new ContactsController();