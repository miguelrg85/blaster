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

   updateCallStatus = async (req, res) => {
      try {
         const result = await contactsModel.updateCallStatus(req.body);
         return result;
      } catch (error) {
         
      }
   } 
};

export default new ContactsController();